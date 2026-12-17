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
  heroSection = document.querySelector(".ms-hero, .dir-slider"),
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

function getMobileBannerConfig(catName, count) {
  if (!catName) {
    return {
      eyebrow: "Mobile Service Lab · Android &amp; iPhone",
      titleHtml: "Mobile Repair &amp;<br><span>Software Tools</span>",
      lead: "Firmware flashers, USB drivers, ADB/Fastboot, chipset tools & diagnostics in one clean hub.",
      statsHtml: '<div class="dir-stat-cell"><strong><b id="toolCount">' + all.length + '</b>+</strong><span>Repair Tools</span></div><div class="dir-stat-cell"><strong><b id="catCount">' + groups.length + '</b></strong><span>Brands &amp; Chips</span></div><div class="dir-stat-cell"><strong>All-in-One</strong><span>Flash · Unlock · Fix</span></div>',
      slides: [
        { src: "assets/mobile-banner-1.jpg", alt: "Smartphone repair and diagnostic workbench" },
        { src: "assets/mobile-banner-2.jpg", alt: "Mobile chipset telemetry and repair schematics" },
        { src: "assets/mobile-banner-3.jpg", alt: "Android firmware flash and diagnostic hub" }
      ]
    };
  }

  let slides = [
    { src: "assets/banners/mob-android-brands.svg", alt: catName + " mobile repair visual" },
    { src: "assets/mobile-banner-1.jpg", alt: "Smartphone service and repair workbench" },
    { src: "assets/mobile-banner-3.jpg", alt: "Mobile firmware and unlock studio" }
  ];
  let eyebrow = "MOBILE REPAIR · BRAND SUITE";
  let lead = "Official firmware flashers, USB drivers, service utilities &amp; diagnostic tools for " + catName + ".";

  if (/Samsung/i.test(catName)) {
    eyebrow = "MOBILE REPAIR · SAMSUNG GALAXY";
    lead = "Odin3 flashers, SamFw, SamFirm, Samsung USB drivers, Smart Switch &amp; Galaxy service utilities.";
    slides = [
      { src: "assets/banners/mob-samsung.svg", alt: "Samsung Galaxy repair and Odin firmware banner" },
      { src: "assets/gadgets/galaxy-s27-ultra-1.jpg", alt: "Samsung Galaxy flagship smartphone hardware" },
      { src: "assets/mobile-banner-1.jpg", alt: "Mobile repair workbench for Samsung devices" }
    ];
  } else if (/Xiaomi|Redmi|POCO/i.test(catName)) {
    eyebrow = "MOBILE REPAIR · XIAOMI / REDMI / POCO";
    lead = "Mi Flash Tool, Mi Unlock, XiaoMiTool V2, XiaomiADB, Mi PC Suite &amp; Fastboot ROM utilities.";
    slides = [
      { src: "assets/banners/mob-xiaomi.svg", alt: "Xiaomi Redmi and POCO flash tool showcase" },
      { src: "assets/gadgets/xiaomi-18-ultra-1.jpg", alt: "Xiaomi flagship smartphone camera &amp; chassis" },
      { src: "assets/mobile-banner-3.jpg", alt: "Android firmware flash and unlock utility" }
    ];
  } else if (/Apple|iPhone|iPad/i.test(catName)) {
    eyebrow = "MOBILE REPAIR · APPLE iOS &amp; iPAD";
    lead = "3uTools, iTunes, Apple Devices, iMazing, IPSW firmware restore &amp; iOS diagnostic utilities.";
    slides = [
      { src: "assets/banners/mob-apple.svg", alt: "Apple iPhone and iPad firmware repair visual" },
      { src: "assets/gadgets/iphone-18-pro-1.jpg", alt: "Apple iPhone flagship titanium device" },
      { src: "assets/mobile-banner-1.jpg", alt: "Smartphone hardware &amp; USB-C repair desk" }
    ];
  } else if (/Qualcomm|MediaTek|Unisoc|Spreadtrum/i.test(catName)) {
    eyebrow = "CHIPSET LEVEL · QCOM / MTK / UNISOC";
    lead = "QFIL, SP Flash Tool, MTKClient, Maui META, SPD ResearchDownload &amp; chipset EDL/BROM drivers.";
    slides = [
      { src: "assets/banners/mob-chipset.svg", alt: "Qualcomm MediaTek Unisoc chipset engineering visual" },
      { src: "assets/mobile-banner-2.jpg", alt: "Smartphone processor &amp; NAND flash telemetry" },
      { src: "assets/pc-banner-3.jpg", alt: "USB chipset drivers and service utilities" }
    ];
  } else if (/Password|Lock|Bypass/i.test(catName)) {
    eyebrow = "LOCK RECOVERY &amp; ACCOUNT RESET";
    lead = "Official Find My Device / Samsung SmartThings / iCloud recovery, ADB lock diagnostics &amp; MDM portals.";
    slides = [
      { src: "assets/banners/mob-unlock.svg", alt: "Mobile password reset and account recovery showcase" },
      { src: "assets/tech-tips-banner-1.jpg", alt: "Device lock recovery and account security" },
      { src: "assets/mobile-banner-3.jpg", alt: "Smartphone software unlock and reset studio" }
    ];
  } else if (/ADB|Fastboot|Recovery|Firmware|ROM|Dongles|Schematics|Drivers|Diagnostics/i.test(catName)) {
    eyebrow = "SERVICE BENCH &amp; FIRMWARE LAB";
    lead = "Platform-Tools, TWRP, OrangeFox, scrcpy, stock ROM portals, board schematics &amp; hardware testing.";
    slides = [
      { src: "assets/banners/mob-chipset.svg", alt: "ADB Fastboot and board schematic tools" },
      { src: "assets/mobile-banner-2.jpg", alt: "Diagnostic motherboard and firmware telemetry" },
      { src: "assets/pc-banner-3.jpg", alt: "USB drivers and command-line utilities" }
    ];
  } else {
    lead = "Official flashers, USB drivers, rescue assistants &amp; firmware tools for " + catName + ".";
    slides = [
      { src: "assets/banners/mob-android-brands.svg", alt: catName + " mobile software showcase" },
      { src: "assets/android-app-banner-1.jpg", alt: "Android flagship hardware and service ecosystem" },
      { src: "assets/mobile-banner-1.jpg", alt: "Precision smartphone repair desk" }
    ];
  }

  const parts = catName.split(" ");
  const headStart = parts.slice(0, Math.max(1, parts.length - 1)).join(" ");
  const headEnd = parts.length > 1 ? parts[parts.length - 1] : "";
  return {
    eyebrow,
    titleHtml: headEnd ? (headStart + "<br><span>" + headEnd + "</span>") : ("<span>" + catName + "</span>"),
    lead,
    statsHtml: '<div class="dir-stat-cell"><strong><b>' + count + '</b></strong><span>Tools In Category</span></div><div class="dir-stat-cell"><strong>Direct</strong><span>Official Links</span></div>',
    slides
  };
}

let lastMobBannerKey = null;
function render() {
  const q = search.value.trim().toLowerCase(),
    c = category.value;
  const isCategoryPage = Boolean(c);
  const showResults = isCategoryPage || Boolean(q);

  const catCount = c ? all.filter(x => x.category === c).length : all.length;
  const bannerKey = c || "__overview__";
  if (heroSection) {
    heroSection.hidden = false;
    if (window.updateDirSlider && lastMobBannerKey !== bannerKey) {
      lastMobBannerKey = bannerKey;
      window.updateDirSlider(heroSection, getMobileBannerConfig(c, catCount));
    }
  }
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

    const actions = document.createElement("div");
    actions.className = "pc-card-actions";
    const dl = document.createElement("a");
    dl.href = "https://" + x.domain;
    dl.target = "_blank";
    dl.rel = "noopener noreferrer";
    dl.className = "pc-download";
    dl.textContent = "Download ↗";

    actions.append(dl);
    card.append(top, p, actions);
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
