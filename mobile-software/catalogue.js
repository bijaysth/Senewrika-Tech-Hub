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
  catSection = document.querySelector(".pc-category-section"),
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

    const preview = document.createElement("div");
    preview.className = "ms-cat-preview";
    g.items.slice(0, 4).forEach(it => {
      const chip = document.createElement("span");
      chip.textContent = it[0];
      preview.append(chip);
    });

    const count = document.createElement("small");
    count.className = "ms-cat-count";
    count.textContent = g.items.length + " tools · View all ›";

    card.append(head, preview, count);
    card.addEventListener("click", () => {
      category.value = g.name;
      render();
      document.querySelector(".ms-search-area").scrollIntoView({ behavior: "smooth" });
    });
    cats.append(card);
  });
}

function logoSources(x) {
  const host = new URL("https://" + x.domain).hostname;
  return [
    "https://www.google.com/s2/favicons?domain_url=" + encodeURIComponent("https://" + host) + "&sz=128",
    "https://icons.duckduckgo.com/ip3/" + host + ".ico"
  ];
}

function render() {
  const q = search.value.trim().toLowerCase(),
    c = category.value;
  if (catSection) catSection.hidden = Boolean(c);
  if (clearBtn) clearBtn.textContent = c ? "← All Categories" : "Clear filters";
  const items = all.filter(
    x =>
      (!q || (x.name + " " + x.brand + " " + x.role + " " + x.category + " " + x.description).toLowerCase().includes(q)) &&
      (!c || x.category === c)
  );

  grid.innerHTML = "";
  $("resultsHeading").textContent = c || "All Mobile Repair & Firmware Tools";
  $("resultsSummary").textContent =
    "Showing " + items.length + " of " + all.length + " tools. Confirm device model and firmware compatibility on each official source.";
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

    const img = document.createElement("img");
    img.className = "pc-brand-logo";
    img.alt = x.name + " official icon";
    img.loading = "lazy";
    img.decoding = "async";
    const sources = logoSources(x);
    let idx = 0;
    img.onerror = () => {
      idx++;
      if (idx < sources.length) {
        img.src = sources[idx];
      } else {
        img.remove();
        logo.textContent = x.name.trim().charAt(0).toUpperCase();
      }
    };
    img.src = sources[idx];
    logo.append(img);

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
  document.querySelectorAll(".ms-cat-card").forEach(b => b.classList.toggle("active", b.dataset.category === c));
}

search.addEventListener("input", render);
category.addEventListener("change", render);
$("clearFilters").addEventListener("click", () => {
  search.value = "";
  category.value = "";
  render();
});

renderCategories();
render();
})();
