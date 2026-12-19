(() => {
  const reg = window.DeviceRegistry;
  if (!reg) return;

  const panel = document.getElementById("mgmtDashboardPanel");
  const titleEl = document.getElementById("mgmtPanelTitle");
  const subEl = document.getElementById("mgmtPanelSubtitle");
  const wrapEl = document.getElementById("mgmtTableWrap");
  const searchEl = document.getElementById("mgmtSearchInput");
  const copyAllBtn = document.getElementById("mgmtCopyAllBtn");
  const unlockBtn = document.getElementById("mgmtUnlockBtn");
  const rotateIpBtn = document.getElementById("mgmtRotateIpBtn");
  const closeBtn = document.getElementById("mgmtCloseBtn");
  const lockBanner = document.getElementById("mgmtLockBanner");
  const historyCountEl = document.getElementById("dashHistoryCount");
  const tabBtns = Array.from(document.querySelectorAll(".mgmt-tab-btn"));

  if (!panel || !wrapEl || !tabBtns.length) return;

  let activeTab = ""; // "" | "gmail" | "imei" | "ip" | "history"
  let isUnlocked = false;
  let selectedDeviceId = "";

  async function copyText(text, btnEl) {
    const val = String(text || "");
    if (!val) return;
    let ok = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(val);
        ok = true;
      }
    } catch (_) {
      ok = false;
    }
    if (!ok) {
      const ta = document.createElement("textarea");
      ta.value = val;
      ta.setAttribute("readonly", "");
      ta.className = "sr-only";
      document.body.appendChild(ta);
      ta.select();
      try {
        ok = document.execCommand("copy");
      } catch (_) {
        ok = false;
      }
      ta.remove();
    }
    if (btnEl && ok) {
      const prev = btnEl.textContent;
      btnEl.textContent = "✓ Copied";
      btnEl.classList.add("copied");
      setTimeout(() => {
        btnEl.textContent = prev;
        btnEl.classList.remove("copied");
      }, 1300);
    }
  }

  function updateCountersAndLockUi() {
    const hist = reg.getHistory();
    if (historyCountEl) historyCountEl.textContent = String(hist.length);

    if (unlockBtn) {
      unlockBtn.textContent = isUnlocked ? "🔒 Lock Editing" : "🔓 Unlock Edit";
      unlockBtn.classList.toggle("is-unlocked", isUnlocked);
    }
    if (lockBanner) {
      lockBanner.textContent = isUnlocked
        ? "🔓 Unlocked by User Permission (Save changes below)"
        : "🔒 Accounts & IMEIs Locked Permanently (User Permission Required)";
      lockBanner.classList.toggle("is-unlocked", isUnlocked);
    }
  }

  function renderFieldDirectory(field) {
    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
    const devices = reg.getAllDevices().filter(d => {
      const name = d.deviceNumber || d.label || "";
      return !q || (name + " " + d.gmail + " " + d.imei + " " + d.ip).toLowerCase().includes(q);
    });

    const metaMap = {
      gmail: {
        title: "Gmail ID Directory (All 51 Mobiles)",
        sub: "Permanently linked Gmail accounts — copy with 1 click. Locked against changes unless unlocked with your permission.",
        label: "Gmail ID",
        inputType: "email"
      },
      imei: {
        title: "IMEI Number Registry (All 51 Mobiles)",
        sub: "Distinct protected 15-digit IMEI identifiers for Master Mobile & 50 Synced Mobiles.",
        label: "IMEI Number",
        inputType: "text"
      },
      ip: {
        title: "IP Address Directory (Live Auto-Sync)",
        sub: "Unique IPv4 addresses for every mobile. Updated IP changes sync automatically across all screens and record Old → New logs.",
        label: "IP Address",
        inputType: "text"
      }
    };

    const meta = metaMap[field];
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.sub;
    if (rotateIpBtn) rotateIpBtn.hidden = field !== "ip";
    if (copyAllBtn) copyAllBtn.hidden = false;
    if (unlockBtn) unlockBtn.hidden = false;

    wrapEl.innerHTML = "";
    if (!devices.length) {
      const empty = document.createElement("p");
      empty.className = "mgmt-empty";
      empty.textContent = "No matching mobile records found.";
      wrapEl.append(empty);
      return;
    }

    const list = document.createElement("div");
    list.className = "mgmt-records-grid";

    devices.forEach(dev => {
      const isMaster = dev.id === "master-00";
      const isSelected = dev.id === selectedDeviceId;
      const row = document.createElement("div");
      row.className =
        "mgmt-record-card" +
        (isMaster ? " is-master" : "") +
        (isSelected ? " is-selected" : "");
      row.dataset.deviceId = dev.id;

      const top = document.createElement("div");
      top.className = "mgmt-record-top";
      const nameBadge = document.createElement("strong");
      nameBadge.textContent = isMaster ? "★ Master Mobile" : dev.deviceNumber;

      const statusBadge = document.createElement("span");
      statusBadge.className = "mgmt-status-tag";
      statusBadge.textContent = isUnlocked ? "🔓 Editable" : "🔒 Saved";
      top.append(nameBadge, statusBadge);

      const valRow = document.createElement("div");
      valRow.className = "mgmt-val-row";

      const valInput = document.createElement("input");
      valInput.type = meta.inputType;
      valInput.className = "mgmt-val-input";
      valInput.value = dev[field];
      valInput.readOnly = !isUnlocked;
      valInput.ariaLabel = (dev.deviceNumber || dev.label) + " " + meta.label;
      if (!isUnlocked) {
        valInput.addEventListener("click", () => valInput.select());
      }

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "mgmt-mini-btn";
      copyBtn.textContent = "📋 Copy";
      copyBtn.addEventListener("click", () => copyText(valInput.value, copyBtn));

      valRow.append(valInput, copyBtn);

      if (isUnlocked) {
        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.className = "mgmt-mini-btn mgmt-save-btn";
        saveBtn.textContent = "Save";
        saveBtn.addEventListener("click", () => {
          const updated = reg.updateField(dev.id, field, valInput.value);
          if (updated) {
            saveBtn.textContent = "✓ Saved";
            setTimeout(() => renderActiveTab(), 450);
          }
        });
        valRow.append(saveBtn);
      } else if (field === "ip") {
        const rotBtn = document.createElement("button");
        rotBtn.type = "button";
        rotBtn.className = "mgmt-mini-btn mgmt-ip-btn";
        rotBtn.textContent = "🔄 New IP";
        rotBtn.addEventListener("click", () => {
          reg.rotateIp(dev.id);
        });
        valRow.append(rotBtn);
      }

      row.append(top, valRow);
      list.append(row);
    });

    wrapEl.append(list);
  }

  function renderHistoryTab() {
    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
    const list = reg.getHistory().filter(item => {
      return (
        !q ||
        (item.deviceName + " " + item.field + " " + item.oldValue + " " + item.newValue)
          .toLowerCase()
          .includes(q)
      );
    });

    if (titleEl) titleEl.textContent = "Permanent Record Change Log (Old → New)";
    if (subEl) subEl.textContent = "Tracks every IP auto-update and user-permitted Gmail / IMEI change.";
    if (rotateIpBtn) rotateIpBtn.hidden = true;
    if (copyAllBtn) copyAllBtn.hidden = true;
    if (unlockBtn) unlockBtn.hidden = true;

    wrapEl.innerHTML = "";
    if (!list.length) {
      const empty = document.createElement("p");
      empty.className = "mgmt-empty";
      empty.textContent = "No changes recorded yet. Your initial 51 Gmail IDs, IMEIs, and IPs are safely saved.";
      wrapEl.append(empty);
      return;
    }

    const histWrap = document.createElement("div");
    histWrap.className = "mgmt-history-list";

    list.forEach(item => {
      const row = document.createElement("div");
      row.className = "mgmt-history-row";

      const top = document.createElement("div");
      top.className = "mgmt-hist-top";
      const strongEl = document.createElement("strong");
      strongEl.textContent = item.deviceName + " · " + item.field.toUpperCase();
      const timeEl = document.createElement("span");
      timeEl.textContent = item.timestamp;
      top.append(strongEl, timeEl);

      const diff = document.createElement("div");
      diff.className = "mgmt-hist-diff";
      const oldSpan = document.createElement("span");
      oldSpan.className = "hist-old";
      oldSpan.textContent = "Old: " + item.oldValue;
      const arrow = document.createTextNode(" → ");
      const newSpan = document.createElement("span");
      newSpan.className = "hist-new";
      newSpan.textContent = "New: " + item.newValue;
      diff.append(oldSpan, arrow, newSpan);

      row.append(top, diff);
      histWrap.append(row);
    });

    wrapEl.append(histWrap);
  }

  function renderActiveTab() {
    updateCountersAndLockUi();
    tabBtns.forEach(b => {
      b.classList.toggle("active", b.dataset.tab === activeTab);
    });

    if (!activeTab) {
      panel.hidden = true;
      return;
    }

    panel.hidden = false;
    if (activeTab === "history") renderHistoryTab();
    else renderFieldDirectory(activeTab);
  }

  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      const tab = btn.dataset.tab || "";
      activeTab = activeTab === tab ? "" : tab;
      renderActiveTab();
    });
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      activeTab = "";
      renderActiveTab();
    });
  }

  if (searchEl) {
    searchEl.addEventListener("input", renderActiveTab);
  }

  if (unlockBtn) {
    unlockBtn.addEventListener("click", () => {
      if (!isUnlocked) {
        const ok = window.confirm(
          "Unlock permanent Gmail ID, IMEI & IP editing? Accounts remain protected unless you save a change."
        );
        if (!ok) return;
        isUnlocked = true;
      } else {
        isUnlocked = false;
      }
      renderActiveTab();
    });
  }

  if (copyAllBtn) {
    copyAllBtn.addEventListener("click", () => {
      if (!["gmail", "imei", "ip"].includes(activeTab)) return;
      const lines = reg.getAllDevices().map(d => {
        const label = d.id === "master-00" ? "Master Mobile" : d.deviceNumber;
        return label + ": " + d[activeTab];
      });
      copyText(lines.join("\n"), copyAllBtn);
    });
  }

  if (rotateIpBtn) {
    rotateIpBtn.addEventListener("click", () => {
      reg.rotateIp("all");
    });
  }

  window.addEventListener("device-selected", e => {
    selectedDeviceId = (e.detail && e.detail.id) || "";
    renderActiveTab();
    if (!panel.hidden && selectedDeviceId) {
      const card = wrapEl.querySelector('[data-device-id="' + selectedDeviceId + '"]');
      if (card && typeof card.scrollIntoView === "function") {
        card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  });
  window.addEventListener("device-registry-changed", renderActiveTab);
  updateCountersAndLockUi();
})();
