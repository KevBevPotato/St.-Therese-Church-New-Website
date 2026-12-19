(function () {
  const h = window.h;

  function toPlain(value) {
    if (value && typeof value.toJS === "function") return value.toJS();
    if (value && typeof value.toArray === "function") return value.toArray();
    return value || [];
  }

  function titleFromFile(fileName) {
    return fileName
      .replace(/\.[^.]+$/, "")
      .replace(/[-_]+/g, " ")
      .replace(/\b\w/g, letter => letter.toUpperCase())
      .trim();
  }

  function publicMediaPath(mediaFile) {
    if (typeof mediaFile === "string") {
      return mediaFile.startsWith("/") ? mediaFile : `/uploads/${mediaFile}`;
    }
    let path = mediaFile?.path || mediaFile?.file?.path;
    if (!path) return "";
    path = path.replace(/^\/+/, "");
    if (path.startsWith("uploads/")) return `/${path}`;
    if (path.startsWith("client/public/uploads/")) {
      return `/uploads/${path.slice("client/public/uploads/".length)}`;
    }
    return `/uploads/${path}`;
  }

  function mediaField(field) {
    if (field && typeof field.set === "function") {
      return field
        .set("widget", "file")
        .set("media_folder", "/client/public/uploads")
        .set("public_folder", "/uploads");
    }
    return field;
  }

  async function existingMediaUrl(file) {
    const url = `/uploads/${encodeURIComponent(file.name)}`;
    try {
      const response = await fetch(url, {
        method: "HEAD",
        cache: "no-store",
      });
      const contentType = response.headers.get("content-type") || "";
      const isPdf = contentType.toLowerCase().includes("application/pdf");
      return response.ok && isPdf ? url : "";
    } catch {
      return "";
    }
  }

  function fieldStyle(extra = {}) {
    return {
      boxSizing: "border-box",
      width: "100%",
      minHeight: 40,
      padding: "8px 10px",
      border: "1px solid #cbd5e1",
      borderRadius: 5,
      background: "#fff",
      color: "#172033",
      font: "inherit",
      ...extra,
    };
  }

  const EventGalleryPostersControl = window.createClass({
    getInitialState() {
      return {
        busy: false,
        error: "",
        defaults: {
          category: "upcoming",
          startsOn: "",
          expiresOn: "",
        },
      };
    },

    getPosters() {
      return toPlain(this.props.value).filter(
        poster => poster && typeof poster === "object"
      );
    },

    updatePosters(posters) {
      this.props.onChange(posters);
    },

    updatePoster(index, field, value) {
      const posters = this.getPosters();
      posters[index] = { ...posters[index], [field]: value };
      this.updatePosters(posters);
    },

    removePoster(index) {
      const posters = this.getPosters();
      posters.splice(index, 1);
      this.updatePosters(posters);
    },

    movePoster(index, direction) {
      const posters = this.getPosters();
      const nextIndex = index + direction;
      if (nextIndex < 0 || nextIndex >= posters.length) return;
      [posters[index], posters[nextIndex]] = [
        posters[nextIndex],
        posters[index],
      ];
      this.updatePosters(posters);
    },

    addPoster() {
      const posters = this.getPosters();
      posters.push({
        title: "",
        mediaUrl: "",
        category: this.state.defaults.category,
        startsOn: this.state.defaults.startsOn || undefined,
        expiresOn: this.state.defaults.expiresOn || undefined,
      });
      this.updatePosters(posters);
    },

    updateDefault(field, value) {
      this.setState({
        defaults: { ...this.state.defaults, [field]: value },
      });
    },

    async uploadPoster(event) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      return this.uploadFile(file);
    },

    async uploadFile(file) {
      if (!file.name.toLowerCase().endsWith(".pdf")) {
        this.setState({ error: "Please upload a PDF file." });
        return;
      }

      this.setState({ busy: true, error: "" });
      try {
        let mediaUrl = await existingMediaUrl(file);
        if (!mediaUrl) {
          const result = await this.props.onPersistMedia(file, {
            field: mediaField(this.props.field),
            privateUpload: false,
          });
          mediaUrl = publicMediaPath(
            result?.payload?.file || result?.payload
          );
        }
        if (!mediaUrl) {
          throw new Error(`"${file.name}" could not be added.`);
        }

        const poster = {
          title: titleFromFile(file.name),
          mediaUrl,
          category: this.state.defaults.category,
          startsOn: this.state.defaults.startsOn || undefined,
          expiresOn: this.state.defaults.expiresOn || undefined,
        };

        this.updatePosters([...this.getPosters(), poster]);
      } catch (error) {
        console.error(`Adding "${file.name}" to the event gallery failed:`, error);
        this.setState({
          error:
            error instanceof Error
              ? error.message
              : `"${file.name}" could not be added.`,
        });
      } finally {
        this.setState({ busy: false });
      }
    },

    handleDragOver(event) {
      event.preventDefault();
      if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
    },

    handleFileDrop(event) {
      event.preventDefault();
      if (this.state.busy) return;

      const files = Array.from(event.dataTransfer?.files || []);
      if (files.length !== 1) {
        this.setState({ error: "Drop one PDF at a time." });
        return;
      }

      this.uploadFile(files[0]);
    },

    async replaceMedia(index, event) {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (!file) return;

      this.setState({ busy: true, error: "" });
      try {
        const result = await this.props.onPersistMedia(file, {
          field: mediaField(this.props.field),
          privateUpload: false,
        });
        const mediaUrl = publicMediaPath(result?.payload?.file || result?.payload);
        if (!mediaUrl) throw new Error("The flyer could not be uploaded.");
        this.updatePoster(index, "mediaUrl", mediaUrl);
      } catch (error) {
        console.error("Replacing event flyer failed:", error);
        this.setState({
          error:
            error instanceof Error
              ? error.message
              : "The flyer could not be replaced.",
        });
      } finally {
        this.setState({ busy: false });
      }
    },

    deleteMedia(index) {
      this.updatePoster(index, "mediaUrl", "");
      this.setState({ error: "" });
    },

    renderPoster(poster, index) {
      const posters = this.getPosters();
      const inputStyle = fieldStyle();

      return h(
        "details",
        {
          key: `${poster.mediaUrl || "poster"}-${index}`,
          style: {
            border: "1px solid #dbe3ec",
            borderRadius: 10,
            background: "#fff",
          },
        },
        h(
          "summary",
          {
            style: {
              padding: 16,
              color: "#17324f",
              fontWeight: 700,
              cursor: "pointer",
            },
          },
          `${poster.title || `Flyer ${index + 1}`} - ${
            poster.category === "recurring" ? "Recurring" : "Upcoming"
          }`
        ),
        h(
          "section",
          {
            style: {
              display: "grid",
              gap: 12,
              padding: 16,
              borderTop: "1px solid #dbe3ec",
            },
          },
          h(
            "div",
            {
              style: {
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              },
            },
            h(
              "strong",
              { style: { color: "#17324f" } },
              `Flyer ${index + 1}`
            ),
            h(
              "div",
              { style: { display: "flex", gap: 6 } },
              h(
                "button",
                {
                  type: "button",
                  disabled: index === 0 || this.state.busy,
                  onClick: () => this.movePoster(index, -1),
                  style: fieldStyle({
                    width: "auto",
                    minHeight: 34,
                    padding: "5px 10px",
                    cursor: index === 0 ? "not-allowed" : "pointer",
                  }),
                },
                "Move up"
              ),
              h(
                "button",
                {
                  type: "button",
                  disabled: index === posters.length - 1 || this.state.busy,
                  onClick: () => this.movePoster(index, 1),
                  style: fieldStyle({
                    width: "auto",
                    minHeight: 34,
                    padding: "5px 10px",
                    cursor:
                      index === posters.length - 1
                        ? "not-allowed"
                        : "pointer",
                  }),
                },
                "Move down"
              ),
              h(
                "button",
                {
                  type: "button",
                  disabled: this.state.busy,
                  onClick: () => this.removePoster(index),
                  style: fieldStyle({
                    width: "auto",
                    minHeight: 34,
                    padding: "5px 10px",
                    borderColor: "#b91c1c",
                    color: "#b91c1c",
                    cursor: "pointer",
                  }),
                },
                "Remove"
              )
            ),
            ),
            h(
              "label",
              null,
              h(
                "span",
                { style: { display: "block", marginBottom: 5 } },
                "Title"
              ),
              h("input", {
                type: "text",
                value: poster.title || "",
                style: inputStyle,
                onChange: event =>
                  this.updatePoster(index, "title", event.target.value),
              })
            ),
            h(
              "label",
              null,
              h(
                "span",
                { style: { display: "block", marginBottom: 5 } },
                "Flyer file"
              ),
              h("input", {
                type: "text",
                value: poster.mediaUrl || "",
                style: inputStyle,
                onChange: event =>
                  this.updatePoster(index, "mediaUrl", event.target.value),
              }),
              poster.mediaUrl
                ? h(
                    "div",
                    {
                      style: {
                        marginTop: 10,
                        padding: 8,
                        border: "1px solid #dbe3ec",
                        borderRadius: 8,
                        background: "#f8fafc",
                      },
                    },
                    poster.mediaUrl.toLowerCase().endsWith(".pdf")
                      ? h(
                          "a",
                          {
                            href: poster.mediaUrl,
                            target: "_blank",
                            rel: "noopener noreferrer",
                            style: {
                              color: "#17324f",
                              fontWeight: 700,
                            },
                          },
                          `Preview PDF: ${poster.title || "Untitled flyer"}`
                        )
                      : h("img", {
                          src: poster.mediaUrl,
                          alt: poster.title || "Event flyer preview",
                          style: {
                            display: "block",
                            width: "100%",
                            maxHeight: "360px",
                            objectFit: "contain",
                            borderRadius: 6,
                            background: "#fff",
                          },
                        })
                  )
                : null,
              poster.mediaUrl
                ? h(
                    "button",
                    {
                      type: "button",
                      disabled: this.state.busy,
                      onClick: () => this.deleteMedia(index),
                      style: fieldStyle({
                        width: "auto",
                        marginTop: 8,
                        borderColor: "#b91c1c",
                        color: "#b91c1c",
                        fontWeight: 600,
                        cursor: this.state.busy ? "wait" : "pointer",
                      }),
                    },
                    "Delete uploaded flyer"
                  )
                : h(
                    "label",
                    {
                      style: {
                        display: "inline-block",
                        marginTop: 8,
                        color: "#17324f",
                        fontWeight: 600,
                        cursor: this.state.busy ? "wait" : "pointer",
                      },
                    },
                    "Upload File Directly",
                    h("input", {
                      type: "file",
                      accept: "application/pdf,.pdf",
                      disabled: this.state.busy,
                      style: { display: "block", marginTop: 5 },
                      onChange: event => this.replaceMedia(index, event),
                    })
                  )
            ),
            h(
              "div",
              {
                style: {
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: 12,
                },
              },
              h(
                "label",
                null,
                h(
                  "span",
                  { style: { display: "block", marginBottom: 5 } },
                  "Category"
                ),
                h(
                  "select",
                  {
                    value: poster.category || "upcoming",
                    style: inputStyle,
                    onChange: event =>
                      this.updatePoster(index, "category", event.target.value),
                  },
                  h(
                    "option",
                    { value: "upcoming" },
                    "Upcoming Parish Events"
                  ),
                  h(
                    "option",
                    { value: "recurring" },
                    "Recurring Parish Events"
                  )
                )
              ),
              h(
                "label",
                null,
                h(
                  "span",
                  { style: { display: "block", marginBottom: 5 } },
                  "Start date"
                ),
                h("input", {
                  type: "date",
                  value: poster.startsOn || "",
                  style: inputStyle,
                  onChange: event =>
                    this.updatePoster(index, "startsOn", event.target.value),
                })
              ),
              h(
                "label",
                null,
                h(
                  "span",
                  { style: { display: "block", marginBottom: 5 } },
                  "Expiration date"
                ),
                h("input", {
                  type: "date",
                  value: poster.expiresOn || "",
                  style: inputStyle,
                  onChange: event =>
                    this.updatePoster(index, "expiresOn", event.target.value),
                })
              )
            ),
            h(
              "label",
              null,
              h(
                "span",
                { style: { display: "block", marginBottom: 5 } },
                "Description"
              ),
              h("textarea", {
                value: poster.description || "",
                rows: 3,
                style: fieldStyle({ resize: "vertical" }),
                onChange: event =>
                  this.updatePoster(index, "description", event.target.value),
              })
            ),
            h(
              "label",
              {
                style: {
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  color: "#172033",
                },
              },
              h("input", {
                type: "checkbox",
                checked: Boolean(poster.isHidden),
                onChange: event =>
                  this.updatePoster(index, "isHidden", event.target.checked),
              }),
              "Hide this flyer"
            )
          )
        );
    },

    render() {
      const posters = this.getPosters();
      const defaults = this.state.defaults;

      return h(
        "div",
        { className: this.props.classNameWrapper },
        h(
          "div",
          {
            style: {
              display: "grid",
              gap: 12,
              marginBottom: 16,
              padding: 16,
              border: "1px solid #cbd5e1",
              borderRadius: 10,
              background: "#f8fafc",
            },
          },
          h(
            "strong",
            { style: { color: "#17324f" } },
            "Upload one flyer"
          ),
          h(
            "p",
            {
              style: {
                margin: 0,
                color: "#53657a",
                fontSize: "13px",
              },
            },
            "Choose one PDF per upload. Each PDF creates one collapsed flyer entry."
          ),
          h(
            "p",
            {
              style: {
                margin: 0,
                color: "#53657a",
                fontSize: "13px",
              },
            },
            "Each flyer has its own title, category, start date, and expiration date."
          ),
          h(
            "div",
            {
              style: {
                display: "grid",
                gridTemplateColumns:
                  "repeat(auto-fit, minmax(180px, 1fr))",
                gap: 12,
              },
            },
            h(
              "label",
              null,
              h(
                "span",
                { style: { display: "block", marginBottom: 5 } },
                "Default category"
              ),
              h(
                "select",
                {
                  value: defaults.category,
                  style: fieldStyle(),
                  onChange: event =>
                    this.updateDefault("category", event.target.value),
                },
                h(
                  "option",
                  { value: "upcoming" },
                  "Upcoming Parish Events"
                ),
                h(
                  "option",
                  { value: "recurring" },
                  "Recurring Parish Events"
                )
              )
            ),
            h(
              "label",
              null,
              h(
                "span",
                { style: { display: "block", marginBottom: 5 } },
                "Default start date"
              ),
              h("input", {
                type: "date",
                value: defaults.startsOn,
                style: fieldStyle(),
                onChange: event =>
                  this.updateDefault("startsOn", event.target.value),
              })
            ),
            h(
              "label",
              null,
              h(
                "span",
                { style: { display: "block", marginBottom: 5 } },
                "Default expiration date"
              ),
              h("input", {
                type: "date",
                value: defaults.expiresOn,
                style: fieldStyle(),
                onChange: event =>
                  this.updateDefault("expiresOn", event.target.value),
              })
            )
          ),
          h(
            "label",
            {
              onDragOver: event => this.handleDragOver(event),
              onDrop: event => this.handleFileDrop(event),
              style: {
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                minHeight: 72,
                padding: 14,
                border: "2px dashed #94a3b8",
                borderRadius: 8,
                background: this.state.busy ? "#f1f5f9" : "#fff",
                color: "#17324f",
                fontWeight: 700,
                cursor: this.state.busy ? "wait" : "pointer",
              },
            },
            this.state.busy
              ? "Uploading..."
              : "Choose one PDF or drop it here",
            h("input", {
              type: "file",
              accept: "application/pdf,.pdf",
              disabled: this.state.busy,
              style: { display: "none" },
              onChange: event => this.uploadPoster(event),
            })
          ),
          this.state.error
            ? h(
                "p",
                {
                  role: "alert",
                  style: { margin: 0, color: "#b91c1c" },
                },
                this.state.error
              )
            : null
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gap: 14,
            },
          },
          ...posters.map((poster, index) =>
            this.renderPoster(poster, index)
          ),
          posters.length === 0
            ? h(
                "p",
                {
                  style: {
                    margin: 0,
                    padding: 18,
                    border: "1px dashed #94a3b8",
                    borderRadius: 8,
                    color: "#64748b",
                    textAlign: "center",
                  },
                },
                "No flyers have been added yet."
              )
            : null
        ),
        h(
          "button",
          {
            type: "button",
            disabled: this.state.busy,
            onClick: () => this.addPoster(),
            style: fieldStyle({
              width: "auto",
              marginTop: 14,
              color: "#17324f",
              fontWeight: 700,
              cursor: "pointer",
            }),
          },
          "Add one flyer"
        )
      );
    },
  });

  window.CMS.registerWidget("event-gallery-posters", EventGalleryPostersControl);
})();
