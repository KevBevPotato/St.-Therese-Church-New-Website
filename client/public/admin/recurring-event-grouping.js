(function () {
  const style = document.createElement("style");
  style.textContent = `
    .recurring-event-title-heading {
      box-sizing: border-box;
      width: 100%;
      padding: 1.25rem 1.25rem 0.5rem;
      color: #1f2937;
      font-family: inherit;
      font-size: 1.05rem;
      font-weight: 700;
      letter-spacing: 0.01em;
      border-top: 1px solid #e5e7eb;
    }

    li.recurring-event-title-heading {
      list-style: none;
    }
  `;
  document.head.appendChild(style);

  let scheduled = false;

  function normalize(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  function isRecurringEventEntryLink(link) {
    const href = link.getAttribute("href") || "";
    return href.includes("/collections/recurring_events/entries/");
  }

  function getEntryRow(link) {
    return link.closest("li") || link.closest("tr") || link.closest("[data-cms-entry]") || link;
  }

  function getEntryTitle(link) {
    const title = normalize(link.textContent);
    return title || "Untitled event";
  }

  function removeExistingHeadings(parent) {
    parent.querySelectorAll(":scope > .recurring-event-title-heading").forEach((heading) => {
      heading.remove();
    });
  }

  function groupEntries(parent, rows) {
    removeExistingHeadings(parent);

    const grouped = new Map();
    rows.forEach((row) => {
      const link = row.querySelector("a[href]");
      const title = link ? getEntryTitle(link) : "Untitled event";
      if (!grouped.has(title)) grouped.set(title, []);
      grouped.get(title).push(row);
    });

    const sortedTitles = Array.from(grouped.keys()).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base" })
    );

    const fragment = document.createDocumentFragment();
    sortedTitles.forEach((title) => {
      const titleRows = grouped.get(title);
      const firstRow = titleRows[0];
      const heading = document.createElement(firstRow.tagName === "LI" ? "li" : "div");
      heading.className = "recurring-event-title-heading";
      heading.textContent = title;
      heading.setAttribute("role", "heading");
      heading.setAttribute("aria-level", "3");
      fragment.appendChild(heading);
      titleRows.forEach((row) => fragment.appendChild(row));
    });

    parent.appendChild(fragment);
  }

  function applyGrouping() {
    if (!window.location.hash.includes("/collections/recurring_events")) return;

    const links = Array.from(document.querySelectorAll("a[href]"))
      .filter(isRecurringEventEntryLink);
    if (!links.length) return;

    const rowsByParent = new Map();
    links.forEach((link) => {
      const row = getEntryRow(link);
      if (!row) return;
      const parent = row.parentElement;
      if (!parent) return;
      if (!rowsByParent.has(parent)) rowsByParent.set(parent, []);
      if (!rowsByParent.get(parent).includes(row)) rowsByParent.get(parent).push(row);
    });

    rowsByParent.forEach((rows, parent) => {
      if (rows.length < 1) return;
      const signature = rows
        .map((row) => normalize(row.textContent))
        .sort()
        .join("\u0000");
      if (parent.dataset.recurringGroupingSignature === signature) return;
      parent.dataset.recurringGroupingSignature = signature;
      groupEntries(parent, rows);
    });
  }

  function scheduleGrouping() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(() => {
      scheduled = false;
      applyGrouping();
    });
  }

  const observer = new MutationObserver(scheduleGrouping);
  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  window.addEventListener("hashchange", scheduleGrouping);
  scheduleGrouping();
})();
