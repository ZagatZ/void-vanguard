((VV) => {
  'use strict';

  class SpatialGrid {
    constructor(cellSize = 120) {
      this.cellSize = cellSize;
      this.buckets = new Map();
    }

    clear() {
      this.buckets.clear();
    }

    _key(cx, cy) {
      return `${cx},${cy}`;
    }

    insert(entity) {
      const cx = Math.floor(entity.x / this.cellSize);
      const cy = Math.floor(entity.y / this.cellSize);
      const k = this._key(cx, cy);
      let arr = this.buckets.get(k);
      if (!arr) { arr = []; this.buckets.set(k, arr); }
      arr.push(entity);
    }

    query(x, y, radius) {
      const r = Math.ceil(radius / this.cellSize);
      const cx = Math.floor(x / this.cellSize);
      const cy = Math.floor(y / this.cellSize);
      const out = [];
      for (let ox = -r; ox <= r; ox++) {
        for (let oy = -r; oy <= r; oy++) {
          const arr = this.buckets.get(this._key(cx + ox, cy + oy));
          if (arr) {
            for (let i = 0; i < arr.length; i++) out.push(arr[i]);
          }
        }
      }
      return out;
    }

    queryBox(minX, minY, maxX, maxY) {
      const x0 = Math.floor(minX / this.cellSize);
      const x1 = Math.floor(maxX / this.cellSize);
      const y0 = Math.floor(minY / this.cellSize);
      const y1 = Math.floor(maxY / this.cellSize);
      const out = [];
      for (let cx = x0; cx <= x1; cx++) {
        for (let cy = y0; cy <= y1; cy++) {
          const arr = this.buckets.get(this._key(cx, cy));
          if (arr) {
            for (let i = 0; i < arr.length; i++) out.push(arr[i]);
          }
        }
      }
      return out;
    }
  }

  class GameEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas ? canvas.getContext('2d') : null;
      this.viewW = 1280;
      this.viewH = 720;
      this.camZoom = 1;
      this.isTouchDevice = false;
      this.touchStick = {
        active: false, pointerId: null, originX: 0, originY: 0, curX: 0, curY: 0, vx: 0, vy: 0, maxR: 48,
      };
      this.particles = new VV.particles.ParticleSystem();
      this.grid = new SpatialGrid(VV.config.CONSTANTS.CELL_SIZE);

      this.mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'levelup' | 'chest' | 'relic' | 'merchant' | 'gameover'
      this.time = 0;
      this.camX = 0;
      this.camY = 0;
      this.shake = 0;
      this.slowMoTimer = 0;
      this.dangerFlash = 0;
      this.nextEnemyId = 0;

      this.keys = Object.create(null);
      this.mouseX = 640;
      this.mouseY = 360;

      this.ship = VV.config.getShipById('interceptor');
      this.arena = VV.config.getArenaById('nebula');
      this.skin = VV.config.getSkinById('default');
      this.threatLevel = 1;
      this.threatCfg = VV.config.getThreatConfig(1);
      this.dailyMode = false;
      this.dailyConfig = null;
      this.mutators = new Set();
      this.turboMode = false;
      this.blackHolePos = { x: 0, y: 0 };

      this.player = this._makeDefaultPlayer();
      this.playerTrail = [];
      this.stats = {};

      this.weapons = [];
      this.passives = [];
      this.relics = [];
      this.relicChoices = [];
      this.pendingRelicPicks = 0;
      this.weaponDamage = Object.create(null);
      this.enemies = [];
      this.projectiles = [];
      this.hazards = [];
      this.drones = [];
      this.omegaDrones = [];
      this.turrets = [];
      this.probes = [];
      this.enemyBullets = [];
      this.enemyLasers = [];
      this.enemyClouds = [];
      this.pickups = [];
      this.solarFlares = [];
      this.delayedActions = [];
      this.orbitalsView = null;
      this.supplyPod = null;
      this.merchantStation = null;
      this.merchantOffers = [];
      this.merchantTimer = 150;
      this.activeEvent = null;

      this.overdrive = 0;
      this.overdriveActiveTimer = 0;
      this.chimeraHitCounter = 0;
      this.chimeraUltCd = 0;

      this.comboCount = 0;
      this.comboTimer = 0;
      this.maxCombo = 0;
      this.comboMult = 1;

      this.bossWarningText = '';
      this.bossWarningTimer = 0;

      this.kills = 0;
      this.runCredits = 0;
      this.level = 1;
      this.xp = 0;
      this.xpToNext = VV.config.xpRequiredForLevel(1);
      this.pendingLevelUps = 0;
      this.rerollsLeft = 1;
      this.banishesLeft = VV.config.CONSTANTS.BASE_BANISHES;
      this.banishedIds = new Set();
      this.banishMode = false;
      this.currentChoices = [];
      this.lastChestRewards = [];

      this.dashResetKillCount = 0;
      this.critSiphonCd = 0;
      this.weaponFireCounter = 0;
      this.repulsorCd = 2.5;
      this.bhHorizonDmgCd = 0;
      this.runEvolutions = 0;
      this.runHullDamaged = false;

      this.toastText = '';
      this.toastTimer = 0;
      this.victoryEarned = false;
      this.endlessMode = false;
      this.runRecorded = false;
      this.recordedKills = 0;
      this.recordedCredits = 0;
      this.finalCredits = 0;
      this.spawnedBosses = { dreadnought: false, leviathan: false, singularity_core: false };
      this.spawnTimer = 0.5;
      this.eliteTimer = 65;
      this.nextEventTimer = VV.config.CONSTANTS.EVENT_FIRST;
      this.nextEndlessBossTimer = 240;

      this.onStateChange = null;
      this.recomputeStats();
    }

    _makeDefaultPlayer() {
      return {
        x: 0, y: 0, angle: 0, radius: VV.config.CONSTANTS.PLAYER_RADIUS,
        hp: 100, shield: 35, shieldDelayTimer: 0, hpInvuln: 0,
        dashTimer: 0, dashCd: 0, dashDirX: 1, dashDirY: 0,
        dashing: false, moving: false, cloudSlowTimer: 0,
      };
    }

    getActiveShipColors() {
      if (this.skin && this.skin.id !== 'default' && this.skin.color) {
        return { color: this.skin.color, secondary: this.skin.secondary || this.skin.color };
      }
      return { color: this.ship.color, secondary: this.ship.secondary || this.ship.color };
    }

    hasRelic(id) {
      return this.relics.includes(id);
    }

    triggerBossWarning(text, duration = 2.8) {
      this.bossWarningText = text;
      this.bossWarningTimer = duration;
    }

    resize(w, h) {
      const dpr = Math.min(2, (globalThis.devicePixelRatio || 1));
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      const minDim = Math.min(this.viewW, this.viewH);
      this.camZoom = minDim < 620 ? Math.max(0.62, minDim / 620) : 1;
      if (this.canvas) {
        this.canvas.width = Math.round(this.viewW * dpr);
        this.canvas.height = Math.round(this.viewH * dpr);
        this.canvas.style.width = `${this.viewW}px`;
        this.canvas.style.height = `${this.viewH}px`;
        if (this.ctx) this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    setTouchStick(active, originX = 0, originY = 0, curX = 0, curY = 0, pointerId = null) {
      const s = this.touchStick;
      if (!active) { s.active = false; s.pointerId = null; s.vx = 0; s.vy = 0; return; }
      s.active = true;
      s.pointerId = pointerId;
      let ox = originX;
      let oy = originY;
      let dx = curX - ox;
      let dy = curY - oy;
      let dist = Math.hypot(dx, dy);
      if (dist > s.maxR + 14) {
        const ux = dx / dist;
        const uy = dy / dist;
        ox = curX - ux * s.maxR;
        oy = curY - uy * s.maxR;
        dx = curX - ox;
        dy = curY - oy;
        dist = Math.hypot(dx, dy);
      }
      s.originX = ox; s.originY = oy; s.curX = curX; s.curY = curY;
      if (dist < 6) { s.vx = 0; s.vy = 0; }
      else {
        const mag = dist < 18 ? (0.45 + 0.55 * ((dist - 6) / 12)) : 1;
        s.vx = (dx / dist) * mag;
        s.vy = (dy / dist) * mag;
      }
    }

    clearKeys() {
      for (const k of Object.keys(this.keys)) this.keys[k] = false;
      this.setTouchStick(false);
    }

    setKey(code, pressed) {
      this.keys[code] = Boolean(pressed);
      if (pressed && (code === 'Space' || code === 'ShiftLeft' || code === 'ShiftRight') && this.mode === 'playing') {
        this.tryDash();
      }
    }

    addShake(amount) {
      if (VV.storage && !VV.storage.get().settings.screenShake) return;
      this.shake = Math.min(12, Math.max(this.shake, amount));
    }

    showToast(text, duration = 2.4) {
      this.toastText = text;
      this.toastTimer = duration;
    }

    getWeaponSlot(id) {
      return this.weapons.find((w) => w.id === id) || null;
    }

    getPassiveSlot(id) {
      return this.passives.find((p) => p.id === id) || null;
    }

    _updateComboMult() {
      const c = this.comboCount;
      if (c >= 150) this.comboMult = 5;
      else if (c >= 80) this.comboMult = 3;
      else if (c >= 40) this.comboMult = 2;
      else if (c >= 15) this.comboMult = 1.5;
      else this.comboMult = 1;
    }

    recomputeStats() {
      const save = VV.storage.get();
      const u = save.upgrades;
      const ship = this.ship;

      const pLvl = (id) => {
        const s = this.getPassiveSlot(id);
        return s ? s.level : 0;
      };

      const oc = pLvl('overclock_reactor');
      const rb = pLvl('replication_battery');
      const al = pLvl('amp_lenses');
      const dm = pLvl('dark_magnet');
      const rs = pLvl('regen_shield');
      const it = pLvl('ion_thrusters');
      const cc = pLvl('crit_core');
      const ra = pLvl('reactive_armor');

      const hasOverload = this.hasRelic('overload_core');
      const hasMidas = this.hasRelic('midas_reactor');
      const arenaCredit = this.arena ? this.arena.creditMult : 1.0;
      const thrCredit = this.threatCfg ? this.threatCfg.creditMult : 1.0;

      const glassCannon = this.mutators.has('glass_cannon');
      const noShield = this.mutators.has('no_shield');
      const hyperSpeed = this.mutators.has('hyper_speed');
      const critOver = this.mutators.has('crit_overload');
      const swarmSurge = this.mutators.has('swarm_surge');

      const maxHp = Math.max(25, Math.round((ship.hp + u.maxHp * 15 + ra * 25) * (glassCannon ? 0.6 : 1)));
      const maxShield = noShield ? 0 : Math.max(10, Math.round((ship.shield + u.maxShield * 12 + rs * 25) * (hasOverload ? 0.85 : 1)));
      const mutDmg = (glassCannon ? 1.65 : 1) * (noShield ? 1.45 : 1);
      const dmgMult = (1 + u.damage * 0.07) * (1 + rb * 0.08) * (hasOverload ? 1.3 : 1) * mutDmg;
      const cdMult = Math.max(0.35, (1 - u.cooldown * 0.05) * Math.pow(0.9, oc));
      const areaMult = (1 + al * 0.16) * (hasOverload ? 1.2 : 1);
      const extraProjectiles = (rb >= 1 ? 1 : 0) + (rb >= 3 ? 1 : 0) + (rb >= 5 ? 1 : 0);
      const speedMult = (1 + u.speed * 0.05) * (1 + it * 0.1) * (hyperSpeed ? 1.3 : 1);
      const moveSpeed = ship.speed * speedMult;
      const dashCooldown = Math.max(0.55, VV.config.CONSTANTS.DASH_COOLDOWN * ship.dashCdMult * Math.pow(0.88, it));
      const magnetRadius = VV.config.CONSTANTS.BASE_MAGNET_RADIUS * (1 + u.magnet * 0.2) * (1 + dm * 0.45);
      const xpMult = (1 + u.greed * 0.1) * (1 + dm * 0.08) * (this.turboMode ? 1.55 : 1) * (noShield ? 1.5 : 1);
      const creditMult = (1 + u.greed * 0.1) * arenaCredit * thrCredit * (hasMidas ? 1.4 : 1) * (swarmSurge ? 1.5 : 1);
      const critChance = Math.min(0.95, ship.critChance + cc * 0.09 + (critOver ? 0.3 : 0));
      const critMult = 1.65 + cc * 0.2 + (critOver ? 0.4 : 0);
      const damageTakenMult = Math.max(0.45, ship.damageTakenMult * Math.pow(0.94, ra));
      const shieldRegenMult = ship.shieldRegenMult * (1 + rs * 0.18);

      this.stats = {
        maxHp, maxShield, dmgMult, cdMult, areaMult, extraProjectiles, moveSpeed,
        dashCooldown, magnetRadius, xpMult, creditMult, critChance, critMult,
        damageTakenMult, shieldRegenMult, reactiveArmorLv: ra,
      };

      if (this.player.hp > maxHp) this.player.hp = maxHp;
      if (this.player.shield > maxShield) this.player.shield = maxShield;
    }

    _syncMusicMode() {
      if (!VV.audio || !VV.audio.setMusicMode) return;
      if (this.mode === 'menu' || this.mode === 'gameover') VV.audio.setMusicMode('menu');
      else if (this.mode === 'paused' || this.mode === 'levelup' || this.mode === 'chest' || this.mode === 'relic' || this.mode === 'merchant') {
        VV.audio.setMusicMode('paused');
      } else if (this.enemies.some((e) => e.isBoss)) VV.audio.setMusicMode('boss');
      else VV.audio.setMusicMode('playing');
    }

    startRun(shipId, opts = {}) {
      const save = VV.storage.get();
      if (opts.daily) {
        const dc = VV.config.getDailyChallenge();
        this.dailyMode = true;
        this.dailyConfig = dc;
        this.mutators = new Set(dc.mutators);
        this.ship = VV.config.getShipById(dc.shipId);
        this.arena = VV.config.getArenaById(dc.arenaId);
        this.turboMode = true;
        this.threatLevel = dc.threatLevel;
      } else {
        this.dailyMode = false;
        this.dailyConfig = null;
        this.mutators = new Set(opts.mutators || []);
        this.ship = VV.config.getShipById(shipId || save.selectedShip);
        this.arena = VV.config.getArenaById(opts.arenaId || save.selectedArena);
        this.turboMode = opts.turboMode !== undefined ? Boolean(opts.turboMode) : Boolean(save.turboMode);
        this.threatLevel = opts.threatLevel !== undefined ? opts.threatLevel : (save.selectedThreat || 1);
      }
      this.threatCfg = VV.config.getThreatConfig(this.threatLevel);
      this.skin = VV.config.getSkinById(opts.skinId || save.selectedSkin);
      this.clearKeys();
      this.particles.clear();
      this.particles.initSprites();

      this.mode = 'playing';
      this.time = 0;
      this.camX = 0;
      this.camY = 0;
      this.shake = 0;
      this.slowMoTimer = 0;
      this.dangerFlash = 0;
      this.nextEnemyId = 0;

      this.weapons = [];
      this.passives = [];
      this.relics = [];
      this.relicChoices = [];
      this.pendingRelicPicks = 0;
      this.weaponDamage = Object.create(null);
      this.enemies = [];
      this.projectiles = [];
      this.hazards = [];
      this.drones = [];
      this.omegaDrones = [];
      this.turrets = [];
      this.probes = [];
      this.enemyBullets = [];
      this.enemyLasers = [];
      this.enemyClouds = [];
      this.pickups = [];
      this.solarFlares = [];
      this.delayedActions = [];
      this.orbitalsView = null;
      this.supplyPod = null;
      this.merchantStation = null;
      this.merchantOffers = [];
      this.merchantTimer = this.turboMode ? 80 : 155;
      this.activeEvent = null;
      this.playerTrail = [];

      this.overdrive = 0;
      this.overdriveActiveTimer = 0;
      this.chimeraHitCounter = 0;
      this.chimeraUltCd = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.maxCombo = 0;
      this.comboMult = 1;
      this.bossWarningText = '';
      this.bossWarningTimer = 0;

      this.player = this._makeDefaultPlayer();
      if (this.arena.blackHole) {
        this.player.x = 220;
        this.player.y = 0;
        this.camX = 220;
      }
      this.recomputeStats();
      this.player.hp = this.stats.maxHp;
      this.player.shield = this.stats.maxShield;

      this.addWeapon(this.ship.startWeapon);

      this.kills = 0;
      this.runCredits = 0;
      this.level = 1;
      this.xp = 0;
      this.xpToNext = VV.config.xpRequiredForLevel(1);
      this.pendingLevelUps = 0;
      this.rerollsLeft = VV.config.CONSTANTS.BASE_REROLLS + (save.upgrades.rerolls || 0);
      this.banishesLeft = VV.config.CONSTANTS.BASE_BANISHES;
      this.banishedIds = new Set();
      this.banishMode = false;
      this.currentChoices = [];
      this.lastChestRewards = [];

      this.dashResetKillCount = 0;
      this.critSiphonCd = 0;
      this.weaponFireCounter = 0;
      this.repulsorCd = 2.5;
      this.bhHorizonDmgCd = 0;
      this.runEvolutions = 0;
      this.runHullDamaged = false;

      this.victoryEarned = false;
      this.endlessMode = false;
      this.runRecorded = false;
      this.recordedKills = 0;
      this.recordedCredits = 0;
      this.finalCredits = 0;
      this.spawnedBosses = { dreadnought: false, leviathan: false, singularity_core: false };
      this.spawnTimer = 0.25;
      this.eliteTimer = this.turboMode ? 32 : 70;
      this.nextEventTimer = this.mutators.has('storm_front')
        ? 22
        : (this.turboMode ? VV.config.CONSTANTS.TURBO_EVENT_FIRST : VV.config.CONSTANTS.EVENT_FIRST);
      this.nextEndlessBossTimer = this.turboMode ? 130 : 210;

      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        VV.enemies.spawnEnemy(this, 'void_parasite', this.player.x + Math.cos(a) * 320, this.player.y + Math.sin(a) * 320);
      }

      const tag = this.dailyMode
        ? '★ DESAFÍO DIARIO'
        : `${this.arena.shortName.toUpperCase()}${this.turboMode ? ' · TURBO' : ''} · P${this.threatLevel}`;
      this.showToast(`DESPEGANDO: ${tag}`, 2.5);
      VV.audio.play('unlock');
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('playing');
    }

    addWeapon(id) {
      const existing = this.getWeaponSlot(id);
      if (existing) {
        if (existing.level < 5) existing.level += 1;
        return existing;
      }
      if (this.weapons.length >= VV.config.CONSTANTS.MAX_WEAPONS) return null;
      const slot = { id, level: 1, evolved: false, cooldown: 0.08, state: null };
      this.weapons.push(slot);
      this.weaponDamage[id] = this.weaponDamage[id] || 0;
      return slot;
    }

    addPassive(id) {
      const prevHp = this.stats.maxHp || 0;
      const prevSh = this.stats.maxShield || 0;
      const existing = this.getPassiveSlot(id);
      if (existing) {
        if (existing.level < 5) existing.level += 1;
      } else {
        if (this.passives.length >= VV.config.CONSTANTS.MAX_PASSIVES) return null;
        this.passives.push({ id, level: 1 });
      }
      this.recomputeStats();
      if (this.stats.maxHp > prevHp) this.player.hp += this.stats.maxHp - prevHp;
      if (this.stats.maxShield > prevSh) this.player.shield += this.stats.maxShield - prevSh;
      return true;
    }

    addRelic(id) {
      if (this.relics.includes(id)) return false;
      const def = VV.config.getRelicById(id);
      if (!def) return false;
      this.relics.push(id);
      this.recomputeStats();
      this.showToast(`✦ RELIQUIA: ${def.name.toUpperCase()}`, 3.0);
      VV.audio.play('evolution');
      return true;
    }

    tryOverdrive() {
      if (this.mode !== 'playing' || this.overdrive < 100 || this.overdriveActiveTimer > 0) return false;
      this.overdrive = 0;
      this.overdriveActiveTimer = 6.0;
      VV.audio.play('evolution');
      VV.audio.vibrate([35, 25, 60]);
      this.addShake(7);
      const colors = this.getActiveShipColors();
      this.particles.ring(this.player.x, this.player.y, 240, '#fde047', 0.65, 6);
      this.showToast(`⚡ OVERDRIVE: ${this.ship.ultName.toUpperCase()}!`, 2.6);

      if (this.ship.id === 'bastion') {
        this.player.shield = this.stats.maxShield;
      } else if (this.ship.id === 'carrier') {
        this.omegaDrones = [];
        for (let i = 0; i < 6; i++) {
          const a = (i / 6) * Math.PI * 2;
          this.omegaDrones.push({
            x: this.player.x + Math.cos(a) * 65,
            y: this.player.y + Math.sin(a) * 65,
            angle: a,
            fireCd: 0.1 + i * 0.05,
            life: 6.0,
          });
        }
      } else if (this.ship.id === 'specter') {
        for (let i = 0; i < 3; i++) {
          const a = (i / 3) * Math.PI * 2;
          this.hazards.push({
            kind: 'quasar',
            weaponId: 'specter_ult',
            x: this.player.x + Math.cos(a) * 180,
            y: this.player.y + Math.sin(a) * 180,
            radius: 145 * this.stats.areaMult,
            pullStrength: 210,
            dotDmg: 35 * this.stats.dmgMult,
            implosionDmg: 170 * this.stats.dmgMult,
            life: 3.4,
            maxLife: 3.4,
            tickTimer: 0.2,
            gammaAngle: a,
            color: '#c084fc',
          });
        }
      } else if (this.ship.id === 'valkyrie') {
        this.player.dashCd = 0;
      } else {
        void colors;
      }
      return true;
    }

    evolveWeapon(weaponId) {
      const slot = this.getWeaponSlot(weaponId);
      const def = VV.weapons.getWeaponDef(weaponId);
      if (!slot || !def || !def.evolutionId || slot.evolved) return null;
      slot.evolved = true;
      slot.level = 6;
      this.runEvolutions += 1;
      VV.storage.recordEvolution();
      const evoDef = VV.weapons.getEvolutionDef(def.evolutionId);
      this.particles.ring(this.player.x, this.player.y, 195, evoDef.color, 0.65, 5);
      this.particles.shatter(this.player.x, this.player.y, 32, evoDef.color, 12);
      VV.audio.play('evolution');
      VV.audio.vibrate([30, 30, 50]);
      this.showToast(`★ EVOLUCIÓN: ${evoDef.name.toUpperCase()}`, 3.4);
      this.checkMissions(false);
      return evoDef;
    }

    getAvailableEvolutions() {
      const out = [];
      for (const slot of this.weapons) {
        if (slot.level === 5 && !slot.evolved) {
          const def = VV.weapons.getWeaponDef(slot.id);
          if (def && def.passiveSynergy && def.evolutionId) {
            const pas = this.getPassiveSlot(def.passiveSynergy);
            if (pas && pas.level >= 1) {
              out.push({ weaponSlot: slot, weaponDef: def, evoDef: VV.weapons.getEvolutionDef(def.evolutionId) });
            }
          }
        }
      }
      return out;
    }

    checkMissions(endedWon = false) {
      const save = VV.storage.get();
      const notify = (res) => {
        if (res && res.newlyCompleted) {
          this.showToast(`🏆 LOGRO: ${res.mission.name.toUpperCase()} (+${res.mission.reward} CR)`, 3.4);
        }
      };
      if (this.runEvolutions >= 1 || save.stats.evolutionsTotal >= 1) notify(VV.storage.completeMission('first_evo'));
      if (this.runEvolutions >= 3) notify(VV.storage.completeMission('evo_master'));
      if (save.stats.bossesKilled >= 1) notify(VV.storage.completeMission('boss_slayer'));
      if (this.level >= 15 || save.stats.maxLevel >= 15) notify(VV.storage.completeMission('level_15'));
      if (this.arena.id === 'black_hole' && this.time >= 180) notify(VV.storage.completeMission('blackhole_survive'));
      if (save.stats.totalKills + Math.max(0, this.kills - (this.recordedKills || 0)) >= 200) {
        notify(VV.storage.completeMission('hunter_200'));
      }
      if (endedWon) {
        notify(VV.storage.completeMission('first_win'));
        if (this.turboMode) notify(VV.storage.completeMission('turbo_win'));
        if (this.threatLevel >= 3) notify(VV.storage.completeMission('threat_3'));
        if (this.dailyMode) notify(VV.storage.completeMission('daily_clear'));
      }
    }

    getAimAngle() {
      const mode = VV.storage.get().settings.aimMode;
      if (mode === 'mouse') {
        const zoom = this.camZoom || 1;
        const wx = (this.mouseX - this.viewW * 0.5) / zoom + this.camX;
        const wy = (this.mouseY - this.viewH * 0.5) / zoom + this.camY;
        return Math.atan2(wy - this.player.y, wx - this.player.x);
      }
      const target = this.findNearestEnemy(this.player.x, this.player.y, 680);
      if (target) return Math.atan2(target.y - this.player.y, target.x - this.player.x);
      return this.player.angle;
    }

    tryDash() {
      const p = this.player;
      if (p.dashCd > 0 || p.dashing) return false;
      const move = this._getMoveVector();
      let dx = move.x;
      let dy = move.y;
      if (dx === 0 && dy === 0) {
        dx = Math.cos(p.angle);
        dy = Math.sin(p.angle);
      }
      const colors = this.getActiveShipColors();
      const valkUlt = this.ship.id === 'valkyrie' && this.overdriveActiveTimer > 0;
      p.dashDirX = dx;
      p.dashDirY = dy;
      p.dashing = true;
      p.dashTimer = VV.config.CONSTANTS.DASH_DURATION * this.ship.dashDistMult;
      p.dashCd = valkUlt ? 0.25 : this.stats.dashCooldown;
      p.hpInvuln = Math.max(p.hpInvuln, VV.config.CONSTANTS.DASH_IFRAMES);
      VV.audio.play('dash');
      VV.audio.vibrate(25);
      this.particles.ring(p.x, p.y, 44, colors.color, 0.24, 2.5);
      VV.weapons.onPlayerDash(this, p.x, p.y, Math.atan2(dy, dx));

      // Valkyrie piercing dash lance line
      if (this.ship.pierceDash) {
        const dashLen = this.stats.moveSpeed * VV.config.CONSTANTS.DASH_SPEED_MULT * p.dashTimer + 60;
        const x2 = p.x + dx * dashLen;
        const y2 = p.y + dy * dashLen;
        const dmg = (valkUlt ? 220 : 95) * this.stats.dmgMult;
        this.particles.beam(p.x, p.y, x2, y2, valkUlt ? '#fde047' : '#f43f5e', valkUlt ? 18 : 10, 0.26, false);
        const killsBefore = this.kills;
        const targets = this.queryEnemies((p.x + x2) * 0.5, (p.y + y2) * 0.5, dashLen * 0.65 + 40);
        for (const e of targets) {
          const lx = x2 - p.x;
          const ly = y2 - p.y;
          const lenSq = lx * lx + ly * ly || 1;
          const t = Math.max(0, Math.min(1, ((e.x - p.x) * lx + (e.y - p.y) * ly) / lenSq));
          const cx = p.x + t * lx;
          const cy = p.y + t * ly;
          if (Math.hypot(e.x - cx, e.y - cy) <= e.radius + (valkUlt ? 34 : 24)) {
            this.damageEnemy(e, dmg, 'valkyrie_dash', { piercing: true, hitX: e.x, hitY: e.y });
          }
        }
        const killsMade = this.kills - killsBefore;
        if (killsMade > 0 && !valkUlt) {
          p.dashCd = Math.max(0.2, p.dashCd - killsMade * 0.35);
        }
      }

      if (this.ship.voidDashBlast) {
        const r = 135 * this.stats.areaMult;
        const dmg = 42 * this.stats.dmgMult;
        this.particles.ring(p.x, p.y, r, '#a855f7', 0.42, 4.5);
        this.particles.burst(p.x, p.y, '#a855f7', 16, 190, 3.6, 0.36);
        const targets = this.queryEnemies(p.x, p.y, r + 30);
        for (const e of targets) {
          if (Math.hypot(e.x - p.x, e.y - p.y) <= r + e.radius) {
            this.damageEnemy(e, dmg, 'void_dash', { piercing: true, hitX: e.x, hitY: e.y });
            e.slowTimer = Math.max(e.slowTimer || 0, 2.2);
          }
        }
        VV.audio.play('emp');
      }
      return true;
    }

    _getMoveVector() {
      let x = 0;
      let y = 0;
      if (this.keys.KeyW || this.keys.ArrowUp) y -= 1;
      if (this.keys.KeyS || this.keys.ArrowDown) y += 1;
      if (this.keys.KeyA || this.keys.ArrowLeft) x -= 1;
      if (this.keys.KeyD || this.keys.ArrowRight) x += 1;
      const len = Math.hypot(x, y);
      if (len > 0) return { x: x / len, y: y / len };
      if (this.touchStick.active && (this.touchStick.vx !== 0 || this.touchStick.vy !== 0)) {
        return { x: this.touchStick.vx, y: this.touchStick.vy };
      }
      return { x: 0, y: 0 };
    }

    rebuildGrid() {
      this.grid.clear();
      for (let i = 0; i < this.enemies.length; i++) this.grid.insert(this.enemies[i]);
    }

    queryEnemies(x, y, radius) {
      const raw = this.grid.query(x, y, radius);
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.isBoss && !raw.includes(e)) raw.push(e);
      }
      return raw;
    }

    collectHitTargetsInBox(minX, minY, maxX, maxY) {
      const raw = this.grid.queryBox(minX, minY, maxX, maxY);
      const targets = [];
      for (let i = 0; i < raw.length; i++) {
        const e = raw[i];
        targets.push({ enemy: e, x: e.x, y: e.y, radius: e.radius, isSegment: false, boss: e.isBoss ? e : null });
      }
      for (let i = 0; i < this.enemies.length; i++) {
        const e = this.enemies[i];
        if (e.isBoss && e.segments) {
          for (let s = 1; s < e.segments.length; s++) {
            const seg = e.segments[s];
            if (seg.x + seg.radius >= minX && seg.x - seg.radius <= maxX && seg.y + seg.radius >= minY && seg.y - seg.radius <= maxY) {
              targets.push({ enemy: e, x: seg.x, y: seg.y, radius: seg.radius, isSegment: true, boss: e });
            }
          }
        }
      }
      return targets;
    }

    findNearestEnemy(x, y, maxRange = 600, excludeSet = null) {
      const candidates = this.grid.query(x, y, maxRange);
      let best = null;
      let bestDSq = maxRange * maxRange;
      for (let i = 0; i < candidates.length; i++) {
        const e = candidates[i];
        if (excludeSet && excludeSet.has(e)) continue;
        const dx = e.x - x;
        const dy = e.y - y;
        const dSq = dx * dx + dy * dy;
        if (dSq < bestDSq) { bestDSq = dSq; best = e; }
      }
      return best;
    }

    findRandomEnemyNear(x, y, maxRange = 420) {
      const candidates = this.grid.query(x, y, maxRange).filter((e) => Math.hypot(e.x - x, e.y - y) <= maxRange);
      if (candidates.length === 0) return null;
      return candidates[Math.floor(Math.random() * candidates.length)];
    }

    damageEnemy(enemy, rawAmount, weaponId = 'plasma_twin', opts = {}) {
      if (!enemy || enemy.hp <= 0) return;
      let amount = rawAmount;

      // Chimera shield-to-damage bonus: +1% dmg per 2 current shield
      if (this.ship.shieldVolt && this.player.shield > 0) {
        amount *= 1 + Math.floor(this.player.shield / 2) * 0.01;
      }

      if (enemy.type === 'shield_cruiser' && !opts.piercing && opts.hitAngle !== undefined) {
        const incomingFrom = opts.hitAngle + Math.PI;
        let diff = incomingFrom - enemy.angle;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        if (Math.abs(diff) <= Math.PI / 3) {
          amount *= 0.25;
          this.particles.burst(opts.hitX || enemy.x, opts.hitY || enemy.y, '#00f5ff', 3, 110, 2, 0.16);
        }
      }

      const guaranteedCrit = this.overdriveActiveTimer > 0 && this.ship.id === 'interceptor';
      const critChance = guaranteedCrit ? 1.0 : (this.stats.critChance + (opts.critBonus || 0));
      const isCrit = Math.random() < critChance;
      if (isCrit) {
        amount *= this.stats.critMult;
        if (this.hasRelic('crit_siphon') && this.critSiphonCd <= 0 && this.player.shield < this.stats.maxShield) {
          this.critSiphonCd = 0.15;
          this.player.shield = Math.min(this.stats.maxShield, this.player.shield + 2);
        }
      }
      const finalDmg = Math.max(1, Math.round(amount));

      enemy.hp -= finalDmg;
      enemy.flashTimer = 0.08;
      if (opts.knockX || opts.knockY) {
        const resist = enemy.isBoss ? 0.04 : (enemy.elite ? 0.25 : 1);
        enemy.knockVx += (opts.knockX || 0) * resist;
        enemy.knockVy += (opts.knockY || 0) * resist;
      }

      if (weaponId && weaponId !== 'solar_storm') {
        this.weaponDamage[weaponId] = (this.weaponDamage[weaponId] || 0) + finalDmg;
      }

      this.particles.dmgText(
        opts.hitX !== undefined ? opts.hitX : enemy.x,
        opts.hitY !== undefined ? opts.hitY : enemy.y,
        finalDmg,
        isCrit ? '#fde047' : '#e2f5ff',
        isCrit,
        enemy.isBoss ? 1.1 : 1
      );

      // Chimera passive: every 4th hit triggers an extra lightning chain arc!
      if (this.ship.shieldVolt && weaponId !== 'chimera_arc') {
        this.chimeraHitCounter += 1;
        if (this.chimeraHitCounter % 4 === 0) {
          const near = this.findNearestEnemy(enemy.x, enemy.y, 175, new Set([enemy]));
          if (near) {
            this.particles.beam(enemy.x, enemy.y, near.x, near.y, '#c084fc', 3, 0.15, true);
            this.damageEnemy(near, Math.max(8, finalDmg * 0.55), 'chimera_arc', { piercing: true, hitX: near.x, hitY: near.y });
          }
        }
      }

      if (enemy.hp <= 0) this.killEnemy(enemy);
    }

    killEnemy(enemy) {
      const idx = this.enemies.indexOf(enemy);
      if (idx === -1) return;
      this.enemies.splice(idx, 1);
      this.kills += 1;

      // Combo streak & Overdrive charge
      this.comboCount += 1;
      this.comboTimer = 3.2;
      if (this.comboCount > this.maxCombo) this.maxCombo = this.comboCount;
      this._updateComboMult();

      if (this.overdriveActiveTimer <= 0) {
        const gain = enemy.isBoss ? 40 : (enemy.elite ? 12 : 2.6);
        this.overdrive = Math.min(100, this.overdrive + gain);
      }

      if (this.hasRelic('phase_reset') && this.player.dashCd > 0) {
        this.dashResetKillCount += 1;
        if (this.dashResetKillCount >= 6) {
          this.dashResetKillCount = 0;
          this.player.dashCd = 0;
          this.particles.ring(this.player.x, this.player.y, 48, '#00f5ff', 0.24, 2.2);
        }
      }

      this.particles.burst(
        enemy.x, enemy.y, enemy.color,
        enemy.isBoss ? 36 : (enemy.elite ? 18 : 8),
        enemy.isBoss ? 290 : 150,
        enemy.isBoss ? 5 : 3.2,
        enemy.isBoss ? 0.65 : 0.34
      );
      if (enemy.isBoss || enemy.elite || (enemy.type === 'asteroid' && !enemy.isMini)) {
        this.particles.shatter(enemy.x, enemy.y, enemy.radius, enemy.color, enemy.isBoss ? 18 : (enemy.elite ? 11 : 7));
      }
      if (enemy.isBoss || enemy.elite) {
        this.particles.ring(enemy.x, enemy.y, enemy.isBoss ? 210 : 75, enemy.color, 0.45, 4);
        this.addShake(enemy.isBoss ? 9 : 4);
        VV.audio.play('explosionBig');
      } else {
        VV.audio.play('explosion');
      }

      if (enemy.type === 'asteroid' && !enemy.isMini) {
        const pieces = 2 + (Math.random() < 0.45 ? 1 : 0);
        for (let i = 0; i < pieces; i++) {
          const a = (i / pieces) * Math.PI * 2 + Math.random() * 0.6;
          VV.enemies.spawnEnemy(this, 'asteroid', enemy.x + Math.cos(a) * 14, enemy.y + Math.sin(a) * 14, {
            isMini: true, golden: enemy.golden,
          });
        }
        if (Math.random() < (enemy.golden ? 0.65 : 0.16)) this.spawnPickup(enemy.x + 10, enemy.y, 'heal', 22);
        if (enemy.golden || Math.random() < 0.35) this.spawnPickup(enemy.x - 10, enemy.y, 'credit', enemy.golden ? 14 : 6);
      }

      this.spawnPickup(enemy.x, enemy.y, 'xp', enemy.xp);

      if (enemy.isBoss) {
        this.slowMoTimer = 0.45;
        VV.audio.vibrate([40, 35, 65]);
        VV.storage.recordBossKill();
        this.checkMissions(false);
        this.runCredits += Math.round(enemy.credits * this.stats.creditMult * this.comboMult * 0.5 + enemy.credits * this.stats.creditMult * 0.5);
        this.spawnPickup(enemy.x, enemy.y, 'chest', 1);
        if ((enemy.type === 'dreadnought' || enemy.type === 'leviathan') && this.getAvailableRelicChoices(false).length > 0) {
          this.pendingRelicPicks += 1;
        }
        if (enemy.type === 'singularity_core' && !this.victoryEarned) {
          this.victoryEarned = true;
          this.triggerGameOver(true);
        }
      } else if (enemy.elite) {
        this.runCredits += Math.round(enemy.credits * this.stats.creditMult);
        if (Math.random() < 0.48) this.spawnPickup(enemy.x + 18, enemy.y, 'chest', 1);
        else this.spawnPickup(enemy.x + 18, enemy.y, 'credit', 20);
      } else {
        const r = Math.random();
        if (r < 0.012) this.spawnPickup(enemy.x + 8, enemy.y, 'heal', 20);
        else if (r < 0.017) this.spawnPickup(enemy.x + 8, enemy.y, 'magnet', 1);
        else if (r < 0.020) this.spawnPickup(enemy.x + 8, enemy.y, 'nova', 1);
        else if (r < 0.08) this.spawnPickup(enemy.x + 8, enemy.y, 'credit', Math.max(1, enemy.credits));
      }
    }

    damagePlayer(amount) {
      const p = this.player;
      if (p.hpInvuln > 0 || p.dashing || this.mode !== 'playing') return;
      // Bastion Overdrive grants total invulnerability!
      if (this.overdriveActiveTimer > 0 && this.ship.id === 'bastion') return;

      const dmg = Math.max(1, Math.round(amount * this.stats.damageTakenMult));
      p.shieldDelayTimer = VV.config.CONSTANTS.SHIELD_REGEN_DELAY;

      let remaining = dmg;
      if (p.shield > 0) {
        const absorbed = Math.min(p.shield, remaining);
        p.shield -= absorbed;
        remaining -= absorbed;
        if (p.shield <= 0 && absorbed > 0) {
          this.dangerFlash = Math.max(this.dangerFlash, 0.55);
          VV.audio.play('shieldBreak');
          VV.audio.vibrate([45, 25, 45]);
          this.particles.ring(p.x, p.y, 70, '#00f5ff', 0.35, 4);
        } else {
          VV.audio.play('shieldHit');
        }
      }

      if (remaining > 0) {
        p.hp -= remaining;
        this.runHullDamaged = true;
        this.dangerFlash = 0.7;
        // Hull hit resets combo streak!
        this.comboCount = 0;
        this.comboTimer = 0;
        this.comboMult = 1;

        p.hpInvuln = VV.config.CONSTANTS.HP_IFRAMES;
        this.addShake(6.5);
        this.particles.burst(p.x, p.y, '#ff3b7f', 12, 160, 3.4, 0.3);
        VV.audio.play('hullHit');
        VV.audio.vibrate(50);

        if (this.stats.reactiveArmorLv > 0) {
          const lv = this.stats.reactiveArmorLv;
          const r = 140 + lv * 22;
          const novaDmg = (35 + lv * 25) * this.stats.dmgMult;
          this.particles.ring(p.x, p.y, r, '#ff3b7f', 0.36, 4);
          const targets = this.queryEnemies(p.x, p.y, r + 30);
          for (const e of targets) {
            const d = Math.hypot(e.x - p.x, e.y - p.y);
            if (d <= r + e.radius) {
              this.damageEnemy(e, novaDmg, 'reactive_armor', {
                piercing: true,
                knockX: d > 1 ? ((e.x - p.x) / d) * 260 : 200,
                knockY: d > 1 ? ((e.y - p.y) / d) * 260 : 0,
              });
            }
          }
        }
      } else {
        p.hpInvuln = 0.22;
        this.addShake(3);
      }

      if (p.hp <= 0) {
        p.hp = 0;
        this.triggerGameOver(false);
      }
    }

    spawnPickup(x, y, kind, value = 1) {
      if (kind === 'xp') {
        let xpCount = 0;
        let oldest = -1;
        for (let i = 0; i < this.pickups.length; i++) {
          if (this.pickups[i].kind === 'xp') {
            xpCount++;
            if (oldest === -1 && !this.pickups[i].magnetized) oldest = i;
          }
        }
        if (xpCount >= VV.config.CONSTANTS.MAX_GEMS && oldest >= 0) {
          this.pickups[oldest].value += value;
          return this.pickups[oldest];
        }
      }
      const pk = { x, y, kind, value, magnetized: false, life: kind === 'xp' ? 999 : 45 };
      this.pickups.push(pk);
      return pk;
    }

    pullNearbyGems(x, y, radius) {
      const rSq = radius * radius;
      for (let i = 0; i < this.pickups.length; i++) {
        const pk = this.pickups[i];
        if (pk.kind === 'xp' && (pk.x - x) * (pk.x - x) + (pk.y - y) * (pk.y - y) <= rSq) pk.magnetized = true;
      }
    }

    grantXp(rawAmount) {
      const amt = Math.max(1, Math.round(rawAmount * this.stats.xpMult * Math.min(2.5, 1 + (this.comboMult - 1) * 0.35)));
      this.xp += amt;
      let leveled = false;
      while (this.xp >= this.xpToNext) {
        this.xp -= this.xpToNext;
        this.level += 1;
        this.xpToNext = VV.config.xpRequiredForLevel(this.level);
        this.pendingLevelUps += 1;
        leveled = true;
      }
      if (leveled) this.checkMissions(false);
    }

    // Merchant Station modal
    openMerchantModal() {
      const offers = [];
      offers.push({
        id: 'heal',
        title: 'Reparación Total',
        desc: 'Restaura 65% de Casco y recarga todo el Escudo.',
        cost: 55,
        iconId: 'regen_shield',
        purchased: false,
      });
      const upgradable = this.weapons.filter((w) => !w.evolved && w.level < 5);
      if (upgradable.length > 0) {
        const w = upgradable[Math.floor(Math.random() * upgradable.length)];
        const wDef = VV.weapons.getWeaponDef(w.id);
        offers.push({
          id: 'upgrade_w',
          weaponId: w.id,
          title: `Mejorar ${wDef.name}`,
          desc: `Sube instantáneamente a NV ${w.level + 1}.`,
          cost: 85,
          iconId: w.id,
          purchased: false,
        });
      }
      const unownedRelics = this.getAvailableRelicChoices(true);
      if (unownedRelics.length > 0) {
        const r = unownedRelics[0];
        offers.push({
          id: 'relic',
          relicId: r.id,
          title: `Reliquia: ${r.name}`,
          desc: r.desc,
          cost: 140,
          iconId: r.id,
          purchased: false,
        });
      }
      offers.push({
        id: 'overdrive',
        title: 'Célula Overdrive',
        desc: 'Carga tu habilidad definitiva al 100% de inmediato.',
        cost: 65,
        iconId: 'overclock_reactor',
        purchased: false,
      });
      this.merchantOffers = offers;
      this.clearKeys();
      this.mode = 'merchant';
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('merchant');
      return offers;
    }

    buyMerchantOffer(index) {
      const offer = this.merchantOffers[index];
      if (!offer || offer.purchased || this.runCredits < offer.cost) return false;
      this.runCredits -= offer.cost;
      offer.purchased = true;
      if (offer.id === 'heal') {
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + this.stats.maxHp * 0.65);
        this.player.shield = this.stats.maxShield;
      } else if (offer.id === 'upgrade_w') {
        this.addWeapon(offer.weaponId);
      } else if (offer.id === 'relic') {
        this.addRelic(offer.relicId);
      } else if (offer.id === 'overdrive') {
        this.overdrive = 100;
      }
      VV.audio.play('pickup');
      if (this.onStateChange) this.onStateChange('merchant');
      return true;
    }

    closeMerchant() {
      if (this.mode !== 'merchant') return;
      this.merchantStation = null;
      this._proceedAfterModal();
    }

    generateLevelUpChoices() {
      const choices = [];
      const usedIds = new Set();

      const evos = this.getAvailableEvolutions();
      for (const ev of evos) {
        if (choices.length >= 3) break;
        choices.push({
          kind: 'evolution', id: ev.evoDef.id, weaponId: ev.weaponDef.id,
          title: ev.evoDef.name, badge: 'EVOLUCIÓN', levelLabel: 'NV MÁX ★',
          desc: ev.evoDef.desc,
          synergy: `${ev.weaponDef.name} + ${VV.weapons.getPassiveDef(ev.weaponDef.passiveSynergy).name}`,
          pairOwned: true, canBanish: false, iconId: ev.evoDef.id,
        });
        usedIds.add(ev.weaponDef.id);
      }

      const pool = [];
      const canAddWeapon = this.weapons.length < VV.config.CONSTANTS.MAX_WEAPONS;
      for (const w of VV.weapons.WEAPON_LIST) {
        if (usedIds.has(w.id)) continue;
        const owned = this.getWeaponSlot(w.id);
        if (!owned && this.banishedIds.has(w.id)) continue;
        const hasPartner = Boolean(w.passiveSynergy && this.getPassiveSlot(w.passiveSynergy));
        const evoName = w.evolutionId ? VV.weapons.getEvolutionDef(w.evolutionId).name : '';
        if (owned) {
          if (!owned.evolved && owned.level < 5) {
            pool.push({
              weight: 3.1,
              card: {
                kind: 'weapon', id: w.id, title: w.name, badge: w.category.toUpperCase(),
                levelLabel: `NV ${owned.level} → NV ${owned.level + 1}`,
                desc: w.lvDesc[owned.level] || w.desc,
                synergy: hasPartner ? `✓ Pareja activa → ${evoName}` : (w.passiveSynergy ? `Sinergia: ${VV.weapons.getPassiveDef(w.passiveSynergy).name}` : ''),
                pairOwned: hasPartner, canBanish: false, iconId: w.id,
              },
            });
          }
        } else if (canAddWeapon) {
          pool.push({
            weight: hasPartner ? 2.2 : 1.5,
            card: {
              kind: 'weapon', id: w.id, title: w.name, badge: 'NUEVA ARMA', levelLabel: 'NV 1',
              desc: w.lvDesc[0] || w.desc,
              synergy: hasPartner ? `✓ Pareja activa → ${evoName}` : (w.passiveSynergy ? `Evoluciona con: ${VV.weapons.getPassiveDef(w.passiveSynergy).name}` : ''),
              pairOwned: hasPartner, canBanish: true, iconId: w.id,
            },
          });
        }
      }

      const canAddPassive = this.passives.length < VV.config.CONSTANTS.MAX_PASSIVES;
      for (const pas of VV.weapons.PASSIVE_LIST) {
        const owned = this.getPassiveSlot(pas.id);
        if (!owned && this.banishedIds.has(pas.id)) continue;
        const synWeapons = (pas.synergyWeapons || (pas.synergyWeapon ? [pas.synergyWeapon] : [])).map((id) => VV.weapons.getWeaponDef(id)).filter(Boolean);
        const ownedPartner = synWeapons.find((sw) => this.getWeaponSlot(sw.id));
        const hasPartner = Boolean(ownedPartner);
        const synLabel = ownedPartner
          ? `✓ Pareja activa: ${ownedPartner.name}`
          : (synWeapons.length > 0 ? `Evoluciona: ${synWeapons.map((sw) => sw.name).join(' / ')}` : '');
        if (owned) {
          if (owned.level < 5) {
            pool.push({
              weight: 2.5,
              card: {
                kind: 'passive', id: pas.id, title: pas.name, badge: 'MÓDULO',
                levelLabel: `NV ${owned.level} → NV ${owned.level + 1}`,
                desc: pas.lvDesc, synergy: synLabel, pairOwned: hasPartner, canBanish: false, iconId: pas.id,
              },
            });
          }
        } else if (canAddPassive) {
          pool.push({
            weight: hasPartner ? 2.5 : 1.35,
            card: {
              kind: 'passive', id: pas.id, title: pas.name, badge: 'NUEVO MÓDULO', levelLabel: 'NV 1',
              desc: pas.desc, synergy: synLabel, pairOwned: hasPartner, canBanish: true, iconId: pas.id,
            },
          });
        }
      }

      while (choices.length < 3 && pool.length > 0) {
        const total = pool.reduce((s, item) => s + item.weight, 0);
        let r = Math.random() * total;
        let pickIdx = 0;
        for (let i = 0; i < pool.length; i++) {
          r -= pool[i].weight;
          if (r <= 0) { pickIdx = i; break; }
        }
        choices.push(pool[pickIdx].card);
        pool.splice(pickIdx, 1);
      }

      const fallbacks = [
        { kind: 'overflow_heal', id: 'overflow_heal', title: 'Nano-Reparación', badge: 'SUMINISTRO', levelLabel: 'INSTANTÁNEO', desc: 'Restaura 40% de Casco y recarga todo tu Escudo.', synergy: '', pairOwned: false, canBanish: false, iconId: 'regen_shield' },
        { kind: 'overflow_credits', id: 'overflow_credits', title: 'Bóveda de Datos', badge: 'CRÉDITOS', levelLabel: '+60 CR', desc: 'Obtiene +60 Créditos extra para el Hangar.', synergy: '', pairOwned: false, canBanish: false, iconId: 'dark_magnet' },
        { kind: 'overflow_power', id: 'overflow_power', title: 'Sobrecarga Temporal', badge: 'POTENCIADOR', levelLabel: '+15 HP MÁX', desc: 'Aumenta +15 HP máximo y cura 15 HP al instante.', synergy: '', pairOwned: false, canBanish: false, iconId: 'reactive_armor' },
      ];
      let fi = 0;
      while (choices.length < 3) { choices.push(fallbacks[fi % fallbacks.length]); fi++; }

      this.currentChoices = choices;
      this.banishMode = false;
      return choices;
    }

    toggleBanishMode() {
      if (this.mode !== 'levelup' || this.banishesLeft <= 0) return false;
      this.banishMode = !this.banishMode;
      if (this.onStateChange) this.onStateChange('levelup');
      return this.banishMode;
    }

    banishChoice(index) {
      if (this.mode !== 'levelup' || this.banishesLeft <= 0) return false;
      const card = this.currentChoices[index];
      if (!card || (card.kind !== 'weapon' && card.kind !== 'passive')) return false;
      this.banishedIds.add(card.id);
      this.banishesLeft -= 1;
      this.banishMode = false;
      VV.audio.play('click');
      this.showToast(`DESCARTADO: ${card.title}`, 1.6);
      this.generateLevelUpChoices();
      if (this.onStateChange) this.onStateChange('levelup');
      return true;
    }

    applyChoice(index) {
      if (this.banishMode) return this.banishChoice(index);
      const card = this.currentChoices[index];
      if (!card) return false;
      if (card.kind === 'evolution') this.evolveWeapon(card.weaponId);
      else if (card.kind === 'weapon') this.addWeapon(card.id);
      else if (card.kind === 'passive') this.addPassive(card.id);
      else if (card.kind === 'overflow_heal') {
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + this.stats.maxHp * 0.4);
        this.player.shield = this.stats.maxShield;
      } else if (card.kind === 'overflow_credits') {
        this.runCredits += Math.round(60 * this.stats.creditMult);
      } else if (card.kind === 'overflow_power') {
        this.ship = { ...this.ship, hp: this.ship.hp + 15 };
        this.recomputeStats();
        this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 15);
      }
      VV.audio.play('click');
      this.currentChoices = [];
      this.banishMode = false;
      this._proceedAfterModal();
      return true;
    }

    rerollChoices() {
      if (this.mode !== 'levelup' || this.rerollsLeft <= 0) return false;
      this.rerollsLeft -= 1;
      this.banishMode = false;
      VV.audio.play('click');
      this.generateLevelUpChoices();
      if (this.onStateChange) this.onStateChange('levelup');
      return true;
    }

    getAvailableRelicChoices(shuffle = true) {
      const pool = VV.config.RELICS.filter((r) => !this.relics.includes(r.id));
      if (!shuffle) return pool;
      const copy = pool.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy.slice(0, 3);
    }

    openRelicModal() {
      const choices = this.getAvailableRelicChoices(true);
      if (choices.length === 0) return false;
      this.relicChoices = choices;
      this.clearKeys();
      this.mode = 'relic';
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('relic');
      return true;
    }

    applyRelicChoice(index) {
      const r = this.relicChoices[index];
      if (!r) return false;
      this.addRelic(r.id);
      this.relicChoices = [];
      this._proceedAfterModal();
      return true;
    }

    openCosmicChest() {
      const rewards = [];
      const evos = this.getAvailableEvolutions();
      if (evos.length > 0) {
        const evoDef = this.evolveWeapon(evos[0].weaponDef.id);
        rewards.push({ iconId: evoDef.id, title: `★ ${evoDef.name}`, desc: '¡Evolución desbloqueada!' });
      }
      const count = evos.length > 0 ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const upgradable = [];
        for (const w of this.weapons) { if (!w.evolved && w.level < 5) upgradable.push({ kind: 'weapon', slot: w }); }
        for (const p of this.passives) { if (p.level < 5) upgradable.push({ kind: 'passive', slot: p }); }
        if (upgradable.length === 0) {
          this.runCredits += Math.round(50 * this.stats.creditMult);
          this.player.hp = Math.min(this.stats.maxHp, this.player.hp + 25);
          rewards.push({ iconId: 'regen_shield', title: 'Bóveda + Reparación', desc: '+50 Créditos y +25 HP.' });
          continue;
        }
        const pick = upgradable[Math.floor(Math.random() * upgradable.length)];
        if (pick.kind === 'weapon') {
          pick.slot.level += 1;
          const def = VV.weapons.getWeaponDef(pick.slot.id);
          rewards.push({ iconId: def.id, title: `${def.name} (NV ${pick.slot.level})`, desc: def.lvDesc[pick.slot.level - 1] || def.desc });
        } else {
          this.addPassive(pick.slot.id);
          const def = VV.weapons.getPassiveDef(pick.slot.id);
          rewards.push({ iconId: def.id, title: `${def.name} (NV ${pick.slot.level})`, desc: def.lvDesc });
        }
      }
      this.lastChestRewards = rewards;
      this.clearKeys();
      this.mode = 'chest';
      VV.audio.play('evolution');
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('chest');
      return rewards;
    }

    _proceedAfterModal() {
      if (this.pendingRelicPicks > 0 && this.getAvailableRelicChoices(false).length > 0) {
        this.pendingRelicPicks -= 1;
        this.openRelicModal();
        return;
      }
      if (this.pendingLevelUps > 0) {
        this.pendingLevelUps -= 1;
        this.generateLevelUpChoices();
        this.mode = 'levelup';
        VV.audio.play('levelup');
        this._syncMusicMode();
        if (this.onStateChange) this.onStateChange('levelup');
        return;
      }
      this.mode = 'playing';
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('playing');
    }

    closeChest() {
      if (this.mode !== 'chest') return;
      this._proceedAfterModal();
    }

    pause() {
      if (this.mode !== 'playing') return;
      this.clearKeys();
      this.mode = 'paused';
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('paused');
    }

    resume() {
      if (this.mode !== 'paused') return;
      this.clearKeys();
      this.mode = 'playing';
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('playing');
    }

    quitToMenu() {
      this.clearKeys();
      if (!this.runRecorded && this.time > 5 && this.kills > (this.recordedKills || 0)) {
        this.runRecorded = true;
        const deltaCredits = Math.max(0, Math.floor(this.runCredits * 0.5) - (this.recordedCredits || 0));
        const deltaKills = Math.max(0, this.kills - (this.recordedKills || 0));
        VV.storage.recordRun({
          time: this.time, level: this.level, kills: deltaKills, credits: deltaCredits, won: false, countedRun: !this.endlessMode,
        });
      }
      this.mode = 'menu';
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('menu');
    }

    triggerGameOver(won) {
      this.clearKeys();
      const timeBonus = Math.floor(this.time * 0.25);
      const victoryBonus = (won || this.victoryEarned) ? 300 : 0;
      const totalCredits = Math.round(this.runCredits + timeBonus + victoryBonus);
      this.finalCredits = totalCredits;
      if (!this.runRecorded) {
        this.runRecorded = true;
        const deltaCredits = Math.max(0, totalCredits - (this.recordedCredits || 0));
        const deltaKills = Math.max(0, this.kills - (this.recordedKills || 0));
        VV.storage.recordRun({
          time: this.time, level: this.level, kills: deltaKills, credits: deltaCredits, won, countedRun: !this.endlessMode,
        });
        if (won) VV.storage.recordThreatCleared(this.threatLevel);
        if (this.dailyMode && this.dailyConfig) {
          VV.storage.recordDaily(this.dailyConfig.dateKey, { time: this.time, kills: this.kills, cleared: won });
        }
        this.recordedCredits = totalCredits;
        this.recordedKills = this.kills;
      }
      this.checkMissions(won);
      this.mode = 'gameover';
      if (won) VV.audio.play('evolution');
      else VV.audio.play('explosionBig');
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('gameover');
    }

    continueEndless() {
      if (!this.victoryEarned) return;
      this.endlessMode = true;
      this.runRecorded = false;
      this.nextEndlessBossTimer = this.turboMode ? 130 : 210;
      this.clearKeys();
      this.mode = 'playing';
      this.showToast('∞ MODO INFINITO ACTIVADO', 3.0);
      this._syncMusicMode();
      if (this.onStateChange) this.onStateChange('playing');
    }

    step(rawDt) {
      let dt = Math.min(VV.config.CONSTANTS.MAX_DT, Math.max(0, rawDt));
      if (this.mode === 'menu') {
        this.time += dt;
        return;
      }
      if (this.mode !== 'playing') return;

      if (this.slowMoTimer > 0) {
        this.slowMoTimer = Math.max(0, this.slowMoTimer - dt);
        dt *= 0.28;
      }

      this.time += dt;
      if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 26);
      if (this.dangerFlash > 0) this.dangerFlash = Math.max(0, this.dangerFlash - dt * 1.9);
      if (this.critSiphonCd > 0) this.critSiphonCd = Math.max(0, this.critSiphonCd - dt);
      if (this.overdriveActiveTimer > 0) this.overdriveActiveTimer = Math.max(0, this.overdriveActiveTimer - dt);
      if (this.bossWarningTimer > 0) {
        this.bossWarningTimer = Math.max(0, this.bossWarningTimer - dt);
        if (this.bossWarningTimer <= 0) this.bossWarningText = '';
      }
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) { this.comboCount = 0; this.comboMult = 1; }
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0) this.toastText = '';
      }

      for (let i = this.delayedActions.length - 1; i >= 0; i--) {
        this.delayedActions[i].timer -= dt;
        if (this.delayedActions[i].timer <= 0) {
          const fn = this.delayedActions[i].fn;
          this.delayedActions.splice(i, 1);
          fn();
        }
      }

      const p = this.player;
      if (p.hpInvuln > 0) p.hpInvuln = Math.max(0, p.hpInvuln - dt);
      if (p.dashCd > 0) p.dashCd = Math.max(0, p.dashCd - dt);
      if (p.cloudSlowTimer > 0) p.cloudSlowTimer = Math.max(0, p.cloudSlowTimer - dt);
      if (this.bhHorizonDmgCd > 0) this.bhHorizonDmgCd = Math.max(0, this.bhHorizonDmgCd - dt);

      if (p.shieldDelayTimer > 0) {
        p.shieldDelayTimer -= dt;
      } else if (p.shield < this.stats.maxShield) {
        p.shield = Math.min(
          this.stats.maxShield,
          p.shield + this.stats.maxShield * VV.config.CONSTANTS.SHIELD_REGEN_RATE * this.stats.shieldRegenMult * dt
        );
      }

      if (this.hasRelic('gravity_repulsor')) {
        this.repulsorCd -= dt;
        if (this.repulsorCd <= 0) {
          const close = this.queryEnemies(p.x, p.y, 105);
          const hitList = close.filter((e) => Math.hypot(e.x - p.x, e.y - p.y) <= 92 + e.radius);
          if (hitList.length > 0) {
            this.repulsorCd = 2.5;
            this.particles.ring(p.x, p.y, 120, '#34d399', 0.34, 3.5);
            for (const e of hitList) {
              const d = Math.hypot(e.x - p.x, e.y - p.y) || 1;
              this.damageEnemy(e, 28 * this.stats.dmgMult, 'gravity_repulsor', {
                piercing: true, knockX: ((e.x - p.x) / d) * 280, knockY: ((e.y - p.y) / d) * 280,
              });
            }
          } else {
            this.repulsorCd = 0.25;
          }
        }
      }

      if (this.arena.blackHole) {
        const bx = this.blackHolePos.x - p.x;
        const by = this.blackHolePos.y - p.y;
        const bd = Math.hypot(bx, by) || 1;
        if (!p.dashing) {
          const pull = bd < 320 ? (68 + (1 - bd / 320) * 52) : 34;
          p.x += (bx / bd) * pull * dt;
          p.y += (by / bd) * pull * dt;
        }
        if (bd < 46 + p.radius && this.bhHorizonDmgCd <= 0) {
          this.bhHorizonDmgCd = 0.65;
          this.damagePlayer(12);
        }
        if (this.time >= 180) {
          const res = VV.storage.completeMission('blackhole_survive');
          if (res.newlyCompleted) this.showToast(`🏆 LOGRO: ${res.mission.name.toUpperCase()} (+${res.mission.reward} CR)`, 3.2);
        }
      }

      const shipCols = this.getActiveShipColors();

      if (p.dashing) {
        p.dashTimer -= dt;
        const dashSpd = this.stats.moveSpeed * VV.config.CONSTANTS.DASH_SPEED_MULT;
        p.x += p.dashDirX * dashSpd * dt;
        p.y += p.dashDirY * dashSpd * dt;
        p.angle = Math.atan2(p.dashDirY, p.dashDirX);
        p.moving = true;
        this.particles.ghost(p.x, p.y, p.angle, shipCols.color, 0.22, this.ship.id);
        if (p.dashTimer <= 0) p.dashing = false;
      } else {
        const mv = this._getMoveVector();
        const slow = p.cloudSlowTimer > 0 ? 0.62 : 1;
        p.moving = mv.x !== 0 || mv.y !== 0;
        if (p.moving) {
          p.x += mv.x * this.stats.moveSpeed * slow * dt;
          p.y += mv.y * this.stats.moveSpeed * slow * dt;
          p.angle = Math.atan2(mv.y, mv.x);
          if (Math.random() < 0.6) {
            this.particles.spawn(
              p.x - Math.cos(p.angle) * 14,
              p.y - Math.sin(p.angle) * 14,
              -Math.cos(p.angle) * 70 + (Math.random() - 0.5) * 28,
              -Math.sin(p.angle) * 70 + (Math.random() - 0.5) * 28,
              shipCols.secondary, 2.6, 0.2, 0.92
            );
          }
        }
      }

      // Player ribbon trail
      this.playerTrail.push({ x: p.x, y: p.y });
      if (this.playerTrail.length > 10) this.playerTrail.shift();

      this.camX += (p.x - this.camX) * Math.min(1, dt * 14);
      this.camY += (p.y - this.camY) * Math.min(1, dt * 14);

      this.rebuildGrid();
      VV.enemies.updateSpawner(this, dt);
      VV.weapons.updateWeapons(this, dt);
      VV.enemies.updateEnemies(this, dt);
      VV.events.updateEvents(this, dt);
      this._syncMusicMode();

      const magR = this.stats.magnetRadius;
      for (let i = this.pickups.length - 1; i >= 0; i--) {
        const pk = this.pickups[i];
        if (pk.kind !== 'xp') {
          pk.life -= dt;
          if (pk.life <= 0) { this.pickups.splice(i, 1); continue; }
        }
        const dx = p.x - pk.x;
        const dy = p.y - pk.y;
        const d = Math.hypot(dx, dy);
        if (pk.kind === 'xp' || pk.kind === 'credit' || pk.kind === 'heal') {
          if (d <= magR) pk.magnetized = true;
        }
        if (pk.magnetized && d > 1) {
          const pullSpd = 460 + Math.max(0, 1 - d / 320) * 160;
          pk.x += (dx / d) * pullSpd * dt;
          pk.y += (dy / d) * pullSpd * dt;
        }
        if (d <= p.radius + 14) {
          this.pickups.splice(i, 1);
          if (pk.kind === 'xp') {
            this.grantXp(pk.value);
            if (this.hasRelic('midas_reactor') && Math.random() < 0.08) {
              p.hp = Math.min(this.stats.maxHp, p.hp + 2);
            }
            VV.audio.play('xp');
          } else if (pk.kind === 'heal') {
            p.hp = Math.min(this.stats.maxHp, p.hp + pk.value);
            this.particles.ring(p.x, p.y, 44, '#34d399', 0.25, 2.5);
            VV.audio.play('pickup');
          } else if (pk.kind === 'credit') {
            this.runCredits += Math.round(pk.value * this.stats.creditMult);
            VV.audio.play('pickup');
          } else if (pk.kind === 'magnet') {
            for (const other of this.pickups) {
              if (other.kind === 'xp' || other.kind === 'credit') other.magnetized = true;
            }
            this.particles.ring(p.x, p.y, 260, '#38bdf8', 0.45, 3);
            this.showToast('IMÁN CUÁNTICO ACTIVADO', 1.8);
            VV.audio.play('pickup');
          } else if (pk.kind === 'nova') {
            this.particles.ring(p.x, p.y, 520, '#fbbf24', 0.55, 6);
            this.addShake(7);
            const snap = this.enemies.slice();
            for (const e of snap) {
              if (Math.hypot(e.x - p.x, e.y - p.y) <= 520) {
                this.damageEnemy(e, e.isBoss ? 220 : 9999, 'nova', { piercing: true });
              }
            }
            this.enemyBullets.length = 0;
            this.showToast('BOMBA NOVA DETONADA', 1.8);
            VV.audio.play('explosionBig');
          } else if (pk.kind === 'chest') {
            this.openCosmicChest();
            break;
          }
        }
      }

      if (this.mode === 'playing' && (this.pendingLevelUps > 0 || this.pendingRelicPicks > 0)) {
        this.clearKeys();
        this._proceedAfterModal();
      }

      this.particles.update(dt);
    }

    render() {
      if (!this.ctx) return;
      VV.renderer.renderGame(this.ctx, this);
    }
  }

  VV.engine = {
    GameEngine,
    SpatialGrid,
  };
})(globalThis.VV = globalThis.VV || {});
