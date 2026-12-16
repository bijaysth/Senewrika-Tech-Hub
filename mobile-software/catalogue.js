(() => {
const groups = window.MOBILE_TOOLS_CATEGORIES || [];
const all = groups.flatMap((g, gi) =>
  g.items.map((item, i) => ({
    name: item[0],
    domain: item[1],
    brand: item[2] || "",
    role: item[3] || "",
    category: g.name,
    icon: g.icon,
    description:
      item[0] +
      " is a " +
      (item[3] ? item[3].toLowerCase() : "mobile repair utility") +
      " for " +
      (item[2] || "Android & mobile") +
      " devices. Check the official source for compatible models, drivers, and instructions.",
    id: "mob-" + gi + "-" + i
  }))
);

const $ = id => document.getElementById(id);
const search = $("toolSearch"),
  category = $("toolCategory"),
  grid = $("toolGrid"),
  cats = $("categoryGrid"),
  heroSection = document.querySelector(".ms-hero"),
  catSection = document.querySelector(".pc-category-section"),
  listSection = document.querySelector(".ms-list-section"),
  trustSection = document.querySelector(".ms-trust-strip"),
  backBar = $("backBar"),
  backBtn = $("backToCategories"),
  clearBtn = $("clearFilters");
if (!grid || !cats || !search || !category) return;

$("toolCount").textContent = all.length;
$("catCount").textContent = groups.length;

groups.forEach(g => {
  const o = document.createElement("option");
  o.value = g.name;
  o.textContent = g.name + " (" + g.items.length + ")";
  category.append(o);
});

function logoSources(domain) {
  const host = new URL("https://" + domain).hostname;
  return [
    "https://www.google.com/s2/favicons?domain_url=" + encodeURIComponent("https://" + host) + "&sz=128",
    "https://icons.duckduckgo.com/ip3/" + host + ".ico"
  ];
}

function createLogoImg(name, domain, imgClass, fallbackTarget) {
  const img = document.createElement("img");
  img.className = imgClass;
  img.alt = name + " icon";
  img.loading = "lazy";
  img.decoding = "async";
  const sources = logoSources(domain);
  let idx = 0;
  img.onerror = () => {
    idx++;
    if (idx < sources.length) {
      img.src = sources[idx];
    } else {
      img.remove();
      fallbackTarget.textContent = name.trim().charAt(0).toUpperCase();
    }
  };
  img.src = sources[idx];
  return img;
}

function renderCategories() {
  cats.innerHTML = "";
  groups.forEach(g => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "ms-cat-card";
    card.dataset.category = g.name;

    const head = document.createElement("div");
    head.className = "ms-cat-head";
    const ico = document.createElement("span");
    ico.textContent = g.icon;
    const title = document.createElement("strong");
    title.textContent = g.name;
    head.append(ico, title);

    const miniGrid = document.createElement("div");
    miniGrid.className = "ms-cat-mini-grid";
    g.items.slice(0, 8).forEach(it => {
      const mini = document.createElement("div");
      mini.className = "ms-mini-item";
      const iconBox = document.createElement("span");
      iconBox.className = "ms-mini-ico";
      iconBox.append(createLogoImg(it[0], it[1], "", iconBox));
      const label = document.createElement("span");
      label.className = "ms-mini-label";
      label.textContent = it[0];
      mini.append(iconBox, label);
      miniGrid.append(mini);
    });

    const count = document.createElement("small");
    count.className = "ms-cat-count";
    count.textContent = "Open " + g.items.length + " Tools →";

    card.append(head, miniGrid, count);
    card.addEventListener("click", () => {
      openCategory(g.name, true);
    });
    cats.append(card);
  });
}

function syncUrl(catName) {
  const url = new URL(window.location.href);
  if (catName) {
    url.searchParams.set("category", catName);
  } else {
    url.searchParams.delete("category");
  }
  window.history.pushState({ category: catName || "" }, "", url.toString());
}

function openCategory(catName, pushUrl) {
  category.value = catName || "";
  search.value = "";
  if (pushUrl) syncUrl(catName);
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function render() {
  const q = search.value.trim().toLowerCase(),
    c = category.value;
  const isCategoryPage = Boolean(c);
  const showResults = isCategoryPage || Boolean(q);

  if (heroSection) heroSection.hidden = isCategoryPage;
  if (catSection) catSection.hidden = showResults;
  if (trustSection) trustSection.hidden = isCategoryPage;
  if (listSection) listSection.hidden = !showResults;
  if (backBar) backBar.hidden = !isCategoryPage;
  if (clearBtn) clearBtn.textContent = isCategoryPage ? "← All Categories" : "Clear search";

  if (!showResults) {
    grid.innerHTML = "";
    return;
  }

  const items = all.filter(
    x =>
      (!q || (x.name + " " + x.brand + " " + x.role + " " + x.category + " " + x.description).toLowerCase().includes(q)) &&
      (!c || x.category === c)
  );

  grid.innerHTML = "";
  $("resultsHeading").textContent = c || "Search Results";
  $("resultsSummary").textContent =
    "Showing " + items.length + " tools" + (c ? " in " + c : " across all categories") + ". Confirm device compatibility on each official source.";
  $("noResults").hidden = items.length !== 0;

  const frag = document.createDocumentFragment();
  items.forEach(x => {
    const card = document.createElement("article");
    card.className = "pc-software-card ms-tool-card";

    const top = document.createElement("div");
    top.className = "pc-card-top";

    const logo = document.createElement("span");
    logo.className = "pc-logo";
    logo.setAttribute("aria-label", x.name + " logo");
    logo.append(createLogoImg(x.name, x.domain, "pc-brand-logo", logo));

    const headText = document.createElement("div");
    headText.className = "ms-card-title-wrap";
    const h = document.createElement("h3");
    h.textContent = x.name;
    const badge = document.createElement("span");
    badge.className = "ms-brand-pill";
    badge.textContent = x.brand;
    headText.append(h, badge);
    top.append(logo, headText);

    const p = document.createElement("p");
    p.textContent = x.description;

    const note = document.createElement("div");
    note.className = "pc-platform-note";
    note.textContent = "Function: " + x.role;

    const actions = document.createElement("div");
    actions.className = "pc-card-actions";
    const dl = document.createElement("a");
    dl.href = "https://" + x.domain;
    dl.target = "_blank";
    dl.rel = "noopener noreferrer";
    dl.className = "pc-download";
    dl.textContent = "Download ↗";

    const site = document.createElement("a");
    site.href = "https://" + x.domain;
    site.target = "_blank";
    site.rel = "noopener noreferrer";
    site.textContent = "Official website ↗";

    actions.append(dl, site);
    card.append(top, p, note, actions);
    frag.append(card);
  });

  grid.append(frag);
}

search.addEventListener("input", render);
category.addEventListener("change", () => {
  syncUrl(category.value);
  render();
});
if (backBtn) {
  backBtn.addEventListener("click", () => openCategory("", true));
}
if (clearBtn) {
  clearBtn.addEventListener("click", () => {
    if (category.value) {
      openCategory("", true);
    } else {
      search.value = "";
      render();
    }
  });
}

window.addEventListener("popstate", () => {
  const param = new URLSearchParams(window.location.search).get("category") || "";
  category.value = param;
  search.value = "";
  render();
});

const initialCat = new URLSearchParams(window.location.search).get("category") || "";
if (initialCat && groups.some(g => g.name === initialCat)) {
  category.value = initialCat;
}

renderCategories();
render();
})();
