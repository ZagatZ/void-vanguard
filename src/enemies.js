((VV) => {
  'use strict';

  const ENEMY_TYPES = {
    void_parasite: {
      id: 'void_parasite',
      name: 'Parásito del Vacío',
      hp: 22,
      speed: 148,
      radius: 10,
      damage: 10,
      xp: 1,
      credits: 1,
      color: '#ff3b7f',
    },
    pirate_drone: {
      id: 'pirate_drone',
      name: 'Dron Pirata',
      hp: 46,
      speed: 106,
      radius: 14,
      damage: 14,
      xp: 2,
      credits: 2,
      color: '#ff5252',
    },
    asteroid: {
      id: 'asteroid',
      name: 'Asteroide Fragmentable',
      hp: 72,
      speed: 44,
      radius: 22,
      damage: 14,
      xp: 4,
      credits: 5,
      color: '#fbbf24',
    },
    kamikaze: {
      id: 'kamikaze',
      name: 'Nave Kamikaze',
      hp: 40,
      speed: 122,
      radius: 13,
      damage: 24,
      xp: 3,
      credits: 3,
      color: '#ff7a18',
    },
    sniper: {
      id: 'sniper',
      name: 'Francotirador Estelar',
      hp: 62,
      speed: 88,
      radius: 15,
      damage: 14,
      xp: 4,
      credits: 4,
      color: '#f43f5e',
    },
    shield_cruiser: {
      id: 'shield_cruiser',
      name: 'Crucero con Escudo',
      hp: 155,
      speed: 68,
      radius: 21,
      damage: 19,
      xp: 6,
      credits: 6,
      color: '#38bdf8',
    },
    nebula_jelly: {
      id: 'nebula_jelly',
      name: 'Medusa de Nebulosa',
      hp: 92,
      speed: 80,
      radius: 18,
      damage: 15,
      xp: 5,
      credits: 5,
      color: '#a3e635',
    },
    enemy_carrier: {
      id: 'enemy_carrier',
      name: 'Portanaves Pirata',
      hp: 240,
      speed: 48,
      radius: 26,
      damage: 20,
      xp: 10,
      credits: 12,
      color: '#fb923c',
    },
    grav_inhibitor: {
      id: 'grav_inhibitor',
      name: 'Inhibidor Gravitatorio',
      hp: 115,
      speed: 74,
      radius: 19,
      damage: 14,
      xp: 7,
      credits: 8,
      color: '#c084fc',
    },
    laser_weaver: {
      id: 'laser_weaver',
      name: 'Tejedor Láser',
      hp: 95,
      speed: 82,
      radius: 17,
      damage: 16,
      xp: 7,
      credits: 8,
      color: '#2dd4bf',
    },
  };

  const BOSS_TYPES = {
    dreadnought: {
      id: 'dreadnought',
      name: 'ACORAZADO PIRATA "VALKIRIA ROJA"',
      hp: 6200,
      speed: 68,
      radius: 46,
      damage: 28,
      xp: 48,
      credits: 200,
      color: '#ff3b7f',
    },
    leviathan: {
      id: 'leviathan',
      name: 'LEVIATÁN CÓSMICO',
      hp: 14500,
      speed: 145,
      radius: 30,
      damage: 30,
      xp: 72,
      credits: 320,
      color: '#a855f7',
      segmentCount: 14,
    },
    singularity_core: {
      id: 'singularity_core',
      name: 'NÚCLEO DE SINGULARIDAD CORRUPTO',
      hp: 26000,
      speed: 52,
      radius: 52,
      damage: 34,
      xp: 110,
      credits: 550,
      color: '#00f5ff',
    },
  };

  function makeAsteroidPoly(radius) {
    const verts = [];
    const n = 7 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const r = radius * (0.76 + Math.random() * 0.34);
      verts.push({ x: Math.cos(a) * r, y: Math.sin(a) * r });
    }
    return verts;
  }

  function hpScale(time) {
    const min = time / 60;
    return 1 + min * 0.2 + Math.pow(Math.max(0, min - 4), 1.55) * 0.14;
  }

  function pointToSegDistSq(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const lenSq = dx * dx + dy * dy;
    if (lenSq < 1e-6) return (px - x1) * (px - x1) + (py - y1) * (py - y1);
    const t = Math.max(0, Math.min(1, ((px - x1) * dx + (py - y1) * dy) / lenSq));
    const cx = x1 + t * dx;
    const cy = y1 + t * dy;
    return (px - cx) * (px - cx) + (py - cy) * (py - cy);
  }

  function spawnEnemy(engine, typeId, x, y, opts = {}) {
    const def = ENEMY_TYPES[typeId];
    if (!def) return null;
    const thr = engine.threatCfg || VV.config.getThreatConfig(1);
    const effTime = engine.turboMode ? engine.time * 2.0 : engine.time;
    const hyper = engine.mutators && engine.mutators.has('hyper_speed') ? 1.3 : 1;
    const scale = (opts.hpScale || hpScale(effTime)) * thr.hpMult;
    const isElite = Boolean(opts.elite);
    const isMini = Boolean(opts.isMini);
    const radius = isMini ? 11 : (isElite ? def.radius * 1.32 : def.radius);
    const maxHp = Math.round(def.hp * scale * (isMini ? 0.38 : 1) * (isElite ? 4.2 : 1));
    const speed = def.speed * thr.speedMult * hyper * (isMini ? 1.25 : 1) * (isElite ? 1.12 : 1) * (1 + Math.min(0.45, effTime / 1800));
    const e = {
      id: ++engine.nextEnemyId,
      type: typeId,
      name: def.name,
      x,
      y,
      vx: 0,
      vy: 0,
      angle: Math.atan2(engine.player.y - y, engine.player.x - x),
      radius,
      hp: maxHp,
      maxHp,
      speed,
      damage: Math.round(def.damage * (isMini ? 0.65 : 1) * (isElite ? 1.35 : 1)),
      xp: opts.xpOverride || Math.round(def.xp * (isMini ? 0.5 : 1) * (isElite ? 5 : 1)),
      credits: def.credits * (isMini ? 1 : (isElite ? 6 : 1)),
      color: opts.golden ? '#fde047' : def.color,
      elite: isElite,
      golden: Boolean(opts.golden),
      isMini,
      isBoss: false,
      flashTimer: 0,
      slowTimer: 0,
      knockVx: 0,
      knockVy: 0,
      aiTimer: typeId === 'enemy_carrier' ? 3.2 : (typeId === 'laser_weaver' ? 1.8 : 0.6 + Math.random() * 1.4),
      aiState: 'idle',
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.8,
      driftAngle: Math.atan2(engine.player.y - y, engine.player.x - x) + (Math.random() - 0.5) * 0.65,
      poly: typeId === 'asteroid' ? makeAsteroidPoly(radius) : null,
      shooter: typeId === 'pirate_drone' && (effTime > 120 || isElite) && Math.random() < 0.36,
      sniperTargetAngle: 0,
      chargeDx: 0,
      chargeDy: 0,
    };
    engine.enemies.push(e);
    return e;
  }

  function spawnBoss(engine, bossId) {
    const def = BOSS_TYPES[bossId];
    if (!def) return null;
    const thr = engine.threatCfg || VV.config.getThreatConfig(1);
    const evoScale = 1 + (engine.runEvolutions || 0) * 0.22;
    const effTime = engine.turboMode ? engine.time * 1.8 : engine.time;
    const scale = Math.max(1, hpScale(effTime) * 0.72) * evoScale * thr.hpMult;
    const a = Math.random() * Math.PI * 2;
    const dist = 420;
    const bx = engine.player.x + Math.cos(a) * dist;
    const by = engine.player.y + Math.sin(a) * dist;
    const maxHp = Math.round(def.hp * scale * (engine.endlessMode ? 1.55 : 1));
    const boss = {
      id: ++engine.nextEnemyId,
      type: bossId,
      name: def.name,
      x: bx,
      y: by,
      vx: 0,
      vy: 0,
      angle: Math.atan2(engine.player.y - by, engine.player.x - bx),
      radius: def.radius,
      hp: maxHp,
      maxHp,
      speed: def.speed * thr.speedMult,
      damage: Math.round(def.damage * (1 + (thr.level - 1) * 0.12)),
      xp: def.xp,
      credits: def.credits,
      color: def.color,
      elite: false,
      isBoss: true,
      phase2: false,
      flashTimer: 0,
      slowTimer: 0,
      knockVx: 0,
      knockVy: 0,
      aiTimer: 1.3,
      phaseTimer: 0,
      spiralAngle: 0,
      summonTimer: 7.0,
      cloudTimer: 1.4,
      beamActive: false,
      beamWarnTimer: 0,
      beamAngle: 0,
      pullPhase: true,
      segments: null,
    };

    if (bossId === 'leviathan') {
      boss.segments = [];
      for (let i = 0; i < def.segmentCount; i++) {
        boss.segments.push({
          x: bx - i * 32,
          y: by,
          radius: Math.max(14, 28 - i * 0.85),
        });
      }
    }

    engine.enemies.push(boss);
    engine.particles.ring(bx, by, 210, def.color, 0.72, 6);
    VV.audio.play('bossWarn');
    if (engine.triggerBossWarning) {
      engine.triggerBossWarning(`⚠ JEFE: ${def.name}`);
    } else {
      engine.showToast(`⚠ JEFE: ${def.name}`, 3.8);
    }
    return boss;
  }

  function spawnAroundPlayer(engine, typeId, minR = 460, maxR = 620, opts = {}) {
    const a = Math.random() * Math.PI * 2;
    const dist = minR + Math.random() * (maxR - minR);
    return spawnEnemy(engine, typeId, engine.player.x + Math.cos(a) * dist, engine.player.y + Math.sin(a) * dist, opts);
  }

  function pickWaveEnemy(time, asteroidRate = 1) {
    const r = Math.random();
    const asteroidChance = Math.min(0.45, 0.16 * asteroidRate);
    if (asteroidRate > 1.3 && Math.random() < asteroidChance) return 'asteroid';
    if (time < 45) return r < 0.72 ? 'void_parasite' : 'asteroid';
    if (time < 110) {
      if (r < 0.44) return 'void_parasite';
      if (r < 0.74) return 'pirate_drone';
      return 'asteroid';
    }
    if (time < 190) {
      if (r < 0.32) return 'void_parasite';
      if (r < 0.54) return 'pirate_drone';
      if (r < 0.68) return 'asteroid';
      if (r < 0.82) return 'kamikaze';
      if (r < 0.92) return 'sniper';
      return 'grav_inhibitor';
    }
    if (time < 320) {
      if (r < 0.22) return 'void_parasite';
      if (r < 0.38) return 'pirate_drone';
      if (r < 0.48) return 'asteroid';
      if (r < 0.60) return 'kamikaze';
      if (r < 0.70) return 'sniper';
      if (r < 0.80) return 'shield_cruiser';
      if (r < 0.88) return 'nebula_jelly';
      if (r < 0.94) return 'laser_weaver';
      return 'grav_inhibitor';
    }
    if (r < 0.16) return 'void_parasite';
    if (r < 0.28) return 'pirate_drone';
    if (r < 0.35) return 'asteroid';
    if (r < 0.47) return 'kamikaze';
    if (r < 0.57) return 'sniper';
    if (r < 0.67) return 'shield_cruiser';
    if (r < 0.76) return 'nebula_jelly';
    if (r < 0.85) return 'grav_inhibitor';
    if (r < 0.93) return 'laser_weaver';
    return 'enemy_carrier';
  }

  function updateSpawner(engine, dt) {
    const t = engine.time;
    const effT = engine.turboMode ? t * 2.0 : t;
    const thr = engine.threatCfg || VV.config.getThreatConfig(1);
    const bossTimes = engine.turboMode ? VV.config.CONSTANTS.TURBO_BOSS_TIMES : VV.config.CONSTANTS.BOSS_TIMES;
    const swarmBoost = engine.mutators && engine.mutators.has('swarm_surge') ? 1.4 : 1.0;
    const densityBoost = (engine.arena && engine.arena.blackHole ? 1.18 : 1.0) * thr.densityMult * swarmBoost;
    const asteroidRate = engine.arena ? engine.arena.asteroidRate : 1.0;
    const maxCap = Math.min(VV.config.CONSTANTS.MAX_ENEMIES, Math.round((105 + Math.floor(effT / 5.5)) * densityBoost));

    if (!engine.spawnedBosses.dreadnought && t >= bossTimes[0]) {
      engine.spawnedBosses.dreadnought = true;
      spawnBoss(engine, 'dreadnought');
    } else if (!engine.spawnedBosses.leviathan && t >= bossTimes[1]) {
      engine.spawnedBosses.leviathan = true;
      spawnBoss(engine, 'leviathan');
      if (thr.doubleBoss) {
        spawnBoss(engine, 'dreadnought');
      }
    } else if (!engine.spawnedBosses.singularity_core && t >= bossTimes[2]) {
      engine.spawnedBosses.singularity_core = true;
      spawnBoss(engine, 'singularity_core');
    } else if (engine.endlessMode) {
      engine.nextEndlessBossTimer -= dt;
      if (engine.nextEndlessBossTimer <= 0) {
        engine.nextEndlessBossTimer = engine.turboMode ? 130 : 210;
        const pool = ['dreadnought', 'leviathan', 'singularity_core'];
        spawnBoss(engine, pool[Math.floor(Math.random() * pool.length)]);
      }
    }

    engine.eliteTimer -= dt;
    if (engine.eliteTimer <= 0 && effT > 65 && engine.enemies.length < maxCap) {
      const thrFactor = Math.max(0.6, 1 - (thr.level - 1) * 0.1);
      engine.eliteTimer = (engine.turboMode ? Math.max(14, 26 - effT / 45) : Math.max(20, 46 - effT / 30)) * thrFactor;
      const pool = ['pirate_drone', 'shield_cruiser', 'nebula_jelly', 'kamikaze', 'enemy_carrier', 'laser_weaver'];
      spawnAroundPlayer(engine, pool[Math.floor(Math.random() * pool.length)], 460, 560, { elite: true });
      engine.showToast('✦ AMENAZA ÉLITE DETECTADA', 2.2);
    }

    engine.spawnTimer -= dt;
    if (engine.spawnTimer <= 0 && engine.enemies.length < maxCap) {
      const rate = Math.max(0.22, (1.12 - effT / 500) / densityBoost);
      engine.spawnTimer = rate;
      const batch = Math.min(10, Math.round((2 + Math.floor(effT / 100)) * densityBoost));
      for (let i = 0; i < batch; i++) {
        if (engine.enemies.length >= maxCap) break;
        const type = pickWaveEnemy(effT, asteroidRate);
        spawnAroundPlayer(engine, type, 470, 640);
      }
    }
  }

  function fireEnemyBullet(engine, x, y, angle, speed, damage, color = '#ff4d6d', radius = 5.5, large = false) {
    const thr = engine.threatCfg || VV.config.getThreatConfig(1);
    const spd = speed * thr.bulletSpeedMult;
    if (engine.enemyBullets.length > 175) engine.enemyBullets.shift();
    engine.enemyBullets.push({
      x,
      y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd,
      radius,
      damage,
      color,
      life: 4.8,
      large,
    });
  }

  function checkBossPhase2(engine, b) {
    if (b.phase2 || b.hp > b.maxHp * 0.5) return;
    b.phase2 = true;
    b.speed *= 1.24;
    b.color = '#ff1744';
    engine.particles.ring(b.x, b.y, 260, '#ff1744', 0.65, 7);
    engine.particles.burst(b.x, b.y, '#fde047', 24, 260, 4.2, 0.5);
    engine.addShake(8);
    VV.audio.play('bossWarn');
    if (engine.triggerBossWarning) engine.triggerBossWarning(`⚠ FASE 2: ${b.name}`);
    const p = engine.player;
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const d = Math.hypot(dx, dy) || 1;
    if (d < 160 && !p.dashing) {
      p.x += (dx / d) * 60;
      p.y += (dy / d) * 60;
    }
  }

  function updateBoss(engine, b, dt) {
    checkBossPhase2(engine, b);
    const p = engine.player;
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const dist = Math.hypot(dx, dy) || 1;
    const toPlayer = Math.atan2(dy, dx);
    const slowMult = b.slowTimer > 0 ? 0.7 : 1;
    const p2 = b.phase2;

    if (b.type === 'dreadnought') {
      const desired = p2 ? 235 : 265;
      const moveAngle = dist > desired + 40 ? toPlayer : (dist < desired - 40 ? toPlayer + Math.PI : toPlayer + Math.PI * 0.5);
      b.x += Math.cos(moveAngle) * b.speed * slowMult * dt;
      b.y += Math.sin(moveAngle) * b.speed * slowMult * dt;
      b.angle += (toPlayer - b.angle) * Math.min(1, dt * 2.8);

      b.phaseTimer += dt;
      b.aiTimer -= dt;
      if (b.aiTimer <= 0) {
        b.aiTimer = p2 ? 0.19 : 0.24;
        b.spiralAngle += p2 ? 0.36 : 0.34;
        const arms = p2 ? 4 : 2;
        for (let k = 0; k < arms; k++) {
          const dir = p2 && k % 2 === 1 ? -1 : 1;
          fireEnemyBullet(engine, b.x, b.y, dir * b.spiralAngle + (k * Math.PI * 2) / arms, p2 ? 225 : 205, 14, p2 ? '#ff1744' : '#ff3b7f', 6);
        }
        if (Math.random() < (p2 ? 0.26 : 0.14)) {
          const spreadHalf = p2 ? 3 : 2;
          for (let s = -spreadHalf; s <= spreadHalf; s++) {
            fireEnemyBullet(engine, b.x, b.y, toPlayer + s * 0.15, p2 ? 285 : 260, 16, '#fbbf24', 6.5, true);
          }
        }
      }
      b.summonTimer -= dt;
      if (b.summonTimer <= 0) {
        b.summonTimer = p2 ? 7.0 : 9.0;
        const count = p2 ? 4 : 3;
        for (let i = 0; i < count; i++) {
          const sa = Math.random() * Math.PI * 2;
          spawnEnemy(engine, i === 0 ? 'kamikaze' : 'pirate_drone', b.x + Math.cos(sa) * 58, b.y + Math.sin(sa) * 58, { elite: p2 && i === 0 });
        }
      }
    } else if (b.type === 'leviathan') {
      b.phaseTimer += dt;
      let diff = toPlayer - b.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      b.angle += Math.max(-dt * (p2 ? 1.8 : 1.45), Math.min(dt * (p2 ? 1.8 : 1.45), diff)) + Math.sin(b.phaseTimer * (p2 ? 3.8 : 3.1)) * dt * 1.3;
      b.x += Math.cos(b.angle) * b.speed * slowMult * (p2 ? 1.15 : 1) * dt;
      b.y += Math.sin(b.angle) * b.speed * slowMult * (p2 ? 1.15 : 1) * dt;

      if (b.segments) {
        let prevX = b.x;
        let prevY = b.y;
        for (let i = 0; i < b.segments.length; i++) {
          const seg = b.segments[i];
          const sdx = prevX - seg.x;
          const sdy = prevY - seg.y;
          const sd = Math.hypot(sdx, sdy) || 1;
          const spacing = i === 0 ? 0 : 28;
          if (i === 0) { seg.x = b.x; seg.y = b.y; }
          else if (sd > spacing) {
            seg.x = prevX - (sdx / sd) * spacing;
            seg.y = prevY - (sdy / sd) * spacing;
          }
          prevX = seg.x;
          prevY = seg.y;
        }
      }

      b.aiTimer -= dt;
      if (b.aiTimer <= 0) {
        b.aiTimer = p2 ? 1.9 : 2.5;
        const count = p2 ? 14 : 10;
        for (let k = 0; k < count; k++) {
          fireEnemyBullet(engine, b.x, b.y, b.angle + (k * Math.PI * 2) / count, p2 ? 215 : 190, 15, p2 ? '#ff3b7f' : '#c084fc', 6);
        }
      }
      b.cloudTimer -= dt;
      if (b.cloudTimer <= 0 && b.segments && b.segments.length > 4) {
        b.cloudTimer = p2 ? 1.2 : 1.9;
        const tail = b.segments[b.segments.length - 1];
        engine.enemyClouds.push({ x: tail.x, y: tail.y, radius: p2 ? 64 : 56, life: 4.8, maxLife: 4.8, color: '#a3e635' });
      }
    } else if (b.type === 'singularity_core') {
      b.phaseTimer += dt;
      b.x += Math.cos(toPlayer) * b.speed * slowMult * (dist > 250 ? 1 : 0.28) * dt;
      b.y += Math.sin(toPlayer) * b.speed * slowMult * (dist > 250 ? 1 : 0.28) * dt;

      b.pullPhase = Math.sin(b.phaseTimer * 0.45) > -0.15;
      if (b.pullPhase && dist < 540 && dist > 60 && !p.dashing) {
        const pull = p2 ? 84 : 62;
        p.x -= (dx / dist) * pull * dt;
        p.y -= (dy / dist) * pull * dt;
      }

      if (!b.beamActive && b.beamWarnTimer <= 0 && Math.floor(b.phaseTimer) % (p2 ? 6 : 7) === 3) {
        b.beamWarnTimer = p2 ? 0.95 : 1.1;
        b.beamAngle = toPlayer;
      }
      const beamCount = p2 ? 3 : 2;
      if (b.beamWarnTimer > 0) {
        b.beamWarnTimer -= dt;
        if (b.beamWarnTimer <= 0) {
          b.beamActive = true;
          b.aiTimer = p2 ? 3.8 : 3.2;
        }
      } else if (b.beamActive) {
        b.beamAngle += dt * (p2 ? 0.92 : 0.72);
        b.aiTimer -= dt;
        for (let k = 0; k < beamCount; k++) {
          const a = b.beamAngle + (k * Math.PI * 2) / beamCount;
          const x2 = b.x + Math.cos(a) * 700;
          const y2 = b.y + Math.sin(a) * 700;
          if (pointToSegDistSq(p.x, p.y, b.x, b.y, x2, y2) < (p.radius + 13) * (p.radius + 13)) {
            engine.damagePlayer(p2 ? 26 : 21);
          }
        }
        if (b.aiTimer <= 0) b.beamActive = false;
      }

      b.spiralAngle += dt * (p2 ? 1.85 : 1.4);
      b.cloudTimer -= dt;
      if (b.cloudTimer <= 0) {
        b.cloudTimer = p2 ? 1.75 : 2.3;
        const ringN = p2 ? 15 : 12;
        for (let k = 0; k < ringN; k++) {
          if (k % 5 === 0) continue; // Escapable gaps
          fireEnemyBullet(engine, b.x, b.y, b.spiralAngle + (k * Math.PI * 2) / ringN, p2 ? 210 : 185, 17, p2 ? '#ff3b7f' : '#00f5ff', 6.5, true);
        }
      }

      b.summonTimer -= dt;
      if (b.summonTimer <= 0) {
        b.summonTimer = p2 ? 8.5 : 11.0;
        spawnAroundPlayer(engine, 'pirate_drone', 320, 420, { elite: true });
        if (p2) spawnAroundPlayer(engine, 'grav_inhibitor', 340, 440);
      }
    }
  }

  function updateEnemies(engine, dt) {
    const p = engine.player;

    // Update enemy radiation clouds
    for (let i = engine.enemyClouds.length - 1; i >= 0; i--) {
      const c = engine.enemyClouds[i];
      c.life -= dt;
      if (c.life <= 0) { engine.enemyClouds.splice(i, 1); continue; }
      if (Math.hypot(p.x - c.x, p.y - c.y) < c.radius + p.radius) {
        p.cloudSlowTimer = Math.max(p.cloudSlowTimer, 0.25);
        c.dmgTick = (c.dmgTick || 0) - dt;
        if (c.dmgTick <= 0) { c.dmgTick = 0.5; engine.damagePlayer(6); }
      }
    }

    // Update sweeping enemy laser walls (from Laser Weaver)
    for (let i = engine.enemyLasers.length - 1; i >= 0; i--) {
      const l = engine.enemyLasers[i];
      if (!l.active) {
        l.warnTimer -= dt;
        if (l.warnTimer <= 0) l.active = true;
      } else {
        l.life -= dt;
        if (pointToSegDistSq(p.x, p.y, l.x1, l.y1, l.x2, l.y2) < (p.radius + 7) * (p.radius + 7)) {
          engine.damagePlayer(l.damage);
        }
        if (l.life <= 0) engine.enemyLasers.splice(i, 1);
      }
    }

    // Update enemy bullets (with Bastion Overdrive reflection!)
    const reflectActive = engine.overdriveActiveTimer > 0 && engine.ship.id === 'bastion';
    for (let i = engine.enemyBullets.length - 1; i >= 0; i--) {
      const b = engine.enemyBullets[i];
      b.life -= dt;
      if (b.life <= 0) { engine.enemyBullets.splice(i, 1); continue; }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      const dToP = Math.hypot(b.x - p.x, b.y - p.y);
      if (reflectActive && dToP < 78 + b.radius) {
        engine.projectiles.push({
          kind: 'plasma',
          weaponId: 'bastion_reflect',
          x: b.x,
          y: b.y,
          vx: -b.vx * 1.45,
          vy: -b.vy * 1.45,
          radius: 6,
          dmg: 48 * engine.stats.dmgMult,
          life: 1.4,
          pierce: 2,
          color: '#34d399',
          hitIds: new Map(),
        });
        engine.particles.burst(b.x, b.y, '#34d399', 4, 90, 2.2, 0.2);
        engine.enemyBullets.splice(i, 1);
        continue;
      }
      if (dToP < b.radius + p.radius) {
        engine.damagePlayer(b.damage);
        engine.particles.burst(b.x, b.y, b.color, 5, 90, 2.5, 0.22);
        engine.enemyBullets.splice(i, 1);
      }
    }

    const globalSlow = (engine.overdriveActiveTimer > 0 && engine.ship.id === 'specter') ? 0.3 : 1.0;

    for (let i = engine.enemies.length - 1; i >= 0; i--) {
      const e = engine.enemies[i];
      if (e.flashTimer > 0) e.flashTimer -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;

      if (Math.abs(e.knockVx) > 1 || Math.abs(e.knockVy) > 1) {
        e.x += e.knockVx * dt;
        e.y += e.knockVy * dt;
        const kd = Math.pow(0.84, dt * 60);
        e.knockVx *= kd;
        e.knockVy *= kd;
      }

      if (e.isBoss) {
        updateBoss(engine, e, dt * globalSlow);
      } else {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const toP = Math.atan2(dy, dx);
        const slowMult = (e.slowTimer > 0 ? 0.55 : 1) * globalSlow;
        const spd = e.speed * slowMult;

        if (e.type === 'void_parasite') {
          e.angle = toP;
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
        } else if (e.type === 'pirate_drone') {
          e.angle = toP;
          const keep = e.shooter ? 220 : 0;
          if (dist > keep) {
            e.x += (dx / dist) * spd * dt;
            e.y += (dy / dist) * spd * dt;
          } else {
            e.x += (-dy / dist) * spd * 0.65 * dt;
            e.y += (dx / dist) * spd * 0.65 * dt;
          }
          if (e.shooter) {
            e.aiTimer -= dt;
            if (e.aiTimer <= 0 && dist < 460) {
              e.aiTimer = 2.4 + Math.random() * 1.1;
              fireEnemyBullet(engine, e.x, e.y, toP, 200, 12, '#ff5252', 5);
            }
          }
        } else if (e.type === 'asteroid') {
          e.rot += e.rotSpeed * dt;
          e.x += Math.cos(e.driftAngle) * spd * dt;
          e.y += Math.sin(e.driftAngle) * spd * dt;
          if (dist > 900) e.driftAngle = toP + (Math.random() - 0.5) * 0.5;
        } else if (e.type === 'kamikaze') {
          if (e.aiState === 'idle') {
            e.angle = toP;
            e.x += (dx / dist) * spd * dt;
            e.y += (dy / dist) * spd * dt;
            if (dist < 245) {
              e.aiState = 'charge';
              e.aiTimer = 0.65;
              e.chargeDx = dx / dist;
              e.chargeDy = dy / dist;
            }
          } else if (e.aiState === 'charge') {
            e.aiTimer -= dt;
            if (e.aiTimer <= 0) {
              e.aiState = 'dash';
              e.aiTimer = 0.85;
              e.angle = Math.atan2(e.chargeDy, e.chargeDx);
            }
          } else {
            e.aiTimer -= dt;
            e.x += e.chargeDx * spd * 3.15 * dt;
            e.y += e.chargeDy * spd * 3.15 * dt;
            if (e.aiTimer <= 0) e.aiState = 'idle';
          }
        } else if (e.type === 'sniper') {
          if (e.aiState === 'idle') {
            e.angle = toP;
            if (dist > 340) { e.x += (dx / dist) * spd * dt; e.y += (dy / dist) * spd * dt; }
            else if (dist < 210) { e.x -= (dx / dist) * spd * 0.85 * dt; e.y -= (dy / dist) * spd * 0.85 * dt; }
            e.aiTimer -= dt;
            if (e.aiTimer <= 0 && dist < 520) {
              e.aiState = 'aim';
              e.aiTimer = 1.05;
              e.sniperTargetAngle = toP;
            }
          } else {
            e.aiTimer -= dt;
            if (e.aiTimer > 0.3) e.sniperTargetAngle = toP;
            e.angle = e.sniperTargetAngle;
            if (e.aiTimer <= 0) {
              fireEnemyBullet(engine, e.x, e.y, e.sniperTargetAngle, 540, 17, '#ff3b7f', 5.5, true);
              e.aiState = 'idle';
              e.aiTimer = 2.4;
            }
          }
        } else if (e.type === 'shield_cruiser') {
          let diff = toP - e.angle;
          while (diff > Math.PI) diff -= Math.PI * 2;
          while (diff < -Math.PI) diff += Math.PI * 2;
          e.angle += Math.max(-dt * 1.15, Math.min(dt * 1.15, diff));
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
        } else if (e.type === 'nebula_jelly') {
          e.angle = toP;
          e.x += (dx / dist) * spd * dt;
          e.y += (dy / dist) * spd * dt;
          e.aiTimer -= dt;
          if (e.aiTimer <= 0 && dist < 440) {
            e.aiTimer = 3.1;
            engine.enemyClouds.push({ x: e.x, y: e.y, radius: 52, life: 5.0, maxLife: 5.0, color: '#a3e635' });
            if (engine.enemyClouds.length > 26) engine.enemyClouds.shift();
          }
        } else if (e.type === 'enemy_carrier') {
          e.angle = toP;
          if (dist > 280) { e.x += (dx / dist) * spd * dt; e.y += (dy / dist) * spd * dt; }
          e.aiTimer -= dt;
          if (e.aiTimer <= 0 && engine.enemies.length < VV.config.CONSTANTS.MAX_ENEMIES - 2) {
            e.aiTimer = 4.5;
            for (let k = 0; k < 2; k++) {
              const a = e.angle + (k === 0 ? -0.9 : 0.9);
              spawnEnemy(engine, 'void_parasite', e.x + Math.cos(a) * 26, e.y + Math.sin(a) * 26);
            }
          }
        } else if (e.type === 'grav_inhibitor') {
          e.rot += dt * 1.8;
          e.angle = toP;
          if (dist > 110) { e.x += (dx / dist) * spd * dt; e.y += (dy / dist) * spd * dt; }
          if (dist < 145 + p.radius) {
            p.cloudSlowTimer = Math.max(p.cloudSlowTimer, 0.25);
          }
        } else if (e.type === 'laser_weaver') {
          e.angle = toP;
          const desired = 250;
          if (dist > desired + 30) { e.x += (dx / dist) * spd * dt; e.y += (dy / dist) * spd * dt; }
          else { e.x += (-dy / dist) * spd * 0.8 * dt; e.y += (dx / dist) * spd * 0.8 * dt; }
          e.aiTimer -= dt;
          if (e.aiTimer <= 0 && dist < 460) {
            e.aiTimer = 4.0;
            const perp = toP + Math.PI * 0.5;
            const len = 115;
            engine.enemyLasers.push({
              x1: p.x - Math.cos(perp) * len,
              y1: p.y - Math.sin(perp) * len,
              x2: p.x + Math.cos(perp) * len,
              y2: p.y + Math.sin(perp) * len,
              warnTimer: 0.95,
              maxWarn: 0.95,
              active: false,
              life: 0.75,
              damage: 16,
            });
            if (engine.enemyLasers.length > 8) engine.enemyLasers.shift();
          }
        }
      }

      if (!e.isBoss && Math.hypot(e.x - p.x, e.y - p.y) > 1050) {
        const a = Math.random() * Math.PI * 2;
        e.x = p.x + Math.cos(a) * 560;
        e.y = p.y + Math.sin(a) * 560;
      }

      if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius - 2) {
        if (reflectActive) {
          engine.damageEnemy(e, 60 * engine.stats.dmgMult, 'bastion_reflect', { piercing: true });
        } else {
          engine.damagePlayer(e.damage);
        }
      } else if (e.segments) {
        for (let s = 1; s < e.segments.length; s++) {
          const seg = e.segments[s];
          if (Math.hypot(seg.x - p.x, seg.y - p.y) < seg.radius + p.radius - 2) {
            engine.damagePlayer(Math.round(e.damage * 0.78));
            break;
          }
        }
      }
    }

    const grid = engine.grid;
    for (let i = 0; i < engine.enemies.length; i++) {
      const a = engine.enemies[i];
      if (a.isBoss) continue;
      const nearby = grid.query(a.x, a.y, a.radius + 20);
      for (let j = 0; j < nearby.length; j++) {
        const b = nearby[j];
        if (b === a || b.isBoss) continue;
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const minD = a.radius + b.radius;
        const dSq = dx * dx + dy * dy;
        if (dSq > 0.01 && dSq < minD * minD) {
          const d = Math.sqrt(dSq);
          const push = (minD - d) * 0.25;
          a.x += (dx / d) * push;
          a.y += (dy / d) * push;
        }
      }
    }
  }

  VV.enemies = {
    ENEMY_TYPES,
    BOSS_TYPES,
    spawnEnemy,
    spawnBoss,
    updateSpawner,
    updateEnemies,
    fireEnemyBullet,
  };
})(globalThis.VV = globalThis.VV || {});
