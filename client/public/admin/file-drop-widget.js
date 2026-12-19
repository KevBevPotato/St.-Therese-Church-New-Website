(function () {
  const h = window.h;

  function isImageFile(file) {
    return (
      file.type.startsWith("image/") ||
      /\.(avif|bmp|gif|heic|heif|ico|jfif|jpe?g|png|svg|tiff?|webp)$/i.test(
        file.name
      )
    );
  }

  function publicMediaPath(mediaFile, props) {
    const filePath =
      typeof mediaFile === "string" ? mediaFile : mediaFile?.path;
    if (!filePath) throw new Error("The uploaded file has no usable path.");
    if (/^(https?:)?\/\//i.test(filePath)) return filePath;

    const fileName = filePath.split("/").pop();
    if (!fileName) throw new Error("The uploaded file has no usable path.");

    const publicFolder =
      props.field.get("public_folder") ||
      (props.config && props.config.get("public_folder")) ||
      "";
    const normalizedFolder = publicFolder.replace(/\/+$/, "");
    return normalizedFolder ? `${normalizedFolder}/${fileName}` : filePath;
  }

  function createDropControl(BuiltInControl, isImage) {
    return window.createClass({
      getInitialState() {
        return { busy: false, error: "" };
      },

      async uploadFile(file) {
        this.setState({ busy: true, error: "" });
        try {
          const result = await this.props.onPersistMedia(file, {
            field: this.props.field,
            privateUpload: this.props.field.get("private"),
          });
          const mediaFile = result?.payload?.file || result?.payload;
          this.props.onChange(publicMediaPath(mediaFile, this.props));
        } catch (error) {
          console.error("Uploading a dropped CMS file failed:", error);
          this.setState({
            error:
              error instanceof Error
                ? error.message
                : "The dropped file could not be uploaded.",
          });
        } finally {
          this.setState({ busy: false });
        }
      },

      handleDragOver(event) {
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "copy";
      },

      handleFileInputChange(event) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (file) this.uploadFile(file);
      },

      handleDrop(event) {
        event.preventDefault();
        if (this.state.busy) return;

        const files = Array.from(event.dataTransfer?.files || []);
        if (files.length !== 1) {
          this.setState({ error: "Drop one file at a time." });
          return;
        }

        const file = files[0];
        if (isImage && !isImageFile(file)) {
          this.setState({ error: "Please drop an image file." });
          return;
        }

        if (!this.dropInput) {
          this.setState({ error: "The upload control is not ready." });
          return;
        }

        const transfer = new DataTransfer();
        transfer.items.add(file);
        this.dropInput.files = transfer.files;
        this.dropInput.dispatchEvent(
          new Event("change", { bubbles: true })
        );
      },

      render() {
        const fileType = isImage ? "image" : "file";

        return h(
          "div",
          null,
          h(BuiltInControl, this.props),
          h(
            "div",
            {
              onDragOver: event => this.handleDragOver(event),
              onDrop: event => this.handleDrop(event),
              role: "region",
              "aria-label": `Drop one ${fileType} here to upload`,
              style: {
                marginTop: 8,
                padding: "12px 16px",
                border: "2px dashed #94a3b8",
                borderRadius: 8,
                color: "#53657a",
                fontSize: 13,
                textAlign: "center",
              },
            },
            this.state.busy
              ? "Uploading..."
              : `Or drop one ${fileType} here to upload`,
            this.state.error
              ? h(
                  "p",
                  {
                    role: "alert",
                    style: { margin: "8px 0 0", color: "#b91c1c" },
                  },
                  this.state.error
                )
              : null,
            h("input", {
              ref: input => {
                this.dropInput = input;
              },
              type: "file",
              accept: isImage ? "image/*" : undefined,
              onChange: event => this.handleFileInputChange(event),
              style: { display: "none" },
            })
          )
        );
      },
    });
  }

  for (const widgetName of ["file", "image"]) {
    const widget = window.CMS.getWidget(widgetName);
    if (!widget?.control) {
      throw new Error(`The Decap CMS ${widgetName} widget could not be loaded.`);
    }

    window.CMS.registerWidget(
      widgetName,
      createDropControl(widget.control, widgetName === "image"),
      widget.preview,
      widget.schema
    );
  }
})();
