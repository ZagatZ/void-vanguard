((VV) => {
  'use strict';

  const SAVE_KEY = 'void_vanguard_save_v1';

  function defaultSave() {
    return {
      version: 2,
      credits: 0,
      selectedShip: 'interceptor',
      unlockedShips: ['interceptor'],
      selectedArena: 'nebula',
      turboMode: false,
      selectedSkin: 'default',
      unlockedSkins: ['default'],
      completedMissions: [],
      upgrades: {
        maxHp: 0,
        maxShield: 0,
        damage: 0,
        cooldown: 0,
        speed: 0,
        greed: 0,
        rerolls: 0,
        magnet: 0,
      },
      stats: {
        bestTime: 0,
        maxLevel: 1,
        totalKills: 0,
        runsWon: 0,
        runsPlayed: 0,
        bossesKilled: 0,
        evolutionsTotal: 0,
      },
      settings: {
        volume: 0.65,
        muted: false,
        musicVolume: 0.42,
        musicMuted: false,
        haptics: true,
        screenShake: true,
        damageNumbers: true,
        aimMode: 'auto', // 'auto' | 'mouse'
      },
    };
  }

  let memoryFallback = null;
  let cached = null;

  function canUseLocalStorage() {
    try {
      return typeof localStorage !== 'undefined' && localStorage !== null;
    } catch {
      return false;
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function sanitize(raw) {
    const base = defaultSave();
    if (!raw || typeof raw !== 'object') return base;
    base.credits = Number.isFinite(raw.credits) ? Math.max(0, Math.floor(raw.credits)) : 0;
    if (Array.isArray(raw.unlockedShips)) {
      const valid = raw.unlockedShips.filter((id) => VV.config.SHIPS.some((s) => s.id === id));
      if (!valid.includes('interceptor')) valid.unshift('interceptor');
      base.unlockedShips = [...new Set(valid)];
    }
    if (typeof raw.selectedShip === 'string' && base.unlockedShips.includes(raw.selectedShip)) {
      base.selectedShip = raw.selectedShip;
    }
    if (typeof raw.selectedArena === 'string' && VV.config.ARENAS.some((a) => a.id === raw.selectedArena)) {
      base.selectedArena = raw.selectedArena;
    }
    base.turboMode = Boolean(raw.turboMode);
    if (Array.isArray(raw.unlockedSkins)) {
      const validSkins = raw.unlockedSkins.filter((id) => VV.config.SKINS.some((s) => s.id === id));
      if (!validSkins.includes('default')) validSkins.unshift('default');
      base.unlockedSkins = [...new Set(validSkins)];
    }
    if (typeof raw.selectedSkin === 'string' && base.unlockedSkins.includes(raw.selectedSkin)) {
      base.selectedSkin = raw.selectedSkin;
    }
    if (Array.isArray(raw.completedMissions)) {
      base.completedMissions = [...new Set(raw.completedMissions.filter((id) => VV.config.MISSIONS.some((m) => m.id === id)))];
    }
    if (raw.upgrades && typeof raw.upgrades === 'object') {
      for (const upg of VV.config.SHOP_UPGRADES) {
        const val = Number(raw.upgrades[upg.id] || 0);
        base.upgrades[upg.id] = Math.max(0, Math.min(upg.maxRank, Math.floor(Number.isFinite(val) ? val : 0)));
      }
    }
    if (raw.stats && typeof raw.stats === 'object') {
      base.stats.bestTime = Math.max(0, Number(raw.stats.bestTime) || 0);
      base.stats.maxLevel = Math.max(1, Math.floor(Number(raw.stats.maxLevel) || 1));
      base.stats.totalKills = Math.max(0, Math.floor(Number(raw.stats.totalKills) || 0));
      base.stats.runsWon = Math.max(0, Math.floor(Number(raw.stats.runsWon) || 0));
      base.stats.runsPlayed = Math.max(0, Math.floor(Number(raw.stats.runsPlayed) || 0));
      base.stats.bossesKilled = Math.max(0, Math.floor(Number(raw.stats.bossesKilled) || 0));
      base.stats.evolutionsTotal = Math.max(0, Math.floor(Number(raw.stats.evolutionsTotal) || 0));
    }
    if (raw.settings && typeof raw.settings === 'object') {
      const vol = Number(raw.settings.volume);
      base.settings.volume = Number.isFinite(vol) ? Math.max(0, Math.min(1, vol)) : 0.65;
      base.settings.muted = Boolean(raw.settings.muted);
      const mVol = Number(raw.settings.musicVolume);
      base.settings.musicVolume = Number.isFinite(mVol) ? Math.max(0, Math.min(1, mVol)) : 0.42;
      base.settings.musicMuted = Boolean(raw.settings.musicMuted);
      base.settings.haptics = raw.settings.haptics !== false;
      base.settings.screenShake = raw.settings.screenShake !== false;
      base.settings.damageNumbers = raw.settings.damageNumbers !== false;
      base.settings.aimMode = raw.settings.aimMode === 'mouse' ? 'mouse' : 'auto';
    }
    return base;
  }

  function load() {
    if (cached) return cached;
    try {
      const rawStr = canUseLocalStorage() ? localStorage.getItem(SAVE_KEY) : memoryFallback;
      cached = rawStr ? sanitize(JSON.parse(rawStr)) : defaultSave();
    } catch {
      cached = defaultSave();
    }
    return cached;
  }

  function save(data) {
    cached = sanitize(data || cached || defaultSave());
    const serialized = JSON.stringify(cached);
    try {
      if (canUseLocalStorage()) {
        localStorage.setItem(SAVE_KEY, serialized);
      } else {
        memoryFallback = serialized;
      }
    } catch {
      memoryFallback = serialized;
    }
    return cached;
  }

  function get() {
    return cached || load();
  }

  function getUpgradeCost(upgId, rankOverride) {
    const upg = VV.config.getUpgradeById(upgId);
    if (!upg) return Infinity;
    const rank = rankOverride !== undefined ? rankOverride : (get().upgrades[upgId] || 0);
    if (rank >= upg.maxRank) return Infinity;
    return upg.baseCost + rank * upg.costStep;
  }

  function buyUpgrade(upgId) {
    const data = get();
    const upg = VV.config.getUpgradeById(upgId);
    if (!upg) return { ok: false, reason: 'not_found' };
    const rank = data.upgrades[upgId] || 0;
    if (rank >= upg.maxRank) return { ok: false, reason: 'maxed' };
    const cost = getUpgradeCost(upgId, rank);
    if (data.credits < cost) return { ok: false, reason: 'no_credits' };
    data.credits -= cost;
    data.upgrades[upgId] = rank + 1;
    save(data);
    return { ok: true, rank: rank + 1, cost };
  }

  function refundAll() {
    const data = get();
    let refunded = 0;
    for (const upg of VV.config.SHOP_UPGRADES) {
      const rank = data.upgrades[upg.id] || 0;
      for (let r = 0; r < rank; r++) {
        refunded += getUpgradeCost(upg.id, r);
      }
      data.upgrades[upg.id] = 0;
    }
    data.credits += refunded;
    save(data);
    return refunded;
  }

  function unlockShip(shipId) {
    const data = get();
    const ship = VV.config.getShipById(shipId);
    if (!ship || ship.id !== shipId) return { ok: false, reason: 'not_found' };
    if (data.unlockedShips.includes(shipId)) {
      data.selectedShip = shipId;
      save(data);
      return { ok: true, alreadyUnlocked: true };
    }
    if (data.credits < ship.cost) return { ok: false, reason: 'no_credits' };
    data.credits -= ship.cost;
    data.unlockedShips.push(shipId);
    data.selectedShip = shipId;
    save(data);
    return { ok: true, cost: ship.cost };
  }

  function selectShip(shipId) {
    const data = get();
    if (!data.unlockedShips.includes(shipId)) return false;
    data.selectedShip = shipId;
    save(data);
    return true;
  }

  function selectArena(arenaId) {
    const data = get();
    if (!VV.config.ARENAS.some((a) => a.id === arenaId)) return false;
    data.selectedArena = arenaId;
    save(data);
    return true;
  }

  function setTurboMode(enabled) {
    const data = get();
    data.turboMode = Boolean(enabled);
    save(data);
    return data.turboMode;
  }

  function selectSkin(skinId) {
    const data = get();
    if (!data.unlockedSkins.includes(skinId)) return false;
    data.selectedSkin = skinId;
    save(data);
    return true;
  }

  function completeMission(missionId) {
    const data = get();
    const mission = VV.config.getMissionById(missionId);
    if (!mission) return { newlyCompleted: false, mission: null };
    if (data.completedMissions.includes(missionId)) return { newlyCompleted: false, mission };
    data.completedMissions.push(missionId);
    data.credits += mission.reward || 0;
    if (mission.skinId && !data.unlockedSkins.includes(mission.skinId)) {
      data.unlockedSkins.push(mission.skinId);
    }
    save(data);
    return { newlyCompleted: true, mission };
  }

  function recordBossKill() {
    const data = get();
    data.stats.bossesKilled += 1;
    save(data);
    return data.stats.bossesKilled;
  }

  function recordEvolution() {
    const data = get();
    data.stats.evolutionsTotal += 1;
    save(data);
    return data.stats.evolutionsTotal;
  }

  function addCredits(amount) {
    const data = get();
    const n = Math.max(0, Math.floor(amount || 0));
    data.credits += n;
    save(data);
    return data.credits;
  }

  function recordRun({ time, level, kills, credits, won, countedRun = true }) {
    const data = get();
    data.credits += Math.max(0, Math.floor(credits || 0));
    data.stats.bestTime = Math.max(data.stats.bestTime, time || 0);
    data.stats.maxLevel = Math.max(data.stats.maxLevel, Math.floor(level || 1));
    data.stats.totalKills += Math.max(0, Math.floor(kills || 0));
    if (won) data.stats.runsWon += 1;
    if (countedRun) data.stats.runsPlayed += 1;
    save(data);
    return clone(data.stats);
  }

  function updateSettings(partial) {
    const data = get();
    if (!partial || typeof partial !== 'object') return data.settings;
    if (partial.volume !== undefined) data.settings.volume = Math.max(0, Math.min(1, Number(partial.volume)));
    if (partial.muted !== undefined) data.settings.muted = Boolean(partial.muted);
    if (partial.musicVolume !== undefined) data.settings.musicVolume = Math.max(0, Math.min(1, Number(partial.musicVolume)));
    if (partial.musicMuted !== undefined) data.settings.musicMuted = Boolean(partial.musicMuted);
    if (partial.haptics !== undefined) data.settings.haptics = Boolean(partial.haptics);
    if (partial.screenShake !== undefined) data.settings.screenShake = Boolean(partial.screenShake);
    if (partial.damageNumbers !== undefined) data.settings.damageNumbers = Boolean(partial.damageNumbers);
    if (partial.aimMode === 'auto' || partial.aimMode === 'mouse') data.settings.aimMode = partial.aimMode;
    save(data);
    return clone(data.settings);
  }

  function resetAll() {
    cached = defaultSave();
    save(cached);
    return cached;
  }

  VV.storage = {
    SAVE_KEY,
    load,
    save,
    get,
    getUpgradeCost,
    buyUpgrade,
    refundAll,
    unlockShip,
    selectShip,
    selectArena,
    setTurboMode,
    selectSkin,
    completeMission,
    recordBossKill,
    recordEvolution,
    addCredits,
    recordRun,
    updateSettings,
    resetAll,
  };
})(globalThis.VV = globalThis.VV || {});
