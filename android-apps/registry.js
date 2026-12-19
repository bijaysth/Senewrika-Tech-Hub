(() => {
  const PROFILES_KEY = "senewrika_device_profiles_v1";
  const AUDIT_KEY = "senewrika_profile_audit_v1";

  const defaultMaster = window.MASTER_DEVICE || {
    id: "master-00",
    label: "Master Mobile",
    imei: "354892108470001",
    ip: "103.145.72.100",
    gmail: "master.senewrika00@gmail.com"
  };
  const defaultPhones = window.SYNCED_PHONES || [];

  function saveProfiles(profiles) {
    try {
      localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
    } catch (_) {
      // Ignore storage quota errors cleanly
    }
  }

  function loadProfiles() {
    try {
      const raw = localStorage.getItem(PROFILES_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.master && Array.isArray(parsed.phones) && parsed.phones.length === 50) {
          return parsed;
        }
      }
    } catch (_) {
      // Fallback to seeded defaults
    }
    const seeded = {
      master: { ...defaultMaster },
      phones: defaultPhones.map(p => ({ ...p }))
    };
    saveProfiles(seeded);
    return seeded;
  }

  function loadHistory() {
    try {
      const raw = localStorage.getItem(AUDIT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {
      // Ignore invalid JSON
    }
    return [];
  }

  function saveHistory(list) {
    try {
      localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(0, 250)));
    } catch (_) {
      // Ignore storage quota errors cleanly
    }
  }

  let profiles = loadProfiles();
  let history = loadHistory();

  function notify(detail) {
    window.dispatchEvent(new CustomEvent("device-registry-changed", { detail: detail || {} }));
  }

  function getProfiles() {
    return profiles;
  }

  function getAllDevices() {
    return [profiles.master, ...profiles.phones];
  }

  function findDevice(id) {
    if (profiles.master.id === id) return profiles.master;
    return profiles.phones.find(p => p.id === id) || null;
  }

  function getHistory() {
    return history;
  }

  function pushAudit(device, field, oldValue, newValue) {
    history.unshift({
      id: Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      deviceId: device.id,
      deviceName: device.deviceNumber || device.label || device.id,
      field,
      oldValue,
      newValue,
      timestamp: new Date().toLocaleString()
    });
    saveHistory(history);
  }

  function updateField(deviceId, field, rawNewVal) {
    const dev = findDevice(deviceId);
    if (!dev || !["gmail", "imei", "ip"].includes(field)) return false;
    const nextVal = String(rawNewVal || "").trim();
    if (!nextVal || nextVal === dev[field]) return false;

    const oldVal = dev[field];
    dev[field] = nextVal;
    saveProfiles(profiles);
    pushAudit(dev, field, oldVal, nextVal);
    notify({ type: "update", deviceId, field, oldVal, newVal: nextVal });
    return true;
  }

  function updateDeviceProfile(deviceId, updates) {
    const dev = findDevice(deviceId);
    if (!dev || !updates) return 0;
    let changed = 0;
    ["gmail", "imei", "ip"].forEach(field => {
      if (typeof updates[field] === "string") {
        const nextVal = updates[field].trim();
        if (nextVal && nextVal !== dev[field]) {
          const oldVal = dev[field];
          dev[field] = nextVal;
          pushAudit(dev, field, oldVal, nextVal);
          changed++;
        }
      }
    });
    if (changed > 0) {
      saveProfiles(profiles);
      notify({ type: "profile-update", deviceId, changed });
    }
    return changed;
  }

  function generateNextIp(currentIp, seedOffset) {
    const pools = ["103.145.73", "103.163.19", "110.44.117", "27.34.69", "202.51.77"];
    const parts = String(currentIp || "103.145.72.100").split(".");
    const last = Number(parts[3]) || 100;
    const prefix = pools[(last + seedOffset) % pools.length];
    const nextHost = ((last + 7 + seedOffset) % 140) + 101;
    return prefix + "." + nextHost;
  }

  function rotateIp(targetId) {
    if (targetId && targetId !== "all") {
      const dev = findDevice(targetId);
      if (!dev) return false;
      const oldIp = dev.ip;
      const newIp = generateNextIp(oldIp, 3);
      if (oldIp === newIp) return false;
      dev.ip = newIp;
      saveProfiles(profiles);
      pushAudit(dev, "ip", oldIp, newIp);
      notify({ type: "ip-rotate", deviceId: targetId, oldIp, newIp });
      return true;
    }

    const all = getAllDevices();
    const used = new Set();
    all.forEach((dev, i) => {
      const oldIp = dev.ip;
      let candidate = generateNextIp(oldIp, i + 1);
      while (used.has(candidate) || candidate === oldIp) {
        const seg = candidate.split(".");
        candidate = seg[0] + "." + seg[1] + "." + seg[2] + "." + ((((Number(seg[3]) || 101) + 1) % 150) + 101);
      }
      used.add(candidate);
      dev.ip = candidate;
      pushAudit(dev, "ip", oldIp, candidate);
    });
    saveProfiles(profiles);
    notify({ type: "ip-rotate-all", count: all.length });
    return true;
  }

  function resetAll() {
    profiles = {
      master: { ...defaultMaster },
      phones: defaultPhones.map(p => ({ ...p }))
    };
    saveProfiles(profiles);
    pushAudit(profiles.master, "system", "Custom Profiles", "Default 51 Device Profiles");
    notify({ type: "reset" });
  }

  function clearHistory() {
    history = [];
    saveHistory(history);
    notify({ type: "history-cleared" });
  }

  window.addEventListener("storage", e => {
    if (e.key === PROFILES_KEY || e.key === AUDIT_KEY) {
      profiles = loadProfiles();
      history = loadHistory();
      notify({ type: "external-storage" });
    }
  });

  window.DeviceRegistry = {
    getProfiles,
    getAllDevices,
    findDevice,
    getHistory,
    updateField,
    updateDeviceProfile,
    rotateIp,
    resetAll,
    clearHistory
  };
})();
