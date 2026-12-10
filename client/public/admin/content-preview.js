(function () {
  const h = window.h;
  const sectionLabels = {
    mass_reconciliation_times: "Mass & Reconciliation",
    adoration_times: "Adoration",
    announcements: "Announcements",
    new_parishioners: "New Parishioners",
    mass_intentions: "Mass Intentions",
    daily_scriptures: "Daily Scriptures",
    lectors: "Lectors",
    ushers: "Ushers",
    altar_servers: "Altar Servers",
    contributions: "Contributions",
    prayer_list: "Prayer List",
    a_little_laugh: "A Little Laugh",
    needs: "Community Needs",
    sponsors: "Sponsors",
  };

  function plainData(entry) {
    const data = entry.get("data");
    return data && typeof data.toJS === "function" ? data.toJS() : data || {};
  }

  function asText(value, limit = 260) {
    if (typeof value !== "string") return "";
    const text = value.trim();
    return text.length > limit ? `${text.slice(0, limit).trimEnd()}…` : text;
  }

  function localDateKey(date) {
    const year = String(date.getFullYear()).padStart(4, "0");
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function card(title, content, extraStyle = {}) {
    return h(
      "section",
      {
        style: {
          minWidth: 0,
          padding: 18,
          border: "1px solid #dbe3ec",
          borderRadius: 12,
          background: "#fff",
          boxShadow: "0 3px 12px #12243a0a",
          ...extraStyle,
        },
      },
      title &&
        h(
          "h3",
          {
            style: {
              margin: "0 0 10px",
              color: "#17324f",
              font: "bold 19px Georgia, serif",
              overflowWrap: "anywhere",
            },
          },
          title
        ),
      content
    );
  }

  function heading(data, fallback) {
    return data.title || data.pageTitle || data.name || fallback;
  }

  function Preview(renderContent) {
    return window.createClass({
      render() {
        const data = plainData(this.props.entry);
        const getAsset = this.props.getAsset;
        return h(
          "main",
          {
            style: {
              display: "grid",
              gap: 16,
              maxWidth: 1120,
              margin: "0 auto",
              padding: 22,
              background: "#f5f7fa",
              color: "#172033",
              font: "14px/1.55 system-ui, sans-serif",
            },
          },
          renderContent(data, getAsset)
        );
      },
    });
  }

  window.CMS.registerPreviewTemplate(
    "home_contact",
    Preview(data =>
      card(
        heading(data, "Contact the Parish"),
        h(
          "div",
          null,
          h("p", null, asText(data.description)),
          h("p", null, `${data.officeHours || ""} · ${data.phone || ""}`),
          h("p", null, `${data.email || ""} · ${data.address || ""}`)
        )
      )
    )
  );

  window.CMS.registerPreviewTemplate(
    "about_page_text",
    Preview(data =>
      card(
        heading(data, "About Saint Thérèse"),
        h(
          "div",
          null,
          h("p", null, asText(data.description)),
          h(
            "blockquote",
            { style: { margin: "20px 0 0", color: "#53657a" } },
            asText(data.quote)
          ),
          h("p", { style: { fontWeight: 700 } }, asText(data.quoteAttribution))
        )
      )
    )
  );

  window.CMS.registerPreviewTemplate(
    "staff_file",
    Preview((data, getAsset) =>
      h(
        "div",
        {
          style: {
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 14,
          },
        },
        ...(data.staff || []).map(member => {
          const photoUrl = member.photo
            ? getAsset(member.photo).toString()
            : "";
          return h(
            "article",
            {
              style: {
                minWidth: 0,
                overflow: "hidden",
                border: "1px solid #dbe3ec",
                background: "#fff",
                boxShadow: "0 3px 12px #12243a0a",
              },
            },
            h(
              "div",
              {
                style: {
                  aspectRatio: (member.photoAspect || "2/3").replace("/", " / "),
                  overflow: "hidden",
                  background: "#f1f5f9",
                },
              },
              photoUrl &&
                h("img", {
                  src: photoUrl,
                  alt: "",
                  style: {
                    display: "block",
                    width: "100%",
                    height: "100%",
                    objectFit: member.photoFit === "cover" ? "cover" : "contain",
                    objectPosition: member.photoPosition || "center 25%",
                  },
                })
            ),
            h(
              "div",
              { style: { padding: 14 } },
              h(
                "h3",
                {
                  style: {
                    margin: "0 0 8px",
                    color: "#17324f",
                    font: "bold 19px Georgia, serif",
                    overflowWrap: "anywhere",
                  },
                },
                member.name || "Staff member"
              ),
              h(
                "p",
                { style: { color: "#8b6728", fontWeight: 700 } },
                (member.titles || [])
                  .map(item => item.title)
                  .filter(Boolean)
                  .join(" · ")
              ),
              h("p", null, asText(member.duties || member.bio, 190)),
              h(
                "p",
                { style: { color: "#64748b", fontSize: 12 } },
                member.isHidden ? "Hidden from directory" : "Shown in directory"
              )
            )
          );
        })
      )
    )
  );

  window.CMS.registerPreviewTemplate(
    "bulletins_file",
    Preview(data => {
      const bulletins = data.bulletins || [];
      return h(
        "div",
        { style: { display: "grid", gap: 14 } },
        h(
          "header",
          null,
          h(
            "h1",
            {
              style: {
                margin: 0,
                color: "#17324f",
                font: "bold 30px Georgia, serif",
              },
            },
            "Parish Bulletin Preview"
          ),
          h(
            "p",
            { style: { margin: "6px 0 0", color: "#53657a" } },
            "Bulletin cards and the content sections shown on the bulletin page."
          )
        ),
        ...bulletins.map((bulletin, index) => {
          const sections = Object.entries(sectionLabels)
            .filter(([key]) => asText(bulletin[key]))
            .map(([key, label]) =>
              card(
                label,
                h(
                  "p",
                  {
                    style: {
                      margin: 0,
                      whiteSpace: "pre-wrap",
                      color: "#53657a",
                    },
                  },
                  asText(bulletin[key], 200)
                ),
                { padding: 13, boxShadow: "none" }
              )
            );
          return card(
            bulletin.title || `Bulletin ${index + 1}`,
            h(
              "div",
              null,
              h(
                "p",
                { style: { margin: "0 0 12px", color: "#64748b" } },
                `${bulletin.startDate || "Start date"} – ${bulletin.endDate || "End date"}${bulletin.pdfUrl ? " · PDF attached" : ""}`
              ),
              sections.length
                ? h(
                    "div",
                    {
                      style: {
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(210px, 1fr))",
                        gap: 10,
                      },
                    },
                    ...sections
                  )
                : h(
                    "p",
                    { style: { color: "#64748b" } },
                    "No bulletin sections have been filled in yet."
                  )
            )
          );
        })
      );
    })
  );

  window.CMS.registerPreviewTemplate(
    "event_gallery_file",
    Preview(data => {
      const posters = (data.posters || []).filter(poster => !poster.isHidden);
      return h(
        "div",
        { style: { display: "grid", gap: 16 } },
        card(
          data.title || "Parish Event Gallery",
          h(
            "p",
            { style: { margin: 0, color: "#53657a" } },
            data.description || "Event posters for parishioners."
          )
        ),
        ...["upcoming", "recurring", "archived"].map(category => {
          const todayKey = localDateKey(new Date());
          const categoryPosters = posters.filter(
            poster =>
              category === "archived"
                ? poster.expiresOn &&
                  poster.expiresOn.slice(0, 10) < todayKey
                : poster.category === category &&
                  (!poster.startsOn ||
                    poster.startsOn.slice(0, 10) <= todayKey) &&
                  (!poster.expiresOn ||
                    poster.expiresOn.slice(0, 10) >= todayKey)
          );
          const label =
            category === "upcoming"
              ? "Upcoming Parish Events"
              : category === "recurring"
                ? "Recurring Parish Events"
                : "Archived Parish Events";
          return card(
            `${label} (${categoryPosters.length})`,
            categoryPosters.length
              ? h(
                  "div",
                  {
                    style: {
                      display: "grid",
                      gridTemplateColumns:
                        "repeat(auto-fit, minmax(190px, 1fr))",
                      gap: 10,
                    },
                  },
                  ...categoryPosters.map(poster =>
                    card(
                      poster.title || "Untitled poster",
                      h(
                        "div",
                        null,
                        h(
                          "p",
                          {
                            style: {
                              margin: "0 0 6px",
                              color: "#8b6728",
                              fontWeight: 700,
                              fontSize: 12,
                            },
                          },
                          category === "archived"
                            ? `Expired ${poster.expiresOn}`
                            : poster.expiresOn
                              ? `${poster.startsOn ? `From ${poster.startsOn} · ` : ""}Through ${poster.expiresOn}`
                            : "Perpetual"
                        ),
                        h(
                          "p",
                          {
                            style: {
                              margin: 0,
                              color: "#53657a",
                              overflowWrap: "anywhere",
                            },
                          },
                          asText(poster.description, 160) ||
                            poster.mediaUrl ||
                            "No media selected"
                        )
                      ),
                      { padding: 12, boxShadow: "none" }
                    )
                  )
                )
              : h(
                  "p",
                  { style: { margin: 0, color: "#64748b" } },
                  "No posters in this category."
                )
          );
        })
      );
    })
  );

  window.CMS.registerPreviewTemplate(
    "resources_file",
    Preview((data, getAsset) =>
      h(
        "div",
        { style: { display: "grid", gap: 16 } },
        h(
          "h1",
          {
            style: {
              margin: 0,
              color: "#17324f",
              font: "bold 30px Georgia, serif",
            },
          },
          "Resources Preview"
        ),
        ...(data.categories || []).map(category =>
          card(
            category.title,
            h(
              "div",
              null,
              h("p", null, asText(category.description)),
              h(
                "div",
                {
                  style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                    gap: 10,
                  },
                },
                ...(category.links || []).map(link =>
                  card(
                    null,
                    h(
                      "article",
                      {
                        style: {
                          position: "relative",
                          minHeight: 220,
                          overflow: "hidden",
                          padding: 18,
                          borderRadius: 16,
                          border: "2px solid #dbe3ec",
                          background: "#fff",
                        },
                      },
                      link.image &&
                        h("img", {
                          src: getAsset(link.image).toString(),
                          alt: "",
                          style: {
                            position: "absolute",
                            inset: 0,
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: link.imageSettings?.position
                              ?.replace("object-", "") || "center",
                            opacity:
                              Number(
                                link.imageSettings?.opacity?.replace(
                                  "opacity-",
                                  ""
                                )
                              ) / 100 || 0.4,
                            transform: `scale(${
                              Number(
                                link.imageSettings?.scale?.replace(
                                  "scale-",
                                  ""
                                )
                              ) / 100 || 1
                            })`,
                          },
                        }),
                      h("div", {
                        style: {
                          position: "absolute",
                          inset: 0,
                          background: "rgba(255,255,255,0.8)",
                        },
                      }),
                      h(
                        "div",
                        {
                          style: {
                            position: "relative",
                            display: "grid",
                            gap: 8,
                          },
                        },
                        link.iconImage &&
                          h("img", {
                            src: getAsset(link.iconImage).toString(),
                            alt: "",
                            style: {
                              width: 56,
                              height: 56,
                              objectFit: "cover",
                              objectPosition: "center",
                              borderRadius:
                                link.logoSettings?.rounded === "rounded-full"
                                  ? "50%"
                                  : 10,
                              border:
                                link.logoSettings?.border === "border-none"
                                  ? "0"
                                  : "1px solid #dbe3ec",
                              opacity:
                                Number(
                                  link.logoSettings?.opacity?.replace(
                                    "opacity-",
                                    ""
                                  )
                                ) / 100 || 1,
                            },
                          }),
                        h(
                          "h3",
                          {
                            style: {
                              margin: 0,
                              color: "#17324f",
                              font: "bold 19px Georgia, serif",
                            },
                          },
                          asText(link.title, 100)
                        ),
                        h("p", null, asText(link.description))
                      )
                    ),
                    { padding: 0, boxShadow: "none" }
                  )
                )
              )
            )
          )
        )
      )
    )
  );

  window.CMS.registerPreviewTemplate(
    "faith_formation_file",
    Preview((data, getAsset) =>
      h(
        "div",
        { style: { display: "grid", gap: 14 } },
        h(
          "h1",
          {
            style: {
              margin: 0,
              color: "#17324f",
              font: "bold 30px Georgia, serif",
            },
          },
          "Wednesday Family Faith Formation Preview"
        ),
        ...(data.categories || []).map(category =>
          card(
            category.title || "Formation program",
            h(
              "div",
              null,
              h(
                "p",
                null,
                asText(category.shortDescription || category.longDescription)
              ),
              h(
                "p",
                { style: { color: "#64748b" } },
                [
                  category.ageRange,
                  category.meetingTime,
                  category.location && `Room ${category.location}`,
                ]
                  .filter(Boolean)
                  .join(" · ")
              ),
              h(
                "p",
                null,
                `Resources: ${
                  (category.resources || [])
                    .map(resource => resource.title)
                    .filter(Boolean)
                    .join(", ") || "None listed"
                }`
              ),
              h(
                "div",
                {
                  style: {
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 8,
                    marginTop: 12,
                  },
                },
                ...(category.catechists || [])
                  .filter(catechist => catechist.photo)
                  .slice(0, 4)
                  .map(catechist =>
                    h("img", {
                      src: getAsset(catechist.photo).toString(),
                      alt: `${catechist.name || "Catechist"} crop preview`,
                      title: `${catechist.name || "Catechist"} portrait crop`,
                      style: {
                        width: 64,
                        height: 64,
                        borderRadius: "50%",
                        objectFit: "cover",
                        objectPosition: catechist.photoPosition || "center 25%",
                      },
                    })
                  )
              ),
              h(
                "div",
                {
                  style: {
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                    gap: 8,
                    marginTop: 12,
                  },
                },
                ...(category.photos || [])
                  .slice(0, 4)
                  .map((photo, index) =>
                    h(
                      "div",
                      {
                        style: {
                          aspectRatio: "16 / 9",
                          overflow: "hidden",
                          background: "#f1f5f9",
                        },
                      },
                      h("img", {
                        src: getAsset(photo).toString(),
                        alt: `Program image ${index + 1} crop preview`,
                        style: {
                          display: "block",
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          objectPosition:
                            data.settings?.programPhotoPosition || "center",
                        },
                      })
                    )
                  )
              )
            )
          )
        )
      )
    )
  );

  window.CMS.registerPreviewTemplate(
    "announcements_file",
    Preview((data, getAsset) => {
      const settings = data.settings || {};
      const opacity = Math.max(
        0,
        Math.min(1, Number(settings.heroLinkOpacity ?? 0.78))
      );
      const badgePosition = settings.heroLinkPosition || "top-right";
      const positionStyles = {
        "top-right": { top: 12, right: 12 },
        "top-left": { top: 12, left: 12 },
        "bottom-right": { bottom: 12, right: 12 },
        "bottom-left": { bottom: 12, left: 12 },
      };
      const aspectRatio = (settings.cardImageAspect || "16/9").replace(
        "/",
        " / "
      );
      const announcements = data.announcements || [];

      return h(
        "div",
        { style: { display: "grid", gap: 16 } },
        card(
          settings.title || "Parish Announcements",
          h(
            "div",
            null,
            h("p", null, asText(settings.description)),
            h(
              "div",
              {
                style: {
                  position: "relative",
                  minHeight: 180,
                  padding: 16,
                  overflow: "hidden",
                  borderRadius: 10,
                  background:
                    "linear-gradient(120deg, #17324f, #6b7b8d)",
                },
              },
              h(
                "span",
                {
                  style: {
                    position: "absolute",
                    ...positionStyles[badgePosition],
                    maxWidth: "80%",
                    padding: "8px 12px",
                    borderRadius: 24,
                    background: previewColorWithOpacity(
                      settings.heroLinkBackgroundColor || "#102a45",
                      opacity
                    ),
                    color: settings.heroLinkTextColor || "#ffffff",
                    font: "bold 12px Arial, sans-serif",
                  },
                },
                "Parish announcement · Latest active notice"
              ),
              h(
                "p",
                {
                  style: {
                    position: "absolute",
                    left: 16,
                    bottom: 10,
                    color: "#fff",
                    font: "bold 16px Georgia, serif",
                  },
                },
                "Home hero announcement link placement preview"
              )
            )
          )
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: `repeat(${settings.cardColumns === 2 ? 2 : 3}, minmax(0, 1fr))`,
              gap: 14,
            },
          },
          ...announcements.map(announcement =>
            h(
              "article",
              {
                style: {
                  minWidth: 0,
                  overflow: "hidden",
                  border: "1px solid #dbe3ec",
                  borderRadius: 10,
                  background: "#fff",
                },
              },
              h(
                "div",
                {
                  style: {
                    aspectRatio,
                    overflow: "hidden",
                    background: "#f1f5f9",
                  },
                },
                announcement.image &&
                  h("img", {
                    src: getAsset(announcement.image).toString(),
                    alt: announcement.imageAlt || "",
                    style: {
                      display: "block",
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: announcement.imagePosition || "center",
                    },
                  })
              ),
              h(
                "div",
                { style: { padding: 14 } },
                h(
                  "h3",
                  {
                    style: {
                      margin: "0 0 8px",
                      color: "#17324f",
                      font: "bold 18px Georgia, serif",
                    },
                  },
                  announcement.title || "Announcement title"
                ),
                h("p", null, asText(announcement.description, 140)),
                h(
                  "p",
                  { style: { color: "#64748b", fontSize: 12 } },
                  `${announcement.launchDate || "Launch date"} – ${announcement.expirationDate || "Expiration date"}`
                )
              )
            )
          )
        )
      );
    })
  );

  window.CMS.registerPreviewTemplate(
    "get_involved_file",
    Preview(data => {
      const settings = data.settings || {};
      return h(
        "div",
        { style: { display: "grid", gap: 14 } },
        card(
          settings.pageTitle || "Get Involved",
          h("p", null, asText(settings.introduction))
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
              gap: 14,
            },
          },
          ...(data.opportunities || []).map(opportunity =>
            card(
              opportunity.title || "Opportunity",
              h(
                "div",
                null,
                h("p", null, asText(opportunity.description)),
                h(
                  "p",
                  { style: { color: "#64748b" } },
                  [
                    opportunity.organization,
                    opportunity.date,
                    opportunity.contactName,
                    opportunity.contactPhone,
                  ]
                    .filter(Boolean)
                    .join(" · ")
                ),
                h(
                  "p",
                  { style: { color: "#8b6728", fontWeight: 700 } },
                  `${(opportunity.signUpLinks || []).length} signup link(s)`
                )
              )
            )
          )
        )
      );
    })
  );

  window.CMS.registerPreviewTemplate(
    "organizations",
    Preview(data =>
      h(
        "div",
        { style: { display: "grid", gap: 14 } },
        card(
          heading(data, "Organization"),
          h(
            "div",
            null,
            h(
              "p",
              { style: { color: "#8b6728", fontWeight: 700 } },
              asText(data.tagline)
            ),
            h("p", null, asText(data.description)),
            h(
              "p",
              { style: { color: "#64748b" } },
              [
                data.meetingSchedule,
                data.room && `Room ${data.room}`,
                data.contactName,
                data.contactPhone,
              ]
                .filter(Boolean)
                .join(" · ")
            )
          )
        ),
        h(
          "div",
          {
            style: {
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 12,
            },
          },
          ...(data.stats || []).map(stat =>
            card(
              stat.label,
              h(
                "strong",
                { style: { fontSize: 24, color: "#8b6728" } },
                stat.value
              )
            )
          ),
          ...(data.officers || []).map(officer =>
            card(officer.name || officer.title, h("p", null, officer.title))
          ),
          ...(data.members || [])
            .filter(member => !member.isHidden)
            .map(member =>
              card(
                member.name || "Member",
                h(
                  "p",
                  { style: { color: "#64748b" } },
                  "Visible in members gallery"
                )
              )
            )
        )
      )
    )
  );
})();
