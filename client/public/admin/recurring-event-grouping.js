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
  const GROUP_ORDER = [
    "Formation",
    "Fun Events",
    "Charitable Events",
    "Meetings",
    "Liturgical",
  ];
  const GROUP_SET = new Set(GROUP_ORDER);
  const TITLE_ORDER = [
    "Wednesday Family Faith Formation",
    "Wednesday Family Faith Formation (XLT)",
    "Wednesday Family Faith Formation (Safe Environment)",
    "OCIA",
    "OCIA Info Meeting",
    "OCIA Class",
    "Epic Journey",
    "Pinochle Night",
    "Parish Pinochle Night",
    "Connect Groups",
    "Youth Rolls After Mass",
    "Youth Rolls after Mass",
    "Blood Drive",
    "Knights of Columbus Meeting",
    "Knights Special Events",
    "KoC Parish Dinner",
    "Catholic Daughters Meeting",
    "Catholic Daughters",
    "Altar Society Meeting",
    "Secular Franciscans Meeting | 1pm",
    "Secular Franciscans Meeting",
    "Parish Council Meeting",
    "Widow's Social Group",
    "Widows' Social Group",
    "Widow's Group Lunch",
    "Saturday Vigil Mass | 4:30pm",
    "Sunday Mass | 9am",
    "Sunday Mass | 4:30pm",
    "Sunday Mass | 5:30pm",
    "Daily Mass",
    "Daily Rosary",
    "Holy Hour",
    "Adoration & Reconciliation",
    "First Fridays Adoration",
    "Family Rosary",
  ];
  const TITLE_RANK = new Map(TITLE_ORDER.map((title, index) => [title, index]));

  function normalize(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  function isEventEntryLink(link) {
    const href = link.getAttribute("href") || "";
    return href.includes("/collections/recurring_events/entries/") ||
      href.includes("/collections/one_time_events/entries/");
  }

  function getEntryRow(link) {
    return link.closest("li") || link.closest("tr") || link.closest("[data-cms-entry]") || link;
  }

  function getEntryTitle(link) {
    const text = normalize(link.textContent);
    const separatorIndex = text.indexOf(" · ");
    if (separatorIndex === -1) return { group: "Unassigned", title: text || "Untitled event" };

    const group = text.slice(0, separatorIndex);
    const parts = text.slice(separatorIndex + 3).split(" · ");
    const title = parts[0];
    return {
      group: GROUP_SET.has(group) ? group : "Unassigned",
      title: title || "Untitled event",
    };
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
      const entry = link ? getEntryTitle(link) : { group: "Unassigned", title: "Untitled event" };
      if (!grouped.has(entry.group)) grouped.set(entry.group, []);
      grouped.get(entry.group).push(row);
    });

    const orderedGroups = [
      ...GROUP_ORDER.filter(group => grouped.has(group)),
      ...Array.from(grouped.keys()).filter(group => !GROUP_SET.has(group)).sort(),
    ];

    const fragment = document.createDocumentFragment();
    orderedGroups.forEach((group) => {
      const titleRows = grouped.get(group).sort((left, right) => {
        const leftLink = left.querySelector("a[href]");
        const rightLink = right.querySelector("a[href]");
        const leftTitle = leftLink ? getEntryTitle(leftLink).title : "";
        const rightTitle = rightLink ? getEntryTitle(rightLink).title : "";
        const leftRank = TITLE_RANK.get(leftTitle) ?? Number.MAX_SAFE_INTEGER;
        const rightRank = TITLE_RANK.get(rightTitle) ?? Number.MAX_SAFE_INTEGER;
        if (leftRank !== rightRank) return leftRank - rightRank;
        return leftTitle.localeCompare(rightTitle);
      });
      const firstRow = titleRows[0];
      const heading = document.createElement(firstRow.tagName === "LI" ? "li" : "div");
      heading.className = "recurring-event-title-heading";
      heading.textContent = group;
      heading.setAttribute("role", "heading");
      heading.setAttribute("aria-level", "3");
      fragment.appendChild(heading);
      titleRows.forEach((row) => fragment.appendChild(row));
    });

    parent.appendChild(fragment);
  }

  function applyGrouping() {
    if (
      !window.location.hash.includes("/collections/recurring_events") &&
      !window.location.hash.includes("/collections/one_time_events")
    ) return;

    const links = Array.from(document.querySelectorAll("a[href]"))
      .filter(isEventEntryLink);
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
