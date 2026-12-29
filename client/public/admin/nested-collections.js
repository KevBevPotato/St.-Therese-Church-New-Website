(function () {
  const style = document.createElement("style");
  style.textContent = `
    .cms-nested-collections {
      list-style: none;
      margin: 0;
      padding: 0 0 0 1.25rem;
    }

    .cms-nested-collections > li {
      margin: 0;
    }
  `;
  document.head.appendChild(style);

  const EVENT_COLLECTION_LABELS = [
    "Parish Events — One-Time: Individual one-time event entries",
    "Parish Events — Recurring: Individual recurring event entries",
  ];

  function normalize(text) {
    return (text || "").replace(/\s+/g, " ").trim();
  }

  function findCollectionItem(label) {
    return Array.from(document.querySelectorAll("li")).find(item => {
      const directText = Array.from(item.children)
        .filter(child => child.tagName !== "UL")
        .map(child => normalize(child.textContent))
        .join(" ");
      return directText === label;
    });
  }

  function nestEventCollections() {
    const homeItem = findCollectionItem("Home");
    if (!homeItem) return;

    const eventItems = EVENT_COLLECTION_LABELS.map(findCollectionItem).filter(Boolean);
    if (eventItems.length !== EVENT_COLLECTION_LABELS.length) return;

    let childList = homeItem.querySelector(":scope > ul");
    if (!childList) {
      childList = document.createElement("ul");
      childList.className = "cms-nested-collections";
      homeItem.appendChild(childList);
    }

    eventItems.forEach(item => {
      if (item.parentElement !== childList) childList.appendChild(item);
    });
  }

  const observer = new MutationObserver(nestEventCollections);

  observer.observe(document.documentElement, {
    childList: true,
    subtree: true,
  });

  nestEventCollections();
})();
