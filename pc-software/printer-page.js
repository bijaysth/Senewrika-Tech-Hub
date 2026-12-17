(() => {
  const group = (window.PC_SOFTWARE_CATEGORIES || []).find(g => g.name === "Printer Software & Drivers");
  const grid = document.getElementById("printerGrid"),
    search = document.getElementById("printerSearch"),
    brandBar = document.getElementById("printerBrandBar"),
    empty = document.getElementById("printerEmpty"),
    count = document.getElementById("printerCount"),
    heroCount = document.getElementById("printerHeroCount");
  if (!group || !grid) return;

  if (heroCount) heroCount.textContent = group.items.length;

  const BRAND_META = [
    { match: /^(HP|123\.hp)/i, label: "HP", logo: "assets/printers/hp.svg" },
    { match: /^Canon/i, label: "Canon", logo: "assets/printers/canon.svg" },
    { match: /^Epson/i, label: "Epson", logo: "assets/printers/epson.svg" },
    { match: /^Brother/i, label: "Brother", logo: "assets/printers/brother.svg" },
    { match: /^Xerox/i, label: "Xerox", logo: "assets/printers/xerox.svg" },
    { match: /^Samsung/i, label: "Samsung", logo: "assets/printers/samsung.svg" },
    { match: /^Ricoh/i, label: "Ricoh", logo: "assets/printers/ricoh.svg" },
    { match: /^Kyocera/i, label: "Kyocera", logo: "assets/printers/kyocera.svg" },
    { match: /^Pantum/i, label: "Pantum", logo: "assets/printers/pantum.svg" },
    { match: /^Konica/i, label: "Konica Minolta", logo: "assets/printers/konica.svg" },
    { match: /^Lexmark/i, label: "Lexmark", logo: "assets/printers/lexmark.svg" },
    { match: /^Sharp/i, label: "Sharp", logo: "assets/printers/sharp.svg" },
    { match: /^Toshiba/i, label: "Toshiba", logo: "assets/printers/toshiba.svg" },
    { match: /^Fujifilm/i, label: "Fujifilm", logo: "assets/printers/fujifilm.svg" },
    { match: /^OKI/i, label: "OKI", logo: "assets/printers/oki.svg" },
    { match: /^Zebra/i, label: "Zebra", logo: "assets/printers/zebra.svg" },
    { match: /^Dymo/i, label: "Dymo", logo: "assets/printers/dymo.svg" },
    { match: /^TSC/i, label: "TSC", logo: "assets/printers/tsc.svg" },
    { match: /^Star/i, label: "Star Micronics", logo: "assets/printers/star.svg" },
    { match: /^Kodak/i, label: "Kodak", logo: "assets/printers/kodak.svg" },
    { match: /^Godex/i, label: "Godex", logo: "assets/printers/zebra.svg" }
  ];

  function detectMeta(name, domain) {
    for (const entry of BRAND_META) {
      if (entry.match.test(name)) return entry;
    }
    const host = new URL("https://" + domain).hostname;
    return {
      label: name.split(" ")[0],
      logo: "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=128"
    };
  }

  function buildRichCopy(name, brandLabel, summary) {
    const base = summary || ("Official software and driver package for " + name + ".");
    const isLabel = /Zebra|Dymo|TSC|Godex|Star/i.test(brandLabel);
    const isScan = /Scan|Capture|ControlCenter|Easy Document|ActKey|Quick Scan/i.test(name);
    const isDiag = /Doctor|Admin|Viewer|Updater|Config|Care|Management|Firmware|Jetadmin|TopAccess/i.test(name);

    const osSupport = isLabel ? "Win 11/10 · USB" : "Win 11/10 · Mac";
    const connect = isLabel ? "USB · LAN · ZPL" : (/Smart|Mobile|PRINT|Wireless|Wi-Fi|Connector|Panel/i.test(name) ? "Wi-Fi · USB · LAN" : "USB · Network IP");
    const roleType = isDiag ? "Admin & Firmware" : (isScan ? "Scan · PDF · OCR" : (isLabel ? "Barcode & Label" : "Print · Full Driver"));

    const detail = base.endsWith(".") ? base : (base + ".");
    const extra = isLabel
      ? " Includes signed thermal print spooler support, barcode template alignment, and DPI density controls."
      : (isScan
        ? " Supports high-DPI flatbed and ADF duplex scanning, automatic deskew, and multi-page searchable PDF output."
        : " Provides clean model detection, duplex tray controls, color/monochrome calibration, and official digital signatures.");

    return { text: detail + extra, osSupport, connect, roleType };
  }

  let activeBrand = "";

  function renderBrandBar() {
    if (!brandBar) return;
    brandBar.innerHTML = "";
    const counts = new Map();
    group.items.forEach(([name, domain]) => {
      const m = detectMeta(name, domain).label;
      counts.set(m, (counts.get(m) || 0) + 1);
    });

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = "printer-brand-btn" + (activeBrand === "" ? " active" : "");
    allBtn.textContent = "All Brands (" + group.items.length + ")";
    allBtn.addEventListener("click", () => {
      activeBrand = "";
      renderBrandBar();
      render();
    });
    brandBar.append(allBtn);

    const seen = new Set();
    for (const meta of BRAND_META) {
      if (seen.has(meta.label) || !counts.has(meta.label)) continue;
      seen.add(meta.label);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "printer-brand-btn" + (activeBrand === meta.label ? " active" : "");
      const ico = document.createElement("img");
      ico.src = meta.logo;
      ico.alt = "";
      const txt = document.createTextNode(meta.label + " (" + counts.get(meta.label) + ")");
      btn.append(ico, txt);
      btn.addEventListener("click", () => {
        activeBrand = activeBrand === meta.label ? "" : meta.label;
        renderBrandBar();
        render();
      });
      brandBar.append(btn);
    }
  }

  function render() {
    const q = search ? search.value.trim().toLowerCase() : "";
    const items = group.items.filter(x => {
      const meta = detectMeta(x[0], x[1]);
      const matchesBrand = !activeBrand || meta.label === activeBrand;
      const matchesQuery = !q || x.join(" ").toLowerCase().includes(q) || meta.label.toLowerCase().includes(q);
      return matchesBrand && matchesQuery;
    });

    grid.innerHTML = "";
    if (count) count.textContent = items.length + " resources" + (activeBrand ? " · " + activeBrand : "");
    if (empty) empty.hidden = items.length > 0;

    const frag = document.createDocumentFragment();
    items.forEach(item => {
      const [name, domain, , summary] = item;
      const meta = detectMeta(name, domain);
      const rich = buildRichCopy(name, meta.label, summary);

      const card = document.createElement("article");
      card.className = "pc-software-card printer-card";

      const top = document.createElement("div");
      top.className = "pc-card-top";
      const logo = document.createElement("span");
      logo.className = "pc-logo";
      const img = document.createElement("img");
      img.className = "pc-brand-logo";
      img.alt = name + " logo";
      img.loading = "lazy";
      img.src = meta.logo;
      img.onerror = () => {
        img.remove();
        logo.textContent = name.slice(0, 1).toUpperCase();
      };
      logo.append(img);

      const headMeta = document.createElement("div");
      headMeta.className = "printer-head-meta";
      const h = document.createElement("h3");
      h.textContent = name;
      const tag = document.createElement("span");
      tag.className = "printer-brand-tag";
      tag.textContent = meta.label + " Official Suite";
      headMeta.append(h, tag);
      top.append(logo, headMeta);

      const p = document.createElement("p");
      p.textContent = rich.text;

      const specs = document.createElement("div");
      specs.className = "printer-specs";
      [
        ["Systems", rich.osSupport],
        ["Connect", rich.connect],
        ["Function", rich.roleType]
      ].forEach(([lbl, val]) => {
        const box = document.createElement("div");
        box.className = "printer-spec-box";
        const b = document.createElement("b");
        b.textContent = lbl;
        const s = document.createElement("span");
        s.textContent = val;
        box.append(b, s);
        specs.append(box);
      });

      const actions = document.createElement("div");
      actions.className = "pc-card-actions";
      const dl = document.createElement("a");
      dl.href = "https://" + domain;
      dl.target = "_blank";
      dl.rel = "noopener noreferrer";
      dl.className = "pc-download";
      dl.textContent = "Download ↗";
      actions.append(dl);

      card.append(top, p, specs, actions);
      frag.append(card);
    });
    grid.append(frag);
  }

  if (search) search.addEventListener("input", render);
  renderBrandBar();
  render();
})();
