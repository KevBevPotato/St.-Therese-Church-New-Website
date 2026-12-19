import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

type Poster = {
  title: string;
  mediaUrl: string;
  category: string;
  startsOn?: string;
  expiresOn?: string;
};
type MediaField = {
  get(name: string): unknown;
  set(name: string, value: unknown): MediaField;
};
type RenderedElement = {
  type: unknown;
  props: Record<string, unknown>;
  children: unknown[];
};
type UploadContext = {
  props: {
    value: Poster[];
    onChange(posters: Poster[]): void;
    onPersistMedia: (...args: unknown[]) => Promise<unknown>;
    field: MediaField;
    config: object;
    classNameWrapper: string;
  };
  state: {
    busy: boolean;
    error: string;
    defaults: { category: string; startsOn: string; expiresOn: string };
  };
  getPosters(): Poster[];
  updatePosters(posters: Poster[]): void;
  updatePoster(index: number, field: string, value: unknown): void;
  renderMediaControl(
    value: string,
    onChange: (value: string) => void,
    forID: string
  ): RenderedElement;
  renderPoster(poster: Poster, index: number): RenderedElement;
  addUploadedPoster(mediaUrl: string): void;
  render(): RenderedElement;
};
type EventGalleryWidget = {
  render(this: UploadContext): RenderedElement;
  renderPoster(
    this: UploadContext,
    poster: Poster,
    index: number
  ): RenderedElement;
  renderMediaControl(
    this: UploadContext,
    value: string,
    onChange: (value: string) => void,
    forID: string
  ): RenderedElement;
  getPosters(this: UploadContext): Poster[];
  updatePosters(this: UploadContext, posters: Poster[]): void;
  updatePoster(
    this: UploadContext,
    index: number,
    field: string,
    value: unknown
  ): void;
  addUploadedPoster(this: UploadContext, mediaUrl: string): void;
};

const widgetScript = readFileSync(
  new URL("../../public/admin/event-gallery-widget.js", import.meta.url),
  "utf8"
);

function loadWidget() {
  let widget: EventGalleryWidget | undefined;
  const FileControl = () => null;
  const h = (
    type: unknown,
    props: Record<string, unknown> | null,
    ...children: unknown[]
  ): RenderedElement => ({
    type,
    props: props || {},
    children,
  });
  const window = {
    h,
    createClass: (definition: EventGalleryWidget) => definition,
    CMS: {
      getWidget: () => ({ control: FileControl }),
      registerWidget: (_name: string, definition: EventGalleryWidget) => {
        widget = definition;
      },
    },
  };

  runInNewContext(widgetScript, { window, console });
  if (!widget) throw new Error("The event gallery widget did not register.");
  return { widget, FileControl };
}

function findElements(value: unknown, type: unknown): RenderedElement[] {
  if (!value || typeof value !== "object") return [];
  if (!("type" in value) || !("children" in value)) return [];

  const element = value as RenderedElement;
  return [
    ...(element.type === type ? [element] : []),
    ...element.children.flatMap(child => findElements(child, type)),
  ];
}

function getOnChange(element: RenderedElement): (value: string) => void {
  const onChange = element.props.onChange;
  if (typeof onChange !== "function") {
    throw new Error("The CMS file control has no change handler.");
  }
  return onChange as (value: string) => void;
}

function makeUploadContext(widget: EventGalleryWidget, posters: Poster[]) {
  const updates: Poster[][] = [];
  const onChange = (nextPosters: Poster[]) => updates.push(nextPosters);
  const mediaFieldValues = new Map<string, unknown>();
  const field: MediaField = {
    get(name) {
      return mediaFieldValues.get(name);
    },
    set(name, value) {
      mediaFieldValues.set(name, value);
      return this;
    },
  };
  const onPersistMedia = vi.fn(async (..._args: unknown[]) => ({}));
  const context: UploadContext = {
    props: {
      value: posters,
      onChange,
      onPersistMedia,
      field,
      config: {},
      classNameWrapper: "",
    },
    state: {
      busy: false,
      error: "",
      defaults: { category: "upcoming", startsOn: "", expiresOn: "" },
    },
    getPosters: widget.getPosters,
    updatePosters: widget.updatePosters,
    updatePoster: widget.updatePoster,
    renderMediaControl: widget.renderMediaControl,
    renderPoster: widget.renderPoster,
    addUploadedPoster: widget.addUploadedPoster,
    render: widget.render,
  };

  return { context, updates, onPersistMedia, field };
}

describe("event gallery PDF uploads", () => {
  it("uses the standard CMS file picker for new and existing flyers", () => {
    const { widget, FileControl } = loadWidget();
    const posters = [
      {
        title: "Existing Flyer",
        mediaUrl: "/uploads/existing.pdf",
        category: "upcoming",
      },
    ];
    const { context, updates, onPersistMedia, field } = makeUploadContext(
      widget,
      posters
    );
    const fileControls = findElements(widget.render.call(context), FileControl);

    expect(fileControls).toHaveLength(2);
    expect(fileControls[0].props.value).toBe("");
    expect(fileControls[1].props.value).toBe("/uploads/existing.pdf");
    expect(fileControls[0].props.onPersistMedia).toBe(onPersistMedia);
    expect(field.get("media_folder")).toBe("/client/public/uploads");
    expect(field.get("public_folder")).toBe("/uploads");
    expect(field.get("private")).toBe(false);

    getOnChange(fileControls[0])("/uploads/new%20flyer.pdf");
    expect(updates[0]).toEqual([
      ...posters,
      {
        title: "New Flyer",
        mediaUrl: "/uploads/new%20flyer.pdf",
        category: "upcoming",
        startsOn: undefined,
        expiresOn: undefined,
      },
    ]);

    getOnChange(fileControls[1])("/uploads/replacement.pdf");
    expect(updates[1]).toEqual([
      { ...posters[0], mediaUrl: "/uploads/replacement.pdf" },
    ]);
  });
});
