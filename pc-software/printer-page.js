(() => {
  const group = (window.PC_SOFTWARE_CATEGORIES || []).find(g => g.name === "Printer Software & Drivers");
  const grid = document.getElementById("printerGrid"),
    search = document.getElementById("printerSearch");
  const empty = document.getElementById("printerEmpty"),
    count = document.getElementById("printerCount"),
    heroCount = document.getElementById("printerHeroCount");
  if (!group || !grid) return;

  if (heroCount) heroCount.textContent = group.items.length;

  const BRAND_SVGS = [
    [/^(HP|123\.hp)/i, "assets/printers/hp.svg"],
    [/^Canon/i, "assets/printers/canon.svg"],
    [/^Epson/i, "assets/printers/epson.svg"],
    [/^Brother/i, "assets/printers/brother.svg"],
    [/^Xerox/i, "assets/printers/xerox.svg"],
    [/^Samsung/i, "assets/printers/samsung.svg"],
    [/^Pantum/i, "assets/printers/pantum.svg"],
    [/^Ricoh/i, "assets/printers/ricoh.svg"],
    [/^Kyocera/i, "assets/printers/kyocera.svg"],
    [/^Lexmark/i, "assets/printers/lexmark.svg"],
    [/^Konica/i, "assets/printers/konica.svg"],
    [/^Toshiba/i, "assets/printers/toshiba.svg"],
    [/^Sharp/i, "assets/printers/sharp.svg"],
    [/^Fujifilm/i, "assets/printers/fujifilm.svg"],
    [/^OKI/i, "assets/printers/oki.svg"],
    [/^Zebra/i, "assets/printers/zebra.svg"],
    [/^Dymo/i, "assets/printers/dymo.svg"],
    [/^TSC/i, "assets/printers/tsc.svg"],
    [/^Star/i, "assets/printers/star.svg"],
    [/^Kodak/i, "assets/printers/kodak.svg"],
    [/^Godex/i, "assets/printers/zebra.svg"]
  ];

  function resolveBrandLogo(name, domain) {
    for (const [rx, src] of BRAND_SVGS) {
      if (rx.test(name)) return src;
    }
    const host = new URL("https://" + domain).hostname;
    return "https://www.google.com/s2/favicons?domain=" + encodeURIComponent(host) + "&sz=128";
  }

  function render() {
    const q = search ? search.value.trim().toLowerCase() : "";
    const items = group.items.filter(x => x.join(" ").toLowerCase().includes(q));
    grid.innerHTML = "";
    if (count) count.textContent = items.length + " resources";
    if (empty) empty.hidden = items.length > 0;

    const frag = document.createDocumentFragment();
    items.forEach(item => {
      const [name, domain, , summary] = item;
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
      img.src = resolveBrandLogo(name, domain);
      img.onerror = () => {
        img.remove();
        logo.textContent = name.slice(0, 1).toUpperCase();
      };
      logo.append(img);

      const h = document.createElement("h3");
      h.textContent = name;
      top.append(logo, h);

      const p = document.createElement("p");
      p.textContent = summary || ("Official printer software, setup app, and driver support for " + name + ".");

      const actions = document.createElement("div");
      actions.className = "pc-card-actions";
      const dl = document.createElement("a");
      dl.href = "https://" + domain;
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

  if (search) search.addEventListener("input", render);
  render();
})();
