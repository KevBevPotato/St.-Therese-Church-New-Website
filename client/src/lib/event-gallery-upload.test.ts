import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import { describe, expect, it, vi } from "vitest";

type UploadFile = { name: string };
type MediaField = { set(...args: string[]): MediaField };
type PosterDefaults = {
  category: string;
  startsOn: string;
  expiresOn: string;
};
type UploadState = {
  busy: boolean;
  error: string;
  defaults: PosterDefaults;
};
type UploadContext = {
  props: {
    value: unknown[];
    onChange(value: unknown[]): void;
    onPersistMedia(
      file: UploadFile,
      options: { field: MediaField; privateUpload: boolean }
    ): Promise<{ payload?: { file?: { path?: string }; path?: string } }>;
    field: MediaField;
  };
  state: UploadState;
  setState(update: Partial<UploadState>): void;
  getPosters(): unknown[];
  updatePosters(posters: unknown[]): void;
};
type EventGalleryWidget = {
  uploadFile(this: UploadContext, file: UploadFile): Promise<void>;
};

const widgetScript = readFileSync(
  new URL("../../public/admin/event-gallery-widget.js", import.meta.url),
  "utf8"
);

function loadWidget(fetchMock: typeof fetch) {
  let widget: EventGalleryWidget | undefined;
  const window = {
    h: () => null,
    createClass: (definition: EventGalleryWidget) => definition,
    CMS: {
      registerWidget: (_name: string, definition: EventGalleryWidget) => {
        widget = definition;
      },
    },
  };

  runInNewContext(widgetScript, { window, fetch: fetchMock, console });
  if (!widget) throw new Error("The event gallery widget did not register.");
  return widget;
}

function makeUploadContext(
  onPersistMedia: UploadContext["props"]["onPersistMedia"]
) {
  const onChange = vi.fn();
  const field: MediaField = {
    set(..._args: string[]) {
      return this;
    },
  };
  const state: UploadState = {
    busy: false,
    error: "",
    defaults: { category: "upcoming", startsOn: "", expiresOn: "" },
  };

  return {
    onChange,
    state,
    context: {
      props: {
        value: [],
        onChange,
        onPersistMedia,
        field,
      },
      state,
      setState(update: typeof state | Partial<typeof state>) {
        Object.assign(state, update);
      },
      getPosters() {
        return [];
      },
      updatePosters(posters: unknown[]) {
        onChange(posters);
      },
    },
  };
}

describe("event gallery PDF uploads", () => {
  it("uploads a PDF when the existing URL resolves to the site fallback page", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => "text/html; charset=utf-8" },
    });
    const onPersistMedia = vi.fn().mockResolvedValue({
      payload: { path: "client/public/uploads/flyer.pdf" },
    });
    const widget = loadWidget(fetchMock);
    const { context, onChange } = makeUploadContext(onPersistMedia);

    await widget.uploadFile.call(context, { name: "flyer.pdf" });

    expect(onPersistMedia).toHaveBeenCalledOnce();
    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ mediaUrl: "/uploads/flyer.pdf" }),
    ]);
  });

  it("reuses an existing PDF instead of uploading it again", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      headers: { get: () => "application/pdf" },
    });
    const onPersistMedia = vi.fn();
    const widget = loadWidget(fetchMock);
    const { context, onChange } = makeUploadContext(onPersistMedia);

    await widget.uploadFile.call(context, { name: "flyer.pdf" });

    expect(onPersistMedia).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith([
      expect.objectContaining({ mediaUrl: "/uploads/flyer.pdf" }),
    ]);
  });
});
