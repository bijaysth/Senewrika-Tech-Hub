(() => {
  const APPS_STORAGE_KEY = "senewrika_unified_os_apps_v2";
  const PROFILES_STORAGE_KEY = "senewrika_device_profiles_v1";

  const defaultMaster = window.MASTER_DEVICE || {
    id: "master-00",
    label: "Master Mobile",
    imei: "354892108470001",
    ip: "103.145.72.100",
    gmail: "master.senewrika00@gmail.com"
  };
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

  function loadDeviceProfiles() {
    try {
      const raw = localStorage.getItem(PROFILES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.master && Array.isArray(parsed.phones) && parsed.phones.length === 50) {
          return parsed;
        }
      }
    } catch (_) {
      // Seed defaults below
    }
    const seeded = {
      master: { ...defaultMaster },
      phones: defaultPhones.map(p => ({ ...p }))
    };
    saveDeviceProfiles(seeded);
    return seeded;
  }

  function saveDeviceProfiles(profiles) {
    try {
      localStorage.setItem(PROFILES_STORAGE_KEY, JSON.stringify(profiles));
    } catch (_) {
      // Ignore storage quota errors safely
    }
  }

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

  let deviceProfiles = loadDeviceProfiles();
  let masterDevice = deviceProfiles.master;
  let syncedPhones = deviceProfiles.phones;
  let installedApps = loadInstalledApps();
  let downloadTimer = null;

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

  function inferGameEngineFromPkg(pkg, title) {
    const t = (pkg + " " + title).toLowerCase();
    if (/race|asphalt|car|moto|drive|speed/.test(t)) return "racer";
    if (/run|subway|temple|dash|surf|jetpack/.test(t)) return "runner";
    if (/candy|match|crush|puzzle|jewel|bubble|ludo/.test(t)) return "match";
    if (/craft|mine|block|roblox|brick/.test(t)) return "blocks";
    return "shooter";
  }

  function resolvePlayStoreEntry(pkg) {
    const installedMatch = installedApps.find(a => a.pkg === pkg);
    if (installedMatch) return installedMatch;
    const catMatch = catalog.find(a => a.pkg === pkg);
    if (catMatch) return { ...catMatch };

    const parts = pkg.split(".");
    const rawName = parts[parts.length - 1] || pkg;
    const prettyName = rawName.replace(/[_-]+/g, " ").replace(/\b\w/g, ch => ch.toUpperCase());

    return {
      pkg,
      name: prettyName,
      publisher: parts.slice(0, 2).join("."),
      category: "Play Store Game",
      kind: "game",
      gameEngine: inferGameEngineFromPkg(pkg, prettyName),
      size: "125 MB",
      rating: "4.5 ★",
      domain: "play.google.com",
      playUrl: "https://play.google.com/store/apps/details?id=" + encodeURIComponent(pkg),
      bg: "linear-gradient(155deg,#0f3d7a,#1e1b4b)",
      summary: "Downloaded Play Store package (" + pkg + ") saved across Master + all 50 phones."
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

  function startDownloadApp(app, triggerExternalFile) {
    stopMediaAndGames();
    masterState.mode = "downloading";
    masterState.activeApp = app;
    masterState.downloadProgress = 0;
    masterState.activity = "Downloading " + app.name + " (0%)";
    masterState.bg = app.bg || "linear-gradient(155deg,#0b2347,#1e3a8a)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";

    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(app.domain, app.name));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = app.name;
    const sub = document.createElement("small");
    sub.textContent = "Downloading to Master + all 50 Mobiles…";
    meta.append(h2, sub);
    top.append(ico, meta);

    const progBox = document.createElement("div");
    progBox.className = "download-progress-box";
    const progText = document.createElement("div");
    progText.className = "download-progress-label";
    progText.textContent = "Downloading (" + (app.size || "File") + ")… 0%";
    const track = document.createElement("div");
    track.className = "download-progress-track";
    const fill = document.createElement("div");
    fill.className = "download-progress-fill";
    track.append(fill);
    progBox.append(progText, track);

    const note = document.createElement("p");
    note.className = "master-app-desc";
    note.textContent = "Once completed, it remains permanently saved inside all 51 mobile systems until deleted.";

    card.append(top, progBox, note);
    viewport.append(card);
    broadcastTo50Phones(true);

    let pct = 0;
    downloadTimer = setInterval(() => {
      pct = Math.min(100, pct + 20);
      masterState.downloadProgress = pct;
      masterState.activity = "Downloading " + app.name + " (" + pct + "%)";
      fill.style.width = pct + "%";
      progText.textContent = pct < 100
        ? "Downloading (" + (app.size || "File") + ")… " + pct + "%"
        : "Saved on Master + 50 Mobiles (100%)";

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
        }, 350);
      }
    }, 220);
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
    masterState.activity = "Package: " + app.name;
    masterState.bg = app.bg || "linear-gradient(155deg,#0b2347,#071b38)";
    if (urlInput && (app.playUrl || app.downloadHref)) {
      urlInput.value = app.playUrl || app.downloadHref;
    }

    const installed = isAppInstalled(app.pkg);

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const card = document.createElement("div");
    card.className = "master-app-card";

    const top = document.createElement("div");
    top.className = "master-app-top";
    const ico = document.createElement("span");
    ico.className = "master-app-icon";
    ico.append(makeAppIcon(app.domain, app.name));
    const meta = document.createElement("div");
    meta.className = "master-app-meta";
    const h2 = document.createElement("h2");
    h2.textContent = app.name;
    const sub = document.createElement("small");
    sub.textContent = (app.publisher || "Unified Package") + " · " + (installed ? "Saved ✓" : "Ready to Download");
    meta.append(h2, sub);
    top.append(ico, meta);

    const pills = document.createElement("div");
    pills.className = "master-app-pills";
    [app.category, app.rating || "4.5 ★", app.size || "File", installed ? "Saved Offline" : "Download"]
      .forEach(txt => {
        const s = document.createElement("span");
        s.textContent = txt;
        pills.append(s);
      });

    const pkgBadge = document.createElement("div");
    pkgBadge.className = "master-node-preview";
    pkgBadge.textContent = "Synced Package: " + app.pkg + " (51 Devices)";

    const desc = document.createElement("p");
    desc.className = "master-app-desc";
    desc.textContent = app.summary || "Synced across Master Mobile and all 50 devices.";

    const actions = document.createElement("div");
    actions.className = "master-app-actions";

    if (!installed) {
      const dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "master-app-btn";
      dlBtn.textContent = "⬇ Download to System & Device";
      dlBtn.addEventListener("click", () => startDownloadApp(app, Boolean(app.downloadHref)));
      actions.append(dlBtn);
    } else {
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "master-app-btn";
      openBtn.textContent =
        app.kind === "game"
          ? "▶ Play Game (All 51 Screens Sync)"
          : app.downloadHref
            ? "⬇ Re-Download / Open File ↗"
            : "▶ Open App ↗";
      openBtn.addEventListener("click", () => {
        if (app.kind === "game") {
          playVirtualGame(app);
        } else if (app.actionType === "youtube" || app.pkg === "com.google.android.youtube") {
          playYoutubeVideo("jfKfPfyJRdk");
        } else if (app.downloadHref) {
          triggerBrowserDownload(app.downloadHref, app.name);
        } else {
          window.open(app.playUrl || "https://" + app.domain, "_blank", "noopener,noreferrer");
        }
      });
      actions.append(openBtn);

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "master-app-delete-btn";
      delBtn.textContent = "🗑 Delete Installed Item";
      delBtn.addEventListener("click", () => uninstallApp(app.pkg));
      actions.append(delBtn);
    }

    if (app.playUrl || app.downloadHref) {
      const extLink = document.createElement("a");
      extLink.className = "master-app-home-btn master-link-anchor";
      extLink.href = app.playUrl || app.downloadHref;
      extLink.target = "_blank";
      extLink.rel = "noopener noreferrer";
      extLink.textContent = app.playUrl ? "Open Google Play Store ↗" : "Direct File URL ↗";
      actions.append(extLink);
    }

    const homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "master-app-home-btn";
    homeBtn.textContent = "← Master Home OS";
    homeBtn.addEventListener("click", showHomeScreen);
    actions.append(homeBtn);

    card.append(top, pills, pkgBadge, desc, actions);
    viewport.append(card);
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

  function showHomeScreen() {
    stopMediaAndGames();
    masterState.mode = "home";
    masterState.activeApp = null;
    masterState.urlData = null;
    masterState.socialMeta = null;
    masterState.activity = "Unified Home OS";
    masterState.bg = "linear-gradient(165deg,#0b2347 0%,#0e4a8c 45%,#071b38 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const now = new Date();
    const dateStr = now.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

    const clockHero = document.createElement("div");
    clockHero.className = "phone-clock-hero";
    const t = document.createElement("div");
    t.className = "phone-clock-time";
    t.textContent = formatTime();
    const dt = document.createElement("div");
    dt.className = "phone-clock-date";
    dt.textContent = dateStr + " · 51 Devices · Saved Setup";
    clockHero.append(t, dt);

    const banner = document.createElement("div");
    banner.className = "master-sync-banner";
    banner.textContent =
      "Saved Accounts & Apps (" + installedApps.length + ") — Game screens & skins mirror live across all 50 mobiles.";

    const dock = document.createElement("div");
    dock.className = "phone-home-shortcuts";

    installedApps.forEach(app => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "phone-shortcut-btn";
      btn.title = app.name;
      const ico = document.createElement("span");
      ico.className = "phone-shortcut-ico";
      ico.append(makeAppIcon(app.domain, app.name));
      const lbl = document.createElement("span");
      lbl.textContent = app.name;
      btn.append(ico, lbl);
      btn.addEventListener("click", () => openInstalledItem(app));
      dock.append(btn);
    });

    const sysRow = document.createElement("div");
    sysRow.className = "master-sys-shortcuts";

    const storeBtn = document.createElement("button");
    storeBtn.type = "button";
    storeBtn.className = "master-sys-btn";
    storeBtn.textContent = "🛍 Store & Apps";
    storeBtn.addEventListener("click", showManageApps);

    const setupBtn = document.createElement("button");
    setupBtn.type = "button";
    setupBtn.className = "master-sys-btn";
    setupBtn.textContent = "⚙ One-Time Setup";
    setupBtn.addEventListener("click", () => showDeviceSetup(masterState.setupTargetId));

    sysRow.append(storeBtn, setupBtn);
    viewport.append(clockHero, banner, dock, sysRow);
    broadcastTo50Phones(true);
  }

  function showManageApps() {
    stopMediaAndGames();
    masterState.mode = "manage";
    masterState.activity = "Apps & Downloads Manager";
    masterState.bg = "linear-gradient(160deg,#08203e 0%,#123866 100%)";

    viewport.className = "master-viewport";
    viewport.style.background = masterState.bg;
    viewport.innerHTML = "";

    const wrap = document.createElement("div");
    wrap.className = "master-devices-view";

    const title = document.createElement("div");
    title.className = "master-devices-title";
    title.innerHTML =
      "<h2>Apps, Games &amp; Downloads</h2>" +
      "<small>Saved until deleted (" + installedApps.length + " saved)</small>";
    wrap.append(title);

    const list = document.createElement("div");
    list.className = "master-devices-list";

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

    combined.forEach(app => {
      const installed = isAppInstalled(app.pkg);
      const row = document.createElement("div");
      row.className = "master-manage-row";

      const info = document.createElement("div");
      info.className = "master-manage-info";
      info.innerHTML =
        "<b>" + app.name + (installed ? " ✓" : "") + "</b>" +
        "<small>" + app.category + " · " + (app.size || "Saved") + "</small>";

      const btns = document.createElement("div");
      btns.className = "master-manage-btns";

      if (installed) {
        const runBtn = document.createElement("button");
        runBtn.type = "button";
        runBtn.className = "mgr-open-btn";
        runBtn.textContent = app.kind === "game" ? "Play" : "Open";
        runBtn.addEventListener("click", () => openInstalledItem(app));

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "mgr-del-btn";
        delBtn.textContent = "Delete";
        delBtn.addEventListener("click", () => uninstallApp(app.pkg));

        btns.append(runBtn, delBtn);
      } else {
        const getBtn = document.createElement("button");
        getBtn.type = "button";
        getBtn.className = "mgr-get-btn";
        getBtn.textContent = "Download";
        getBtn.addEventListener("click", () => startDownloadApp(app, false));
        btns.append(getBtn);
      }

      row.append(info, btns);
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
      target.gmail = gmailInput.value.trim() || target.gmail;
      target.imei = imeiInput.value.trim() || target.imei;
      target.ip = ipInput.value.trim() || target.ip;
      saveDeviceProfiles(deviceProfiles);
      statusMsg.textContent = "✓ Saved permanently for " + (target.deviceNumber || target.label) + "!";
      renderMasterIdentityStrip();
      renderMiniPhones(false);
    });

    const resetBtn = document.createElement("button");
    resetBtn.type = "button";
    resetBtn.className = "master-app-delete-btn";
    resetBtn.textContent = "Reset All 51 Profiles to Default";
    resetBtn.addEventListener("click", () => {
      localStorage.removeItem(PROFILES_STORAGE_KEY);
      deviceProfiles = loadDeviceProfiles();
      masterDevice = deviceProfiles.master;
      syncedPhones = deviceProfiles.phones;
      showDeviceSetup("master-00");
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

    // 1. YouTube video / shorts / live link
    const ytId = extractYoutubeId(raw);
    if (ytId) {
      playYoutubeVideo(ytId);
      return;
    }

    // 2. TikTok Video or TikTok Live link
    const tt = parseTikTokUrl(raw);
    if (tt) {
      openTikTokView(tt);
      return;
    }

    // 3. Facebook link
    const fb = parseFacebookUrl(raw);
    if (fb) {
      openFacebookView(fb);
      return;
    }

    // 4. Google Play Store link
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
      ico.append(makeAppIcon(masterState.activeApp.domain, masterState.activeApp.name));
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
      ico.append(makeAppIcon(masterState.activeApp.domain, masterState.activeApp.name));
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = masterState.activeApp.name;
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = isAppInstalled(masterState.activeApp.pkg) ? "SAVED ✓" : "DOWNLOAD";
      center.append(ico, nm, cat);
    } else if (masterState.mode === "manage") {
      const nm = document.createElement("span");
      nm.className = "mini-app-name";
      nm.textContent = "App Storage";
      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = installedApps.length + " SAVED";
      center.append(nm, cat);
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
      installedApps.slice(0, 4).forEach(app => {
        const dot = document.createElement("span");
        dot.className = "mini-home-dot";
        dot.append(makeAppIcon(app.domain, app.name));
        miniIcons.append(dot);
      });

      const cat = document.createElement("span");
      cat.className = "mini-app-cat";
      cat.textContent = "MASTER HOME OS";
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

      const idBox = document.createElement("div");
      idBox.className = "mini-device-id";
      const lineImei = document.createElement("span");
      lineImei.textContent = "IMEI:" + phone.imei;
      const lineIp = document.createElement("span");
      lineIp.textContent = "IP:" + phone.ip;
      const lineGmail = document.createElement("span");
      lineGmail.className = "mini-device-gmail";
      lineGmail.textContent = phone.gmail;
      idBox.append(lineImei, lineIp, lineGmail);

      btn.append(bezelTop, scr, idBox);
      btn.addEventListener("click", () => {
        masterState.inspectedPhoneId = masterState.inspectedPhoneId === phone.id ? null : phone.id;
        masterState.setupTargetId = phone.id;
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
      const samplePlay = "https://play.google.com/store/apps/details?id=com.kiloo.subwaysurf";
      if (urlInput) urlInput.value = samplePlay;
      loadTargetUrl(samplePlay);
    });
  }

  if (btnManageApps) {
    btnManageApps.addEventListener("click", showManageApps);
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

  showHomeScreen();
  setInterval(updateClocks, 30000);
})();
