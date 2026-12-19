(() => {
  const APPS_STORAGE_KEY = "senewrika_user_installed_apps_v3";
  const reg = window.DeviceRegistry;

  const defaultPhones = window.SYNCED_PHONES || [];
  const catalog = window.PLAYSTORE_CATALOG || [];
  const defaultPkgs = window.DEFAULT_INSTALLED_PKGS || [];
  const gameEngine = window.VirtualGameEngine || null;

  const grid = document.getElementById("miniPhonesGrid");
  const viewport = document.getElementById("masterViewport");
  const masterIdStrip = document.getElementById("masterIdentityStrip");
  const masterStateLabel = document.getElementById("masterStateLabel");
  const centralSyncBadge = document.getElementById("centralSyncBadge");
  const urlForm = document.getElementById("urlLoaderForm");
  const urlInput = document.getElementById("targetUrlInput");
  const searchInput = document.getElementById("androidAppSearch");
  const countEl = document.getElementById("androidAppCount");
  const emptyEl = document.getElementById("androidAppEmpty");
  const clockEl = document.getElementById("masterClock");
  const btnSquare = document.getElementById("phoneBtnRecent");
  const btnCircle = document.getElementById("phoneBtnHome");
  const btnBack = document.getElementById("phoneBtnBack");
  const btnSampleYt = document.getElementById("quickSampleYt");
  const btnSampleTikTok = document.getElementById("quickSampleTikTok");
  const btnSampleTikTokLive = document.getElementById("quickSampleTikTokLive");
  const btnSampleFb = document.getElementById("quickSampleFb");
  const btnSampleGame = document.getElementById("quickSamplePlay");
  const btnManageApps = document.getElementById("quickManageApps");

  if (!grid || !viewport || !defaultPhones.length) return;

  function loadInstalledApps() {
    try {
      const raw = localStorage.getItem(APPS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Seed defaults below
    }
    const seeded = defaultPkgs
      .map(pkg => catalog.find(item => item.pkg === pkg))
      .filter(Boolean)
      .map(item => ({ ...item, installedAt: Date.now() }));
    saveInstalledApps(seeded);
    return seeded;
  }

  function saveInstalledApps(list) {
    try {
      localStorage.setItem(APPS_STORAGE_KEY, JSON.stringify(list));
    } catch (_) {
      // Ignore storage quota errors safely
    }
  }

  let deviceProfiles = reg ? reg.getProfiles() : { master: window.MASTER_DEVICE, phones: defaultPhones };
  let masterDevice = deviceProfiles.master;
  let syncedPhones = deviceProfiles.phones;
  let installedApps = loadInstalledApps();
  let downloadTimer = null;

  function refreshFromRegistry() {
    if (!reg) return;
    deviceProfiles = reg.getProfiles();
    masterDevice = deviceProfiles.master;
    syncedPhones = deviceProfiles.phones;
    renderMasterIdentityStrip();
    renderMiniPhones(false);
    if (masterState.mode === "setup") {
      showDeviceSetup(masterState.setupTargetId);
    } else if (masterState.mode === "devices") {
      showDevicesMatrix();
    }
  }

  const masterState = {
    mode: "home", // "home" | "youtube" | "tiktok" | "tiktok-live" | "facebook" | "store" | "downloading" | "game" | "manage" | "devices" | "setup" | "url"
    activity: "Unified Home OS",
    bg: "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)",
    ytVideoId: "",
    socialMeta: null,
    activeApp: null,
    downloadProgress: 0,
    gameScore: 0,
    urlData: null,
    inspectedPhoneId: null,
    setupTargetId: "master-00"
  };

  function getInspectedPhone() {
    if (!masterState.inspectedPhoneId) return null;
    return syncedPhones.find(p => p.id === masterState.inspectedPhoneId) || null;
  }

  function stopMediaAndGames() {
    if (downloadTimer) {
      clearInterval(downloadTimer);
      downloadTimer = null;
    }
    if (gameEngine && typeof gameEngine.unmount === "function") {
      gameEngine.unmount();
    }
  }

  function faviconUrls(domain) {
    try {
      const host = new URL("https://" + (domain || "play.google.com")).hostname;
      return [
        "https://www.google.com/s2/favicons?domain_url=" + encodeURIComponent("https://" + host) + "&sz=128",
        "https://icons.duckduckgo.com/ip3/" + host + ".ico"
      ];
    } catch (_) {
      return [];
    }
  }

  function makeCoreSvgIcon(key) {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("aria-hidden", "true");

    if (key === "youtube") {
      svg.innerHTML =
        '<rect x="4" y="10" width="40" height="28" rx="8" fill="#FF0000"/>' +
        '<polygon points="20,17 33,24 20,31" fill="#FFFFFF"/>';
    } else if (key === "tiktok") {
      svg.innerHTML =
        '<rect x="4" y="4" width="40" height="40" rx="11" fill="#0F172A"/>' +
        '<path d="M27 11v17.2a5.8 5.8 0 1 1-4.6-5.7V18a10 10 0 1 0 8.6 9.9V18.8c1.9 1.4 4.2 2.2 6.6 2.2v-4.2c-3-.1-5.8-2.3-6.6-5.8H27z" fill="#25F4EE" transform="translate(-1,-1)"/>' +
        '<path d="M27 11v17.2a5.8 5.8 0 1 1-4.6-5.7V18a10 10 0 1 0 8.6 9.9V18.8c1.9 1.4 4.2 2.2 6.6 2.2v-4.2c-3-.1-5.8-2.3-6.6-5.8H27z" fill="#FE2C55" transform="translate(1,1)"/>' +
        '<path d="M27 11v17.2a5.8 5.8 0 1 1-4.6-5.7V18a10 10 0 1 0 8.6 9.9V18.8c1.9 1.4 4.2 2.2 6.6 2.2v-4.2c-3-.1-5.8-2.3-6.6-5.8H27z" fill="#FFFFFF"/>';
    } else if (key === "playstore") {
      svg.innerHTML =
        '<polygon points="10,7 29,24 10,41" fill="#00C3FF"/>' +
        '<polygon points="10,7 33,20 25,24" fill="#00F076"/>' +
        '<polygon points="25,24 33,20 40,24 33,28" fill="#FFD500"/>' +
        '<polygon points="10,41 25,24 33,28" fill="#FF3A44"/>';
    } else {
      // Gmail M ribbon
      svg.innerHTML =
        '<rect x="5" y="10" width="38" height="28" rx="4" fill="#FFFFFF"/>' +
        '<path d="M8 14v20h6V22l10 7.5L34 22v12h6V14l-16 12L8 14z" fill="#EA4335"/>' +
        '<path d="M5 14v20h5V18z" fill="#4285F4"/>' +
        '<path d="M38 18v16h5V14z" fill="#34A853"/>' +
        '<path d="M34 14l9 0-5 4z" fill="#FBBC05"/>';
    }
    return svg;
  }

  function makeAppIcon(domain, label) {
    const img = document.createElement("img");
    img.alt = (label || "App") + " icon";
    img.loading = "lazy";
    const srcs = faviconUrls(domain);
    let idx = 0;
    img.onerror = () => {
      idx++;
      if (idx < srcs.length) {
        img.src = srcs[idx];
      } else {
        const p = img.parentElement;
        img.remove();
        if (p) p.textContent = (label || "A").charAt(0).toUpperCase();
      }
    };
    if (srcs.length) img.src = srcs[idx];
    return img;
  }

  function formatTime() {
    const d = new Date();
    return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
  }

  function updateClocks() {
    const nowStr = formatTime();
    if (clockEl) clockEl.textContent = nowStr;
    const heroClock = viewport.querySelector(".phone-clock-time");
    if (heroClock) heroClock.textContent = nowStr;
    grid.querySelectorAll(".mini-clock-val").forEach(el => {
      el.textContent = nowStr;
    });
  }

  function renderMasterIdentityStrip() {
    if (!masterIdStrip) return;
    masterIdStrip.innerHTML = "";
    const inspected = getInspectedPhone();
    const dev = inspected || masterDevice;
    const tag = inspected ? dev.deviceNumber + " (Saved)" : "Master Mobile";

    const row1 = document.createElement("div");
    row1.className = "master-id-row";
    row1.textContent = tag + " · IMEI: " + dev.imei;

    const row2 = document.createElement("div");
    row2.className = "master-id-sub";
    row2.textContent = "IP: " + dev.ip + " · " + dev.gmail;

    masterIdStrip.append(row1, row2);
  }

  function broadcastTo50Phones(pulse) {
    renderMasterIdentityStrip();
    if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
    if (centralSyncBadge) {
      centralSyncBadge.textContent = "● Synced (1 Master + 50 Phones): " + masterState.activity;
    }
    renderMiniPhones(pulse);
  }

  function mirrorGameFrameTo50Phones(masterCanvas) {
    if (!masterCanvas || masterState.mode !== "game") return;
    const miniCanvases = grid.querySelectorAll(".mini-mirror-canvas");
    for (let i = 0; i < miniCanvases.length; i++) {
      const c = miniCanvases[i];
      const ctx = c.getContext("2d");
      if (ctx) {
        ctx.drawImage(masterCanvas, 0, 0, c.width, c.height);
      }
    }
  }

  function extractYoutubeId(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      const host = u.hostname.replace(/^www\.|^m\./i, "").toLowerCase();
      if (host === "youtu.be") {
        const id = u.pathname.split("/").filter(Boolean)[0];
        return id && /^[a-zA-Z0-9_-]{6,20}$/.test(id) ? id : "";
      }
      if (host === "youtube.com" || host === "youtube-nocookie.com") {
        const v = u.searchParams.get("v");
        if (v && /^[a-zA-Z0-9_-]{6,20}$/.test(v)) return v;
        const parts = u.pathname.split("/").filter(Boolean);
        if (parts.length >= 2 && ["shorts", "embed", "live", "v"].includes(parts[0])) {
          return /^[a-zA-Z0-9_-]{6,20}$/.test(parts[1]) ? parts[1] : "";
        }
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  function parseTikTokUrl(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      const host = u.hostname.toLowerCase();
      if (!/tiktok\.com$/i.test(host)) return null;
      const parts = u.pathname.split("/").filter(Boolean);
      const handle = parts.find(p => p.startsWith("@")) || "@tiktok";
      const isLive = parts.some(p => p.toLowerCase() === "live") || u.searchParams.has("room_id");
      const vIdx = parts.findIndex(p => p.toLowerCase() === "video" || p.toLowerCase() === "photo");
      const videoId = vIdx >= 0 && parts[vIdx + 1] ? parts[vIdx + 1].replace(/\D/g, "") : "";
      return { href: u.href, handle, isLive, videoId };
    } catch (_) {
      return null;
    }
  }

  function parseFacebookUrl(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      const host = u.hostname.toLowerCase();
      if (!/(facebook\.com|fb\.watch|fb\.com)$/i.test(host)) return null;
      const pathLower = u.pathname.toLowerCase();
      const isVideo =
        host === "fb.watch" ||
        pathLower.includes("/videos") ||
        pathLower.includes("/watch") ||
        pathLower.includes("/reel");
      const slug = u.pathname.split("/").filter(Boolean)[0] || "Facebook";
      return { href: u.href, isVideo, label: slug };
    } catch (_) {
      return null;
    }
  }

  function extractPlayStorePkg(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      if (/play\.google\.com$/i.test(u.hostname)) {
        const id = u.searchParams.get("id");
        if (id) return id.trim();
      }
    } catch (_) {
      return "";
    }
    return "";
  }

  function isDirectDownloadUrl(raw) {
    try {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      return /\.(apk|zip|rar|7z|pdf|mp4|mp3|exe|msi|dmg|iso|json|txt)(\?.*)?$/i.test(u.pathname) ||
        /\/(download|releases)\b/i.test(u.pathname);
    } catch (_) {
      return false;
    }
  }

  function makeWaterPuzzleSvg() {
    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 48 48");
    svg.setAttribute("aria-hidden", "true");
    svg.innerHTML =
      '<rect x="2" y="2" width="44" height="44" rx="11" fill="#0f172a"/>' +
      '<rect x="10" y="10" width="8" height="28" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<rect x="11.5" y="24" width="5" height="12" rx="2" fill="#ef4444"/>' +
      '<rect x="11.5" y="16" width="5" height="8" rx="1" fill="#38bdf8"/>' +
      '<rect x="20" y="8" width="8" height="30" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<rect x="21.5" y="22" width="5" height="14" rx="2" fill="#a855f7"/>' +
      '<rect x="21.5" y="14" width="5" height="8" rx="1" fill="#facc15"/>' +
      '<rect x="30" y="12" width="8" height="26" rx="4" fill="#1e293b" stroke="#94a3b8" stroke-width="1.5"/>' +
      '<rect x="31.5" y="20" width="5" height="16" rx="2" fill="#22c55e"/>';
    return svg;
  }

  function makeInstalledAppIcon(app) {
    if (app && app.gameEngine === "watersort") {
      return makeWaterPuzzleSvg();
    }
    return makeAppIcon(app ? app.domain : "play.google.com", app ? app.name : "App");
  }

  function inferGameEngineFromPkg(pkg, title) {
    const t = (pkg + " " + title).toLowerCase();
    if (/water|sort|bottle|color/.test(t)) return "watersort";
    if (/race|asphalt|car|moto|drive|speed/.test(t)) return "racer";
    if (/run|subway|temple|dash|surf|jetpack/.test(t)) return "runner";
    if (/candy|match|crush|puzzle|jewel|bubble|ludo/.test(t)) return "match";
    if (/craft|mine|block|roblox|brick/.test(t)) return "blocks";
    return "shooter";
  }

  function formatPackageTitle(rawSlug) {
    return rawSlug
      .replace(/watersortpuzzle/gi, "Water Sort Puzzle")
      .replace(/waterpuzzle/gi, "Water Puzzle")
      .replace(/([a-z])([A-Z])/g, "$1 $2")
      .replace(/[_-]+/g, " ")
      .replace(/\b\w/g, ch => ch.toUpperCase());
  }

  function resolvePlayStoreEntry(pkg) {
    const installedMatch = installedApps.find(a => a.pkg === pkg);
    if (installedMatch) return installedMatch;
    const catMatch = catalog.find(a => a.pkg === pkg);
    if (catMatch) return { ...catMatch };

    const parts = pkg.split(".");
    const rawName = parts[parts.length - 1] || pkg;
    const prettyName = formatPackageTitle(rawName);
    const engine = inferGameEngineFromPkg(pkg, prettyName);

    return {
      pkg,
      name: prettyName,
      publisher: parts.slice(0, 2).join("."),
      category: engine === "watersort" ? "Puzzle" : "Play Store Game",
      kind: "game",
      gameEngine: engine,
      ageRating: "3+",
      size: "64 MB",
      rating: "4.7 ★",
      domain: "play.google.com",
      playUrl: "https://play.google.com/store/apps/details?id=" + encodeURIComponent(pkg),
      bg: "linear-gradient(155deg,#121316,#1b1c20)",
      summary: "Play directly inside the mobile display once downloaded."
    };
  }

  function isAppInstalled(pkg) {
    return installedApps.some(a => a.pkg === pkg);
  }

  function uninstallApp(pkg) {
    installedApps = installedApps.filter(a => a.pkg !== pkg);
    saveInstalledApps(installedApps);
    if (masterState.mode === "manage") {
      showManageApps();
    } else if (masterState.mode === "store" && masterState.activeApp && masterState.activeApp.pkg === pkg) {
      openStorePreview(masterState.activeApp);
    } else {
      showHomeScreen();
    }
  }

  function triggerBrowserDownload(url, filename) {
    try {
      const a = document.createElement("a");
      a.href = url;
      if (filename) a.download = filename;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (_) {
      // Safe fallback
    }
  }

  function buildPlayBottomNav(activeKey) {
    const nav = document.createElement("div");
    nav.className = "gplay-bottom-nav";
    const items = [
      { key: "games", label: "Games", ico: "🎮" },
      { key: "apps", label: "Apps", ico: "⊞" },
      { key: "search", label: "Search", ico: "🔍" },
      { key: "you", label: "You", ico: "👤" }
    ];
    items.forEach(it => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "gplay-bnav-btn" + (it.key === activeKey ? " active" : "");
      b.innerHTML = "<i>" + it.ico + "</i><span>" + it.label + "</span>";
      b.addEventListener("click", () => showManageApps(it.key));
      nav.append(b);
    });
    return nav;
  }

  function startDownloadApp(app, triggerExternalFile) {
    stopMediaAndGames();
    masterState.mode = "downloading";
    masterState.activeApp = app;
    masterState.downloadProgress = 0;
    masterState.activity = "Installing " + app.name + " (0%)";
    masterState.bg = "#121316";

    viewport.className = "master-viewport gplay-viewport";
    viewport.style.background = "#121316";
    viewport.innerHTML = "";

    const shell = document.createElement("div");
    shell.className = "gplay-shell";

    const topBar = document.createElement("div");
    topBar.className = "gplay-topbar";
    const backIcon = document.createElement("button");
    backIcon.type = "button";
    backIcon.className = "gplay-icon-btn";
    backIcon.textContent = "←";
    backIcon.addEventListener("click", () => openStorePreview(app));
    const storeTitle = document.createElement("span");
    storeTitle.className = "gplay-topbar-title";
    storeTitle.textContent = "Google Play";
    const moreIcon = document.createElement("span");
    moreIcon.className = "gplay-more-dots";
    moreIcon.textContent = "⋮";
    topBar.append(backIcon, storeTitle, moreIcon);

    const body = document.createElement("div");
    body.className = "gplay-body";

    const devLine = document.createElement("div");
    devLine.className = "gplay-dev";
    devLine.textContent = app.publisher || "Android Studio";

    const titleLine = document.createElement("h2");
    titleLine.className = "gplay-app-title";
    titleLine.textContent = app.name;

    const metaRow = document.createElement("div");
    metaRow.className = "gplay-meta-row";
    const ico = document.createElement("span");
    ico.className = "gplay-app-icon";
    ico.append(makeInstalledAppIcon(app));
    const ratingCol = document.createElement("div");
    ratingCol.className = "gplay-rating-col";
    const progText = document.createElement("strong");
    progText.textContent = "Downloading… 0%";
    const subTxt = document.createElement("small");
    subTxt.textContent = (app.size || "64 MB") + " · Installing to phone";
    ratingCol.append(progText, subTxt);
    metaRow.append(ico, ratingCol);

    const track = document.createElement("div");
    track.className = "download-progress-track gplay-dl-track";
    const fill = document.createElement("div");
    fill.className = "download-progress-fill";
    track.append(fill);

    const cancelBtn = document.createElement("button");
    cancelBtn.type = "button";
    cancelBtn.className = "gplay-btn-outline gplay-btn-full";
    cancelBtn.textContent = "Cancel";
    cancelBtn.addEventListener("click", () => {
      stopMediaAndGames();
      openStorePreview(app);
    });

    body.append(devLine, titleLine, metaRow, track, cancelBtn);
    shell.append(topBar, body, buildPlayBottomNav("games"));
    viewport.append(shell);
    broadcastTo50Phones(true);

    let pct = 0;
    downloadTimer = setInterval(() => {
      pct = Math.min(100, pct + 20);
      masterState.downloadProgress = pct;
      masterState.activity = "Installing " + app.name + " (" + pct + "%)";
      fill.style.width = pct + "%";
      progText.textContent = pct < 100 ? "Downloading… " + pct + "%" : "Installing… 100%";

      grid.querySelectorAll(".mini-dl-pct").forEach(el => {
        el.textContent = pct + "%";
      });
      if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
      if (centralSyncBadge) {
        centralSyncBadge.textContent = "● Synced (1 Master + 50 Phones): " + masterState.activity;
      }

      if (pct >= 100) {
        clearInterval(downloadTimer);
        downloadTimer = null;
        if (!isAppInstalled(app.pkg)) {
          installedApps.unshift({ ...app, installedAt: Date.now() });
          saveInstalledApps(installedApps);
        }
        if (triggerExternalFile && app.downloadHref) {
          triggerBrowserDownload(app.downloadHref, app.name);
        }
        setTimeout(() => {
          openStorePreview(app);
        }, 320);
      }
    }, 210);
  }

  function playVirtualGame(app) {
    stopMediaAndGames();
    masterState.mode = "game";
    masterState.activeApp = app;
    masterState.gameScore = 0;
    masterState.activity = "Playing " + app.name;
    masterState.bg = app.bg || "linear-gradient(155deg,#081c36,#1e293b)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const container = document.createElement("div");
    container.className = "master-game-host";
    viewport.append(container);

    const backRow = document.createElement("div");
    backRow.className = "master-game-footer";
    const exitBtn = document.createElement("button");
    exitBtn.type = "button";
    exitBtn.className = "master-app-home-btn";
    exitBtn.textContent = "← Exit Game to Home";
    exitBtn.addEventListener("click", showHomeScreen);
    backRow.append(exitBtn);
    viewport.append(backRow);

    // Build all 50 mirrored mini canvases FIRST so frame mirroring works on frame #1
    broadcastTo50Phones(true);

    if (gameEngine && typeof gameEngine.mount === "function") {
      gameEngine.mount(
        container,
        app,
        state => {
          masterState.gameScore = state.score;
          masterState.activity = app.name + " · " + state.score + " pts";
          if (masterStateLabel) masterStateLabel.textContent = masterState.activity;
          if (centralSyncBadge) {
            centralSyncBadge.textContent = "● Synced (1 Master + 50 Phones): " + masterState.activity;
          }
          grid.querySelectorAll(".mini-live-stat").forEach(el => {
            el.textContent = "🎮 " + state.score + " PTS";
          });
        },
        masterCanvas => mirrorGameFrameTo50Phones(masterCanvas)
      );
    }
  }

  function openInstalledItem(app) {
    if (!app) return;
    if (app.actionType === "youtube" || app.pkg === "com.google.android.youtube") {
      playYoutubeVideo("jfKfPfyJRdk");
      return;
    }
    if (app.kind === "game") {
      playVirtualGame(app);
      return;
    }
    if (app.kind === "file" && app.downloadHref) {
      openStorePreview(app);
      return;
    }
    openStorePreview(app);
  }

  function openStorePreview(app) {
    stopMediaAndGames();
    masterState.mode = "store";
    masterState.activeApp = app;
    masterState.activity = "Google Play · " + app.name;
    masterState.bg = "#121316";
    if (urlInput && (app.playUrl || app.downloadHref)) {
      urlInput.value = app.playUrl || app.downloadHref;
    }

    const installed = isAppInstalled(app.pkg);

    viewport.className = "master-viewport gplay-viewport";
    viewport.style.background = "#121316";
    viewport.innerHTML = "";

    const shell = document.createElement("div");
    shell.className = "gplay-shell";

    const topBar = document.createElement("div");
    topBar.className = "gplay-topbar";
    const backIcon = document.createElement("button");
    backIcon.type = "button";
    backIcon.className = "gplay-icon-btn";
    backIcon.textContent = "←";
    backIcon.title = "Back to Play Store";
    backIcon.addEventListener("click", () => showManageApps("games"));
    const storeTitle = document.createElement("span");
    storeTitle.className = "gplay-topbar-title";
    storeTitle.textContent = "Google Play";
    const moreIcon = document.createElement("span");
    moreIcon.className = "gplay-more-dots";
    moreIcon.textContent = "⋮";
    topBar.append(backIcon, storeTitle, moreIcon);

    const body = document.createElement("div");
    body.className = "gplay-body";

    const devLine = document.createElement("div");
    devLine.className = "gplay-dev";
    devLine.textContent = app.publisher || "Android App Studio";

    const titleLine = document.createElement("h2");
    titleLine.className = "gplay-app-title";
    titleLine.textContent = app.name;

    const metaRow = document.createElement("div");
    metaRow.className = "gplay-meta-row";
    const ico = document.createElement("span");
    ico.className = "gplay-app-icon";
    ico.append(makeInstalledAppIcon(app));
    const ratingCol = document.createElement("div");
    ratingCol.className = "gplay-rating-col";
    const agePill = document.createElement("span");
    agePill.className = "gplay-age-pill";
    agePill.textContent = app.ageRating || "3+";
    const subTxt = document.createElement("small");
    subTxt.textContent = "Rated for " + (app.ageRating || "3+") + " · " + (app.size || "64 MB");
    ratingCol.append(agePill, subTxt);
    metaRow.append(ico, ratingCol);

    const btnRow = document.createElement("div");
    btnRow.className = "gplay-btn-row";

    if (!installed) {
      const installBtn = document.createElement("button");
      installBtn.type = "button";
      installBtn.className = "gplay-btn-primary gplay-btn-full";
      installBtn.textContent = "Install";
      installBtn.addEventListener("click", () => startDownloadApp(app, Boolean(app.downloadHref)));
      btnRow.append(installBtn);
    } else {
      const playBtn = document.createElement("button");
      playBtn.type = "button";
      playBtn.className = "gplay-btn-primary";
      playBtn.textContent = app.kind === "game" ? "Play" : "Open";
      playBtn.addEventListener("click", () => {
        if (app.kind === "game") {
          playVirtualGame(app);
        } else if (app.actionType === "youtube" || app.pkg === "com.google.android.youtube") {
          openYouTubeApp();
        } else if (app.downloadHref) {
          triggerBrowserDownload(app.downloadHref, app.name);
        } else {
          showHomeScreen();
        }
      });

      const uninstBtn = document.createElement("button");
      uninstBtn.type = "button";
      uninstBtn.className = "gplay-btn-outline";
      uninstBtn.textContent = "Uninstall";
      uninstBtn.addEventListener("click", () => uninstallApp(app.pkg));

      btnRow.append(playBtn, uninstBtn);
    }

    const noteMuted = document.createElement("div");
    noteMuted.className = "gplay-muted-line";
    noteMuted.textContent = installed
      ? "Installed on Mobile Home Display · Ready to play"
      : "Downloads directly into mobile display · " + (app.rating || "4.7 ★");

    const infoCard = document.createElement("div");
    infoCard.className = "gplay-dark-card";
    const infoTitle = document.createElement("strong");
    infoTitle.textContent = installed ? "Installed on Display ✓" : "About this " + (app.kind || "app");
    const infoDesc = document.createElement("p");
    infoDesc.textContent =
      installed
        ? app.name + " is now saved on your mobile Home Screen. Tap Play here or tap its icon on the Home Screen."
        : (app.summary || "Install inside your virtual phone to play directly inside the display.");
    infoCard.append(infoTitle, infoDesc);

    body.append(devLine, titleLine, metaRow, btnRow, noteMuted, infoCard);
    shell.append(topBar, body, buildPlayBottomNav("games"));
    viewport.append(shell);
    broadcastTo50Phones(true);
  }

  function playYoutubeVideo(videoId) {
    stopMediaAndGames();
    masterState.mode = "youtube";
    masterState.ytVideoId = videoId;
    masterState.activity = "YouTube Video: " + videoId;
    masterState.bg = "linear-gradient(155deg,#7f1d1d,#111827)";

    viewport.className = "master-viewport youtube-mode";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const ytBar = document.createElement("div");
    ytBar.className = "master-yt-bar";
    ytBar.textContent = "▶ YouTube Viewer Playback (51 Phones Synced)";

    const frameWrap = document.createElement("div");
    frameWrap.className = "master-yt-frame-wrap";
    const iframe = document.createElement("iframe");
    iframe.className = "master-yt-iframe";
    iframe.src = "https://www.youtube.com/embed/" + encodeURIComponent(videoId) + "?autoplay=1&rel=0";
    iframe.title = "YouTube video player";
    iframe.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share";
    iframe.allowFullscreen = true;
    frameWrap.append(iframe);

    const ytInfo = document.createElement("div");
    ytInfo.className = "master-yt-info";
    ytInfo.textContent = "Playing YouTube ID: " + videoId + " across Master Mobile & 50 connected phones.";

    const ytActions = document.createElement("div");
    ytActions.className = "master-app-actions";
    const openExt = document.createElement("a");
    openExt.className = "master-app-home-btn master-link-anchor";
    openExt.href = "https://www.youtube.com/watch?v=" + encodeURIComponent(videoId);
    openExt.target = "_blank";
    openExt.rel = "noopener noreferrer";
    openExt.textContent = "Open on YouTube ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Stop & Master Home";
    homeBtn.addEventListener("click", showHomeScreen);

    ytActions.append(openExt, homeBtn);
    viewport.append(ytBar, frameWrap, ytInfo, ytActions);
    broadcastTo50Phones(true);
  }

  function openTikTokView(meta) {
    stopMediaAndGames();
    masterState.socialMeta = meta;
    masterState.mode = meta.isLive ? "tiktok-live" : "tiktok";
    masterState.activity = meta.isLive ? "TikTok LIVE: " + meta.handle : "TikTok: " + meta.handle;
    masterState.bg = meta.isLive
      ? "linear-gradient(155deg,#881337,#0f172a)"
      : "linear-gradient(155deg,#0f172a,#1e1b4b)";

    viewport.className = "master-viewport youtube-mode";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const bar = document.createElement("div");
    bar.className = meta.isLive ? "master-live-bar" : "master-tiktok-bar";
    bar.textContent = meta.isLive
      ? "🔴 TIKTOK LIVE · " + meta.handle + " (51 Phones)"
      : "🎵 TikTok Player · " + meta.handle + " (51 Phones)";
    viewport.append(bar);

    if (!meta.isLive && meta.videoId) {
      const frameWrap = document.createElement("div");
      frameWrap.className = "master-tiktok-frame-wrap";
      const iframe = document.createElement("iframe");
      iframe.className = "master-yt-iframe";
      iframe.src = "https://www.tiktok.com/player/v1/" + encodeURIComponent(meta.videoId) + "?autoplay=1";
      iframe.title = "TikTok video player";
      iframe.allow = "autoplay; fullscreen";
      frameWrap.append(iframe);
      viewport.append(frameWrap);
    } else {
      const liveCard = document.createElement("div");
      liveCard.className = "social-live-stage";
      const badge = document.createElement("span");
      badge.className = meta.isLive ? "live-pulse-badge" : "tiktok-tag-badge";
      badge.textContent = meta.isLive ? "● LIVE STREAM ACTIVE" : "🎵 TIKTOK CHANNEL";
      const handleEl = document.createElement("h3");
      handleEl.textContent = meta.handle;
      const msg = document.createElement("p");
      msg.textContent = meta.isLive
        ? "TikTok Live session synchronized across Master + 50 phones. Tap below to open the real live broadcast directly."
        : "TikTok link synchronized across Master + 50 phones. Tap below to open TikTok directly.";
      liveCard.append(badge, handleEl, msg);
      viewport.append(liveCard);
    }

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const openBtn = document.createElement("a");
    openBtn.className = "master-app-btn";
    openBtn.href = meta.href;
    openBtn.target = "_blank";
    openBtn.rel = "noopener noreferrer";
    openBtn.textContent = meta.isLive ? "Watch Real TikTok Live ↗" : "Open Real TikTok ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(openBtn, homeBtn);
    viewport.append(actions);
    broadcastTo50Phones(true);
  }

  function openFacebookView(meta) {
    stopMediaAndGames();
    masterState.socialMeta = meta;
    masterState.mode = "facebook";
    masterState.activity = "Facebook: " + meta.label;
    masterState.bg = "linear-gradient(155deg,#1d4ed8,#0f172a)";

    viewport.className = "master-viewport youtube-mode";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const bar = document.createElement("div");
    bar.className = "master-fb-bar";
    bar.textContent = "📘 Facebook Synced · " + meta.label + " (51 Phones)";
    viewport.append(bar);

    if (meta.isVideo) {
      const frameWrap = document.createElement("div");
      frameWrap.className = "master-yt-frame-wrap";
      const iframe = document.createElement("iframe");
      iframe.className = "master-yt-iframe";
      iframe.src =
        "https://www.facebook.com/plugins/video.php?href=" +
        encodeURIComponent(meta.href) +
        "&show_text=false&autoplay=true";
      iframe.title = "Facebook video player";
      iframe.allow = "autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share";
      iframe.allowFullscreen = true;
      frameWrap.append(iframe);
      viewport.append(frameWrap);
    } else {
      const fbCard = document.createElement("div");
      fbCard.className = "social-live-stage";
      const badge = document.createElement("span");
      badge.className = "fb-tag-badge";
      badge.textContent = "FACEBOOK SYNC ACTIVE";
      const h3 = document.createElement("h3");
      h3.textContent = meta.label;
      const msg = document.createElement("p");
      msg.textContent = "Facebook URL synchronized across Master Mobile and all 50 connected phones. Tap below to open directly in Facebook.";
      fbCard.append(badge, h3, msg);
      viewport.append(fbCard);
    }

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const openBtn = document.createElement("a");
    openBtn.className = "master-app-btn";
    openBtn.href = meta.href;
    openBtn.target = "_blank";
    openBtn.rel = "noopener noreferrer";
    openBtn.textContent = "Open Real Facebook ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(openBtn, homeBtn);
    viewport.append(actions);
    broadcastTo50Phones(true);
  }

  function openYouTubeApp() {
    stopMediaAndGames();
    masterState.mode = "youtube-home";
    masterState.ytVideoId = "";
    masterState.activity = "YouTube App";
    masterState.bg = "linear-gradient(160deg,#7f1d1d 0%,#111827 100%)";

    viewport.className = "master-viewport youtube-mode";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const bar = document.createElement("div");
    bar.className = "master-yt-bar";
    bar.textContent = "▶ YouTube";

    const card = document.createElement("div");
    card.className = "smartphone-app-panel";

    const logoRow = document.createElement("div");
    logoRow.className = "smartphone-app-hero";
    const ico = document.createElement("span");
    ico.className = "smartphone-app-badge";
    ico.append(makeCoreSvgIcon("youtube"));
    const title = document.createElement("div");
    title.innerHTML = "<strong>YouTube</strong><small>Paste a video link to play or open YouTube</small>";
    logoRow.append(ico, title);

    const form = document.createElement("form");
    form.className = "smartphone-inline-form";
    const inp = document.createElement("input");
    inp.type = "text";
    inp.placeholder = "Paste YouTube video / Shorts link…";
    const goBtn = document.createElement("button");
    goBtn.type = "submit";
    goBtn.textContent = "▶ Play";
    form.append(inp, goBtn);
    form.addEventListener("submit", e => {
      e.preventDefault();
      const yt = extractYoutubeId(inp.value);
      if (yt) {
        playYoutubeVideo(yt);
      } else {
        loadTargetUrl(inp.value || "https://www.youtube.com/watch?v=jfKfPfyJRdk");
      }
    });

    const actions = document.createElement("div");
    actions.className = "master-app-actions";

    const demoBtn = document.createElement("button");
    demoBtn.type = "button";
    demoBtn.className = "master-app-btn";
    demoBtn.textContent = "▶ Watch Live Demo Video Now";
    demoBtn.addEventListener("click", () => playYoutubeVideo("jfKfPfyJRdk"));

    const realYt = document.createElement("a");
    realYt.className = "master-app-home-btn master-link-anchor";
    realYt.href = "https://www.youtube.com/";
    realYt.target = "_blank";
    realYt.rel = "noopener noreferrer";
    realYt.textContent = "Open Real YouTube (youtube.com) ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Mobile Home Screen";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(demoBtn, realYt, homeBtn);
    card.append(logoRow, form, actions);
    viewport.append(bar, card);
    broadcastTo50Phones(true);
  }

  function openTikTokApp() {
    stopMediaAndGames();
    masterState.mode = "tiktok-home";
    masterState.socialMeta = { handle: "@tiktok", isLive: false };
    masterState.activity = "TikTok App";
    masterState.bg = "linear-gradient(160deg,#0f172a 0%,#3b0764 100%)";

    viewport.className = "master-viewport youtube-mode";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const bar = document.createElement("div");
    bar.className = "master-tiktok-bar";
    bar.textContent = "🎵 TikTok & TikTok Live";

    const card = document.createElement("div");
    card.className = "smartphone-app-panel";

    const logoRow = document.createElement("div");
    logoRow.className = "smartphone-app-hero";
    const ico = document.createElement("span");
    ico.className = "smartphone-app-badge";
    ico.append(makeCoreSvgIcon("tiktok"));
    const title = document.createElement("div");
    title.innerHTML = "<strong>TikTok</strong><small>Open TikTok videos or TikTok Live streams</small>";
    logoRow.append(ico, title);

    const form = document.createElement("form");
    form.className = "smartphone-inline-form";
    const inp = document.createElement("input");
    inp.type = "text";
    inp.placeholder = "Paste TikTok video or @user/live link…";
    const goBtn = document.createElement("button");
    goBtn.type = "submit";
    goBtn.textContent = "Open";
    form.append(inp, goBtn);
    form.addEventListener("submit", e => {
      e.preventDefault();
      const tt = parseTikTokUrl(inp.value);
      if (tt) openTikTokView(tt);
      else openTikTokView({ href: "https://www.tiktok.com/", handle: "@tiktok", isLive: false, videoId: "" });
    });

    const actions = document.createElement("div");
    actions.className = "master-app-actions";

    const realTt = document.createElement("a");
    realTt.className = "master-app-btn";
    realTt.href = "https://www.tiktok.com/";
    realTt.target = "_blank";
    realTt.rel = "noopener noreferrer";
    realTt.textContent = "Open Real TikTok (tiktok.com) ↗";

    const liveBtn = document.createElement("a");
    liveBtn.className = "master-app-delete-btn master-link-anchor";
    liveBtn.href = "https://www.tiktok.com/live";
    liveBtn.target = "_blank";
    liveBtn.rel = "noopener noreferrer";
    liveBtn.textContent = "🔴 Open Real TikTok Live ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Mobile Home Screen";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(realTt, liveBtn, homeBtn);
    card.append(logoRow, form, actions);
    viewport.append(bar, card);
    broadcastTo50Phones(true);
  }

  function openGmailApp() {
    stopMediaAndGames();
    masterState.mode = "gmail";
    const activeDev = getInspectedPhone() || masterDevice;
    masterState.activity = "Gmail · " + activeDev.gmail;
    masterState.bg = "linear-gradient(160deg,#991b1b 0%,#1e3a8a 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const bar = document.createElement("div");
    bar.className = "master-yt-bar";
    bar.textContent = "✉ Gmail · Active Device Account";

    const pickerRow = document.createElement("div");
    pickerRow.className = "master-edit-form";
    const sel = document.createElement("select");
    sel.ariaLabel = "Choose device Gmail account";
    const optM = document.createElement("option");
    optM.value = masterDevice.id;
    optM.textContent = "★ Master Mobile — " + masterDevice.gmail;
    sel.append(optM);
    syncedPhones.forEach(p => {
      const o = document.createElement("option");
      o.value = p.id;
      o.textContent = p.deviceNumber + " — " + p.gmail;
      sel.append(o);
    });
    sel.value = activeDev.id;
    sel.addEventListener("change", () => {
      masterState.inspectedPhoneId = sel.value === masterDevice.id ? null : sel.value;
      openGmailApp();
    });
    pickerRow.append(sel);

    const acctCard = document.createElement("div");
    acctCard.className = "smartphone-gmail-box";
    const acctTitle = document.createElement("strong");
    acctTitle.textContent = activeDev.deviceNumber || activeDev.label;
    const acctEmail = document.createElement("span");
    acctEmail.textContent = activeDev.gmail;
    const acctNote = document.createElement("small");
    acctNote.textContent = "Permanently signed-in account for this mobile.";
    acctCard.append(acctTitle, acctEmail, acctNote);

    const inbox = document.createElement("div");
    inbox.className = "master-devices-list";
    const msgs = [
      { from: "Google Play", sub: "App downloads & sync verified for " + activeDev.gmail },
      { from: "Android Security", sub: "Device IMEI " + activeDev.imei + " connected cleanly" },
      { from: "Network Status", sub: "Active IP " + activeDev.ip + " · Ready" }
    ];
    msgs.forEach(m => {
      const r = document.createElement("div");
      r.className = "master-manage-row";
      const inf = document.createElement("div");
      inf.className = "master-manage-info";
      const b = document.createElement("b");
      b.textContent = m.from;
      const sm = document.createElement("small");
      sm.textContent = m.sub;
      inf.append(b, sm);
      r.append(inf);
      inbox.append(r);
    });

    const actions = document.createElement("div");
    actions.className = "master-app-actions";

    const realGmail = document.createElement("a");
    realGmail.className = "master-app-btn";
    realGmail.href = "https://mail.google.com/mail/?authuser=" + encodeURIComponent(activeDev.gmail);
    realGmail.target = "_blank";
    realGmail.rel = "noopener noreferrer";
    realGmail.textContent = "Open Real Gmail Inbox ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Mobile Home Screen";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(realGmail, homeBtn);
    wrap.append(bar, pickerRow, acctCard, inbox, actions);
    viewport.append(wrap);
    broadcastTo50Phones(true);
  }

  function showHomeScreen() {
    stopMediaAndGames();
    masterState.mode = "home";
    masterState.activeApp = null;
    masterState.urlData = null;
    masterState.socialMeta = null;
    masterState.activity = "Smartphone Home Screen";
    masterState.bg = "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" });

    const clockHero = document.createElement("div");
    clockHero.className = "phone-clock-hero";
    const t = document.createElement("div");
    t.className = "phone-clock-time";
    t.textContent = formatTime();
    const dt = document.createElement("div");
    dt.className = "phone-clock-date";
    dt.textContent = dateStr;
    clockHero.append(t, dt);

    viewport.append(clockHero);

    // Downloaded / Installed Games & Apps appear directly on the Mobile Home Display (tap to Play, ✕ to Uninstall)
    if (installedApps.length > 0) {
      const instGrid = document.createElement("div");
      instGrid.className = "phone-home-shortcuts phone-installed-grid";
      installedApps.forEach(app => {
        const tile = document.createElement("div");
        tile.className = "phone-app-tile";

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "phone-shortcut-btn";
        btn.title = "Play / Open " + app.name;
        const ico = document.createElement("span");
        ico.className = "phone-shortcut-ico smartphone-home-ico";
        ico.append(makeInstalledAppIcon(app));
        const lbl = document.createElement("span");
        lbl.textContent = app.name;
        btn.append(ico, lbl);
        btn.addEventListener("click", () => openInstalledItem(app));

        const delBadge = document.createElement("button");
        delBadge.type = "button";
        delBadge.className = "phone-app-del-badge";
        delBadge.ariaLabel = "Uninstall " + app.name;
        delBadge.title = "Uninstall / Delete " + app.name;
        delBadge.textContent = "✕";
        delBadge.addEventListener("click", e => {
          e.stopPropagation();
          if (window.confirm("Uninstall " + app.name + " from the mobile screen?")) {
            uninstallApp(app.pkg);
          }
        });

        tile.append(btn, delBadge);
        instGrid.append(tile);
      });
      viewport.append(instGrid);
    }

    const dock = document.createElement("div");
    dock.className = "phone-home-shortcuts phone-four-apps";

    const coreApps = [
      { key: "youtube", name: "YouTube", action: openYouTubeApp },
      { key: "tiktok", name: "TikTok", action: openTikTokApp },
      { key: "playstore", name: "Play Store", action: () => showManageApps("games") },
      { key: "gmail", name: "Gmail", action: openGmailApp }
    ];

    coreApps.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phone-shortcut-btn";
      btn.title = "Open " + item.name;
      const ico = document.createElement("span");
      ico.className = "phone-shortcut-ico smartphone-home-ico";
      ico.append(makeCoreSvgIcon(item.key));
      const lbl = document.createElement("span");
      lbl.textContent = item.name;
      btn.append(ico, lbl);
      btn.addEventListener("click", item.action);
      dock.append(btn);
    });

    viewport.append(dock);
    broadcastTo50Phones(true);
  }

  function showManageApps(tabKey) {
    stopMediaAndGames();
    const activePlayTab = tabKey || "games";
    masterState.mode = "manage";
    masterState.activity = "Google Play";
    masterState.bg = "#121316";

    viewport.className = "master-viewport gplay-viewport";
    viewport.style.background = "#121316";
    viewport.innerHTML = "";

    const shell = document.createElement("div");
    shell.className = "gplay-shell";

    const topBar = document.createElement("div");
    topBar.className = "gplay-topbar";
    const backIcon = document.createElement("button");
    backIcon.type = "button";
    backIcon.className = "gplay-icon-btn";
    backIcon.textContent = "←";
    backIcon.title = "Mobile Home Screen";
    backIcon.addEventListener("click", showHomeScreen);
    const storeTitle = document.createElement("span");
    storeTitle.className = "gplay-topbar-title";
    storeTitle.textContent = "Google Play";
    const moreIcon = document.createElement("span");
    moreIcon.className = "gplay-more-dots";
    moreIcon.textContent = "⋮";
    topBar.append(backIcon, storeTitle, moreIcon);

    const body = document.createElement("div");
    body.className = "gplay-body";

    const storeSearchForm = document.createElement("form");
    storeSearchForm.className = "smartphone-inline-form";
    const storeInput = document.createElement("input");
    storeInput.type = "text";
    storeInput.placeholder = "Search games or paste Play Store link…";
    const storeGo = document.createElement("button");
    storeGo.type = "submit";
    storeGo.textContent = "Go";
    storeSearchForm.append(storeInput, storeGo);
    storeSearchForm.addEventListener("submit", e => {
      e.preventDefault();
      if (storeInput.value.trim()) loadTargetUrl(storeInput.value.trim());
    });
    body.append(storeSearchForm);

    const list = document.createElement("div");
    list.className = "master-devices-list gplay-list";

    const seen = new Set();
    const combined = [];
    installedApps.forEach(a => {
      if (!seen.has(a.pkg)) {
        seen.add(a.pkg);
        combined.push(a);
      }
    });
    catalog.forEach(a => {
      if (!seen.has(a.pkg)) {
        seen.add(a.pkg);
        combined.push(a);
      }
    });

    const filteredItems = combined.filter(a => {
      if (activePlayTab === "you") return isAppInstalled(a.pkg);
      if (activePlayTab === "apps") return a.kind === "app" || isAppInstalled(a.pkg);
      return true;
    });

    if (!filteredItems.length) {
      const emp = document.createElement("p");
      emp.className = "gplay-muted-line";
      emp.textContent = "No downloaded apps yet. Switch to Games tab to install!";
      list.append(emp);
    }

    filteredItems.forEach(app => {
      const installed = isAppInstalled(app.pkg);
      const row = document.createElement("div");
      row.className = "gplay-list-item";

      const leftBtn = document.createElement("button");
      leftBtn.type = "button";
      leftBtn.className = "gplay-list-left";
      const ico = document.createElement("span");
      ico.className = "gplay-list-ico";
      ico.append(makeInstalledAppIcon(app));
      const info = document.createElement("div");
      info.className = "gplay-list-info";
      info.innerHTML =
        "<b>" + app.name + "</b>" +
        "<small>" + app.category + " · " + (app.size || "64 MB") + (installed ? " · Installed ✓" : "") + "</small>";
      leftBtn.append(ico, info);
      leftBtn.addEventListener("click", () => openStorePreview(app));

      const actBtn = document.createElement("button");
      actBtn.type = "button";
      actBtn.className = installed ? "gplay-chip-play" : "gplay-chip-install";
      actBtn.textContent = installed ? (app.kind === "game" ? "Play" : "Open") : "Install";
      actBtn.addEventListener("click", () => {
        if (installed) openInstalledItem(app);
        else startDownloadApp(app, false);
      });

      row.append(leftBtn, actBtn);
      list.append(row);
    });

    body.append(list);
    shell.append(topBar, body, buildPlayBottomNav(activePlayTab));
    viewport.append(shell);
    broadcastTo50Phones(true);
  }

  function showDeviceSetup(selectedId) {
    stopMediaAndGames();
    masterState.mode = "setup";
    masterState.setupTargetId = selectedId || "master-00";
    masterState.activity = "One-Time Account & ID Setup";
    masterState.bg = "linear-gradient(160deg,#08203e 0%,#0f3d7a 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const target =
      masterState.setupTargetId === masterDevice.id
        ? masterDevice
        : syncedPhones.find(p => p.id === masterState.setupTargetId) || masterDevice;

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const title = document.createElement("div");
    title.className = "master-devices-title";
    title.innerHTML =
      "<h2>One-Time Device Setup</h2>" +
      "<small>Set Gmail, IMEI &amp; IP once — saved permanently in this system.</small>";

    const form = document.createElement("form");
    form.className = "master-edit-form";

    const sel = document.createElement("select");
    sel.ariaLabel = "Select mobile device";
    const optM = document.createElement("option");
    optM.value = masterDevice.id;
    optM.textContent = "★ Master Mobile (" + masterDevice.gmail + ")";
    sel.append(optM);
    syncedPhones.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.deviceNumber + " (" + p.gmail + ")";
      sel.append(opt);
    });
    sel.value = target.id;
    sel.addEventListener("change", () => showDeviceSetup(sel.value));

    const gmailInput = document.createElement("input");
    gmailInput.type = "email";
    gmailInput.required = true;
    gmailInput.placeholder = "Gmail ID";
    gmailInput.value = target.gmail;

    const imeiInput = document.createElement("input");
    imeiInput.type = "text";
    imeiInput.required = true;
    imeiInput.placeholder = "15-digit IMEI";
    imeiInput.value = target.imei;

    const ipInput = document.createElement("input");
    ipInput.type = "text";
    ipInput.required = true;
    ipInput.placeholder = "IP Address";
    ipInput.value = target.ip;

    const statusMsg = document.createElement("div");
    statusMsg.className = "setup-saved-msg";

    const saveBtn = document.createElement("button");
    saveBtn.type = "submit";
    saveBtn.className = "master-app-btn";
    saveBtn.textContent = "Save Device Profile Permanently";

    form.append(sel, gmailInput, imeiInput, ipInput, statusMsg, saveBtn);
    form.addEventListener("submit", e => {
      e.preventDefault();
      const nextGmail = gmailInput.value.trim();
      const nextImei = imeiInput.value.trim();
      const nextIp = ipInput.value.trim();
      const accountChanging = nextGmail !== target.gmail || nextImei !== target.imei;
      if (accountChanging) {
        const ok = window.confirm(
          "Confirm updating saved Gmail / IMEI for " + (target.deviceNumber || target.label) + "?"
        );
        if (!ok) return;
      }
      if (reg) {
        const changed = reg.updateDeviceProfile(target.id, {
          gmail: nextGmail,
          imei: nextImei,
          ip: nextIp
        });
        statusMsg.textContent = changed
          ? "✓ Saved permanently & logged (" + changed + " field updated)!"
          : "No changes made — existing saved account preserved.";
      }
    });

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "master-app-delete-btn";
    resetBtn.textContent = "Reset All 51 Profiles to Default";
    resetBtn.addEventListener("click", () => {
      if (!window.confirm("Reset all 51 Gmail, IMEI & IP profiles back to default?")) return;
      if (reg) {
        reg.resetAll();
        showDeviceSetup("master-00");
      }
    });

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    wrap.append(title, form, resetBtn, homeBtn);
    viewport.append(wrap);
    broadcastTo50Phones(true);
  }

  function showDevicesMatrix() {
    stopMediaAndGames();
    masterState.mode = "devices";
    masterState.activity = "51 Devices Matrix (Saved)";
    masterState.bg = "linear-gradient(160deg,#08203e 0%,#123866 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const title = document.createElement("div");
    title.className = "master-devices-title";
    title.innerHTML = "<h2>51 Saved Device Profiles</h2><small>Tap any device to inspect or edit one-time Gmail / IMEI / IP</small>";
    wrap.append(title);

    const list = document.createElement("div");
    list.className = "master-devices-list";

    const mRow = document.createElement("button");
    mRow.type = "button";
    mRow.className = "master-device-row is-master";
    mRow.innerHTML =
      "<b>★ " + masterDevice.label + " (Controller)</b>" +
      "<span>IMEI: " + masterDevice.imei + " · IP: " + masterDevice.ip + "</span>" +
      "<span>" + masterDevice.gmail + "</span>";
    mRow.addEventListener("click", () => showDeviceSetup(masterDevice.id));
    list.append(mRow);

    syncedPhones.forEach(phone => {
      const row = document.createElement("button");
      row.type = "button";
      row.className = "master-device-row";
      row.innerHTML =
        "<b>" + phone.deviceNumber + " (Saved Account)</b>" +
        "<span>IMEI: " + phone.imei + " · IP: " + phone.ip + "</span>" +
        "<span>" + phone.gmail + "</span>";
      row.addEventListener("click", () => showDeviceSetup(phone.id));
      list.append(row);
    });

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    wrap.append(list, homeBtn);
    viewport.append(wrap);
    broadcastTo50Phones(true);
  }

  function loadTargetUrl(rawValue) {
    const raw = (rawValue || "").trim();
    if (!raw) {
      showHomeScreen();
      return;
    }

    // 1. YouTube video / shorts / live link or YouTube app
    const ytId = extractYoutubeId(raw);
    if (ytId) {
      playYoutubeVideo(ytId);
      return;
    }
    if (/^(https?:\/\/)?(www\.|m\.)?youtube\.com\/?$/i.test(raw) || raw.toLowerCase() === "youtube") {
      openYouTubeApp();
      return;
    }

    // 2. TikTok Video or TikTok Live link or TikTok app
    if (raw.toLowerCase() === "tiktok") {
      openTikTokApp();
      return;
    }
    const tt = parseTikTokUrl(raw);
    if (tt) {
      openTikTokView(tt);
      return;
    }

    // 3. Gmail app
    if (/gmail|mail\.google\.com/i.test(raw)) {
      openGmailApp();
      return;
    }

    // 4. Facebook link
    const fb = parseFacebookUrl(raw);
    if (fb) {
      openFacebookView(fb);
      return;
    }

    // 5. Google Play Store link or Play Store app
    if (/^(https?:\/\/)?play\.google\.com(\/store)?(\/apps)?\/?$/i.test(raw) || raw.toLowerCase() === "play store" || raw.toLowerCase() === "playstore") {
      showManageApps();
      return;
    }
    const pkg = extractPlayStorePkg(raw);
    if (pkg) {
      openStorePreview(resolvePlayStoreEntry(pkg));
      return;
    }

    // 5. Direct Download Link -> download into system (Master + 50 phones) AND browser file
    if (isDirectDownloadUrl(raw)) {
      const u = new URL(raw.startsWith("http") ? raw : "https://" + raw);
      const fileName = u.pathname.split("/").filter(Boolean).pop() || "downloaded-file";
      const fileEntry = {
        pkg: "file." + fileName.toLowerCase().replace(/[^a-z0-9.]/g, "_"),
        name: fileName,
        publisher: u.hostname,
        category: "Downloaded File",
        kind: "file",
        size: "Sync File",
        rating: "Ready",
        domain: u.hostname,
        downloadHref: u.href,
        bg: "linear-gradient(155deg,#065f46,#1e3a8a)",
        summary: "File downloaded from " + u.hostname + " and stored across Master + all 50 mobile systems."
      };
      startDownloadApp(fileEntry, true);
      return;
    }

    // 6. Match installed or catalog game/app by name
    const qLower = raw.toLowerCase();
    const matchInstalled = installedApps.find(
      a => a.name.toLowerCase() === qLower || a.pkg.toLowerCase() === qLower
    );
    if (matchInstalled) {
      openInstalledItem(matchInstalled);
      return;
    }
    const matchCat = catalog.find(
      a => a.name.toLowerCase().includes(qLower) || a.pkg.toLowerCase() === qLower
    );
    if (matchCat) {
      openStorePreview(matchCat);
      return;
    }

    // 7. General URL or search fallback
    stopMediaAndGames();
    let fullUrl = raw;
    let isSearch = false;
    if (!/^https?:\/\//i.test(fullUrl) && !fullUrl.startsWith("/")) {
      if (fullUrl.includes(".") && !fullUrl.includes(" ")) {
        fullUrl = "https://" + fullUrl;
      } else {
        isSearch = true;
        fullUrl = "https://www.google.com/search?q=" + encodeURIComponent(raw);
      }
    }

    let parsed;
    try {
      parsed = new URL(fullUrl, location.origin);
    } catch (_) {
      return;
    }

    masterState.mode = "url";
    masterState.urlData = {
      href: parsed.href,
      host: parsed.hostname,
      label: isSearch ? raw : parsed.hostname
    };
    masterState.activity = "Link: " + masterState.urlData.label;
    masterState.bg = "linear-gradient(155deg,#0b2347,#0f3d7a)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";
    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(parsed.hostname, masterState.urlData.label));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = masterState.urlData.label;
    const sub = document.createElement("small");
    sub.textContent = "Mirrored across Master + 50 Synced Phones";
    meta.append(h2, sub);
    top.append(ico, meta);

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = "Target URL: " + parsed.href;

    const actions = document.createElement("div");
    actions.className = "master-app-actions";
    const go = document.createElement("a");
    go.className = "master-app-btn";
    go.href = parsed.href;
    go.target = "_blank";
    go.rel = "noopener noreferrer";
    go.textContent = "Open Target Link ↗";

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);

    actions.append(go, homeBtn);
    card.append(top, desc, actions);
    viewport.append(card);
    broadcastTo50Phones(true);
  }

  function buildIdenticalMirroredScreen(nowTime) {
    const scr = document.createElement("div");
    scr.className = "mini-phone-screen";
    scr.style.background = masterState.bg;

    const sTop = document.createElement("div");
    sTop.className = "mini-screen-top";
    const leftTop = document.createElement("span");
    leftTop.className = "mini-clock-val";
    leftTop.textContent = nowTime;
    const rightTop = document.createElement("span");
    rightTop.className = "mini-sync-dot";
    rightTop.textContent = "● SYNC";
    sTop.append(leftTop, rightTop);

    const center = document.createElement("div");
    center.className = "mini-screen-center";

    if (masterState.mode === "game" && masterState.activeApp) {
      // Exact same live game canvas + skin mirrored simultaneously on all 50 phones!
      const mirrorCanvas = document.createElement("canvas");
      mirrorCanvas.className = "mini-mirror-canvas";
      mirrorCanvas.width = 92;
      mirrorCanvas.height = 100;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat mini-live-stat";
      cat.textContent = "🎮 " + masterState.gameScore + " PTS";
      center.append(mirrorCanvas, cat);
    } else if (masterState.mode === "youtube-home") {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeCoreSvgIcon("youtube"));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "YouTube";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "OPENED";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "tiktok-home") {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeCoreSvgIcon("tiktok"));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "TikTok";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "OPENED";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "gmail") {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeCoreSvgIcon("gmail"));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "Gmail";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "INBOX SYNC";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "youtube" && masterState.ytVideoId) {
      const thumb = document.createElement("img");
      thumb.className = "mini-yt-thumb";
      thumb.alt = "Synced YouTube video";
      thumb.src = "https://i.ytimg.com/vi/" + encodeURIComponent(masterState.ytVideoId) + "/mqdefault.jpg";
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "▶ YouTube Live";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = masterState.ytVideoId;
      center.append(thumb, nm, cat);
    } else if ((masterState.mode === "tiktok" || masterState.mode === "tiktok-live") && masterState.socialMeta) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon("tiktok.com", "TikTok"));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.socialMeta.handle;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = masterState.mode === "tiktok-live" ? "🔴 LIVE SHOW" : "🎵 TIKTOK";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "facebook" && masterState.socialMeta) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon("facebook.com", "Facebook"));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.socialMeta.label;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "📘 FACEBOOK";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "downloading" && masterState.activeApp) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeInstalledAppIcon(masterState.activeApp));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.activeApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat mini-dl-pct";
      cat.textContent = masterState.downloadProgress + "%";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "store" && masterState.activeApp) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeInstalledAppIcon(masterState.activeApp));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.activeApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = isAppInstalled(masterState.activeApp.pkg) ? "PLAY" : "INSTALL";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "manage") {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeCoreSvgIcon("playstore"));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "Play Store";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = installedApps.length + " SAVED";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "devices" || masterState.mode === "setup") {
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.mode === "setup" ? "Account Setup" : "51 Devices";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "PROFILES SAVED";
      center.append(nm, cat);
    } else if (masterState.mode === "url" && masterState.urlData) {
      const ico = document.createElement("span");
      ico.className = "mini-app-ico";
      ico.append(makeAppIcon(masterState.urlData.host, masterState.urlData.label));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.urlData.label;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "LINK SYNC";
      center.append(ico, nm, cat);
    } else {
      const miniClock = document.createElement("div");
      miniClock.className = "mini-home-clock mini-clock-val";
      miniClock.textContent = nowTime;

      const miniIcons = document.createElement("div");
      miniIcons.className = "mini-home-app-grid";
      if (installedApps.length > 0) {
        const appDot = document.createElement("span");
        appDot.className = "mini-home-dot";
        appDot.append(makeInstalledAppIcon(installedApps[0]));
        miniIcons.append(appDot);
        ["youtube", "tiktok", "playstore"].forEach(k => {
          const dot = document.createElement("span");
          dot.className = "mini-home-dot";
          dot.append(makeCoreSvgIcon(k));
          miniIcons.append(dot);
        });
      } else {
        ["youtube", "tiktok", "playstore", "gmail"].forEach(k => {
          const dot = document.createElement("span");
          dot.className = "mini-home-dot";
          dot.append(makeCoreSvgIcon(k));
          miniIcons.append(dot);
        });
      }

      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "HOME";
      center.append(miniClock, miniIcons, cat);
    }

    const sNav = document.createElement("div");
    sNav.className = "mini-screen-nav";
    sNav.innerHTML = "<span>□</span><span>○</span><span>◁</span>";

    scr.append(sTop, center, sNav);
    return scr;
  }

  function renderMiniPhones(pulse) {
    const q = searchInput ? searchInput.value.trim().toLowerCase() : "";
    const filtered = syncedPhones.filter(
      p =>
        !q ||
        (p.deviceNumber + " " + p.imei + " " + p.ip + " " + p.gmail).toLowerCase().includes(q)
    );

    grid.innerHTML = "";
    if (countEl) countEl.textContent = filtered.length + " Synced Mobiles (Saved Accounts)";
    if (emptyEl) emptyEl.hidden = filtered.length > 0;

    const frag = document.createDocumentFragment();
    const nowTime = formatTime();

    filtered.forEach(phone => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isInspected = masterState.inspectedPhoneId === phone.id;
      btn.className =
        "mini-phone-btn" +
        (isInspected ? " active" : "") +
        (pulse ? " sync-flash" : "");
      btn.title =
        phone.deviceNumber +
        " | IMEI: " + phone.imei +
        " | IP: " + phone.ip +
        " | Gmail: " + phone.gmail;

      const bezelTop = document.createElement("div");
      bezelTop.className = "mini-phone-bezel-top";
      const numTag = document.createElement("span");
      numTag.className = "mini-device-num";
      numTag.textContent = phone.deviceNumber;
      const notch = document.createElement("span");
      notch.className = "mini-phone-notch";
      bezelTop.append(numTag, notch);

      const scr = buildIdenticalMirroredScreen(nowTime);

      btn.append(bezelTop, scr);
      btn.addEventListener("click", () => {
        masterState.inspectedPhoneId = masterState.inspectedPhoneId === phone.id ? null : phone.id;
        masterState.setupTargetId = phone.id;
        window.dispatchEvent(
          new CustomEvent("device-selected", {
            detail: { id: masterState.inspectedPhoneId || "master-00" }
          })
        );
        renderMasterIdentityStrip();
        renderMiniPhones(false);
      });
      frag.append(btn);
    });

    grid.append(frag);
  }

  if (urlForm && urlInput) {
    urlForm.addEventListener("submit", e => {
      e.preventDefault();
      loadTargetUrl(urlInput.value);
    });
  }

  if (btnSampleYt) {
    btnSampleYt.addEventListener("click", () => {
      const sampleUrl = "https://www.youtube.com/watch?v=jfKfPfyJRdk";
      if (urlInput) urlInput.value = sampleUrl;
      loadTargetUrl(sampleUrl);
    });
  }

  if (btnSampleTikTok) {
    btnSampleTikTok.addEventListener("click", () => {
      const sampleTt = "https://www.tiktok.com/@tiktok/video/7106594312292453675";
      if (urlInput) urlInput.value = sampleTt;
      loadTargetUrl(sampleTt);
    });
  }

  if (btnSampleTikTokLive) {
    btnSampleTikTokLive.addEventListener("click", () => {
      const sampleLive = "https://www.tiktok.com/@tiktok/live";
      if (urlInput) urlInput.value = sampleLive;
      loadTargetUrl(sampleLive);
    });
  }

  if (btnSampleFb) {
    btnSampleFb.addEventListener("click", () => {
      const sampleFb = "https://www.facebook.com/facebook/videos/10153231379946729/";
      if (urlInput) urlInput.value = sampleFb;
      loadTargetUrl(sampleFb);
    });
  }

  if (btnSampleGame) {
    btnSampleGame.addEventListener("click", () => {
      const samplePlay = "https://play.google.com/store/apps/details?id=com.aqurivo.watersortpuzzle";
      if (urlInput) urlInput.value = samplePlay;
      loadTargetUrl(samplePlay);
    });
  }

  if (btnManageApps) {
    btnManageApps.addEventListener("click", () => showManageApps("games"));
  }

  if (searchInput) searchInput.addEventListener("input", () => renderMiniPhones(false));
  if (btnCircle) btnCircle.addEventListener("click", showHomeScreen);
  if (btnBack) btnBack.addEventListener("click", showHomeScreen);
  if (btnSquare) {
    btnSquare.addEventListener("click", () => {
      if (masterState.mode === "devices") showHomeScreen();
      else showDevicesMatrix();
    });
  }

  window.addEventListener("device-registry-changed", refreshFromRegistry);
  showHomeScreen();
  setInterval(updateClocks, 30000);
})();
