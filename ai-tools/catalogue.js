(() => {
const groups = window.AI_TOOLS_CATEGORIES || [];
const raw = groups.flatMap((g, gi) =>
  g.items.map((item, i) => ({
    name: item[0],
    domain: item[1],
    typeNote: item[2] || "",
    category: g.name,
    icon: g.icon,
    description:
      item[0] +
      " is an official " +
      (item[2] ? item[2].toLowerCase() : "AI tool") +
      " platform. Visit the official website to explore current features, pricing, and availability.",
    id: "ai-" + gi + "-" + i
  }))
);

const seen = new Set();
const all = raw.filter(x => {
  const k = x.name.toLowerCase();
  if (seen.has(k)) return false;
  seen.add(k);
  return true;
});

const $ = id => document.getElementById(id);
const search = $("aiSearch"),
  category = $("aiCategory"),
  grid = $("aiGrid"),
  cats = $("aiCategoryGrid");
if (!grid || !cats) return;

$("aiCount").textContent = all.length;
groups.forEach(g => {
  const o = document.createElement("option");
  o.value = g.name;
  o.textContent = g.name;
  category.append(o);
});

function renderCategories() {
  cats.innerHTML = "";
  groups.forEach(g => {
    const b = document.createElement("button");
    b.className = "pc-category";
    b.type = "button";
    b.dataset.category = g.name;
    b.innerHTML =
      "<span>" +
      g.icon +
      "</span><b>" +
      g.name +
      "</b><small>" +
      g.items.length +
      " tools</small>";
    b.addEventListener("click", () => {
      category.value = g.name;
      render();
      document.querySelector(".pc-list-section").scrollIntoView({ behavior: "smooth" });
    });
    cats.append(b);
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
  const items = all.filter(
    x =>
      (!q || (x.name + " " + x.category + " " + x.typeNote + " " + x.description).toLowerCase().includes(q)) &&
      (!c || x.category === c)
  );
  grid.innerHTML = "";
  $("resultsHeading").textContent = c || "All AI Tools";
  $("resultsSummary").textContent =
    "Showing " + items.length + " of " + all.length + " AI tools. Visit each official website for current features and access.";
  $("noResults").hidden = items.length !== 0;

  items.forEach(x => {
    const card = document.createElement("article");
    card.className = "pc-software-card";

    const top = document.createElement("div");
    top.className = "pc-card-top";

    const logo = document.createElement("span");
    logo.className = "pc-logo";
    logo.setAttribute("aria-label", x.name + " logo");

    const img = document.createElement("img");
    img.className = "pc-brand-logo";
    img.alt = x.name + " official website icon";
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

    const h = document.createElement("h3");
    h.textContent = x.name;
    top.append(logo, h);

    const p = document.createElement("p");
    p.textContent = x.description;

    const actions = document.createElement("div");
    actions.className = "pc-card-actions";
    const openBtn = document.createElement("a");
    openBtn.href = "https://" + x.domain;
    openBtn.target = "_blank";
    openBtn.rel = "noopener noreferrer";
    openBtn.className = "pc-download";
    openBtn.textContent = "Open Tool ↗";

    const siteBtn = document.createElement("a");
    siteBtn.href = "https://" + x.domain;
    siteBtn.target = "_blank";
    siteBtn.rel = "noopener noreferrer";
    siteBtn.textContent = "Official website ↗";

    actions.append(openBtn, siteBtn);

    if (x.typeNote) {
      const note = document.createElement("div");
      note.className = "pc-platform-note";
      note.textContent = "Type: " + x.typeNote;
      card.append(top, p, note, actions);
    } else {
      card.append(top, p, actions);
    }

    grid.append(card);
  });

  document.querySelectorAll(".pc-category").forEach(b => b.classList.toggle("active", b.dataset.category === c));
}

[search, category].forEach(el => el.addEventListener(el === search ? "input" : "change", render));
$("clearFilters").addEventListener("click", () => {
  search.value = "";
  category.value = "";
  render();
});

renderCategories();
render();
})();
