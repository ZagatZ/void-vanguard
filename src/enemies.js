((VV) => {
  'use strict';

  const ENEMY_TYPES = {
    void_parasite: {
      id: 'void_parasite',
      name: 'Parásito del Vacío',
      hp: 18,
      speed: 145,
      radius: 10,
      damage: 9,
      xp: 1,
      credits: 1,
      color: '#ff3b7f',
    },
    pirate_drone: {
      id: 'pirate_drone',
      name: 'Dron Pirata',
      hp: 38,
      speed: 102,
      radius: 14,
      damage: 13,
      xp: 2,
      credits: 2,
      color: '#ff5252',
    },
    asteroid: {
      id: 'asteroid',
      name: 'Asteroide Fragmentable',
      hp: 65,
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
      hp: 34,
      speed: 118,
      radius: 13,
      damage: 22,
      xp: 3,
      credits: 3,
      color: '#ff7a18',
    },
    sniper: {
      id: 'sniper',
      name: 'Francotirador Estelar',
      hp: 52,
      speed: 86,
      radius: 15,
      damage: 12,
      xp: 4,
      credits: 4,
      color: '#f43f5e',
    },
    shield_cruiser: {
      id: 'shield_cruiser',
      name: 'Crucero con Escudo',
      hp: 130,
      speed: 66,
      radius: 21,
      damage: 18,
      xp: 6,
      credits: 6,
      color: '#38bdf8',
    },
    nebula_jelly: {
      id: 'nebula_jelly',
      name: 'Medusa de Nebulosa',
      hp: 76,
      speed: 78,
      radius: 18,
      damage: 14,
      xp: 5,
      credits: 5,
      color: '#a3e635',
    },
  };

  const BOSS_TYPES = {
    dreadnought: {
      id: 'dreadnought',
      name: 'ACORAZADO PIRATA "VALKIRIA ROJA"',
      hp: 2600,
      speed: 62,
      radius: 46,
      damage: 24,
      xp: 40,
      credits: 160,
      color: '#ff3b7f',
    },
    leviathan: {
      id: 'leviathan',
      name: 'LEVIATÁN CÓSMICO',
      hp: 5200,
      speed: 138,
      radius: 30,
      damage: 26,
      xp: 60,
      credits: 260,
      color: '#a855f7',
      segmentCount: 13,
    },
    singularity_core: {
      id: 'singularity_core',
      name: 'NÚCLEO DE SINGULARIDAD CORRUPTO',
      hp: 8600,
      speed: 45,
      radius: 52,
      damage: 30,
      xp: 90,
      credits: 450,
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
    return 1 + min * 0.14 + Math.pow(Math.max(0, min - 6), 1.45) * 0.09;
  }

  function spawnEnemy(engine, typeId, x, y, opts = {}) {
    const def = ENEMY_TYPES[typeId];
    if (!def) return null;
    const scale = opts.hpScale || hpScale(engine.time);
    const isElite = Boolean(opts.elite);
    const isMini = Boolean(opts.isMini);
    const radius = isMini ? 11 : (isElite ? def.radius * 1.32 : def.radius);
    const maxHp = Math.round(def.hp * scale * (isMini ? 0.38 : 1) * (isElite ? 4.0 : 1));
    const speed = def.speed * (isMini ? 1.25 : 1) * (isElite ? 1.12 : 1) * (1 + Math.min(0.45, engine.time / 1800));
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
      aiTimer: 0.6 + Math.random() * 1.4,
      aiState: 'idle',
      rot: Math.random() * Math.PI * 2,
      rotSpeed: (Math.random() - 0.5) * 1.8,
      driftAngle: Math.atan2(engine.player.y - y, engine.player.x - x) + (Math.random() - 0.5) * 0.65,
      poly: typeId === 'asteroid' ? makeAsteroidPoly(radius) : null,
      shooter: typeId === 'pirate_drone' && (engine.time > 140 || isElite) && Math.random() < 0.32,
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
    const scale = Math.max(1, hpScale(engine.time) * 0.85);
    const a = Math.random() * Math.PI * 2;
    const dist = 420;
    const bx = engine.player.x + Math.cos(a) * dist;
    const by = engine.player.y + Math.sin(a) * dist;
    const maxHp = Math.round(def.hp * scale * (engine.endlessMode ? 1.5 : 1));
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
      speed: def.speed,
      damage: def.damage,
      xp: def.xp,
      credits: def.credits,
      color: def.color,
      elite: false,
      isBoss: true,
      flashTimer: 0,
      slowTimer: 0,
      knockVx: 0,
      knockVy: 0,
      aiTimer: 1.5,
      phaseTimer: 0,
      spiralAngle: 0,
      summonTimer: 7.5,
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
          radius: Math.max(14, 28 - i * 0.9),
        });
      }
    }

    engine.enemies.push(boss);
    engine.particles.ring(bx, by, 190, def.color, 0.7, 6);
    VV.audio.play('bossWarn');
    engine.showToast(`⚠ JEFE: ${def.name}`, 3.8);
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
    if (asteroidRate > 1.3 && Math.random() < asteroidChance) {
      return 'asteroid';
    }
    if (time < 45) {
      return r < 0.72 ? 'void_parasite' : 'asteroid';
    }
    if (time < 120) {
      if (r < 0.45) return 'void_parasite';
      if (r < 0.75) return 'pirate_drone';
      return 'asteroid';
    }
    if (time < 220) {
      if (r < 0.34) return 'void_parasite';
      if (r < 0.58) return 'pirate_drone';
      if (r < 0.75) return 'asteroid';
      if (r < 0.9) return 'kamikaze';
      return 'sniper';
    }
    if (time < 360) {
      if (r < 0.25) return 'void_parasite';
      if (r < 0.44) return 'pirate_drone';
      if (r < 0.56) return 'asteroid';
      if (r < 0.70) return 'kamikaze';
      if (r < 0.82) return 'sniper';
      if (r < 0.92) return 'shield_cruiser';
      return 'nebula_jelly';
    }
    // High intensity sectors
    if (r < 0.22) return 'void_parasite';
    if (r < 0.38) return 'pirate_drone';
    if (r < 0.48) return 'asteroid';
    if (r < 0.62) return 'kamikaze';
    if (r < 0.74) return 'sniper';
    if (r < 0.87) return 'shield_cruiser';
    return 'nebula_jelly';
  }

  function updateSpawner(engine, dt) {
    const t = engine.time;
    const effT = engine.turboMode ? t * 2.0 : t;
    const bossTimes = engine.turboMode ? VV.config.CONSTANTS.TURBO_BOSS_TIMES : VV.config.CONSTANTS.BOSS_TIMES;
    const densityBoost = engine.arena && engine.arena.blackHole ? 1.18 : 1.0;
    const asteroidRate = engine.arena ? engine.arena.asteroidRate : 1.0;
    const maxCap = Math.min(VV.config.CONSTANTS.MAX_ENEMIES, Math.round((100 + Math.floor(effT / 6)) * densityBoost));

    // Boss triggers at 5:00/10:00/15:00 (or 2:00/4:30/7:00 in Turbo Mode)
    if (!engine.spawnedBosses.dreadnought && t >= bossTimes[0]) {
      engine.spawnedBosses.dreadnought = true;
      spawnBoss(engine, 'dreadnought');
    } else if (!engine.spawnedBosses.leviathan && t >= bossTimes[1]) {
      engine.spawnedBosses.leviathan = true;
      spawnBoss(engine, 'leviathan');
    } else if (!engine.spawnedBosses.singularity_core && t >= bossTimes[2]) {
      engine.spawnedBosses.singularity_core = true;
      spawnBoss(engine, 'singularity_core');
    } else if (engine.endlessMode) {
      engine.nextEndlessBossTimer -= dt;
      if (engine.nextEndlessBossTimer <= 0) {
        engine.nextEndlessBossTimer = engine.turboMode ? 140 : 240;
        const pool = ['dreadnought', 'leviathan', 'singularity_core'];
        spawnBoss(engine, pool[Math.floor(Math.random() * pool.length)]);
      }
    }

    // Elite cadence
    engine.eliteTimer -= dt;
    if (engine.eliteTimer <= 0 && effT > 70 && engine.enemies.length < maxCap) {
      engine.eliteTimer = engine.turboMode ? Math.max(16, 30 - effT / 45) : Math.max(24, 52 - effT / 30);
      const pool = ['pirate_drone', 'shield_cruiser', 'nebula_jelly', 'kamikaze'];
      spawnAroundPlayer(engine, pool[Math.floor(Math.random() * pool.length)], 460, 560, { elite: true });
      engine.showToast('✦ AMENAZA ÉLITE DETECTADA', 2.2);
    }

    // Regular wave spawns
    engine.spawnTimer -= dt;
    if (engine.spawnTimer <= 0 && engine.enemies.length < maxCap) {
      const rate = Math.max(0.24, (1.15 - effT / 520) / densityBoost);
      engine.spawnTimer = rate;
      const batch = Math.min(9, Math.round((2 + Math.floor(effT / 110)) * densityBoost));
      for (let i = 0; i < batch; i++) {
        if (engine.enemies.length >= maxCap) break;
        const type = pickWaveEnemy(effT, asteroidRate);
        spawnAroundPlayer(engine, type, 470, 640);
      }
    }
  }

  function fireEnemyBullet(engine, x, y, angle, speed, damage, color = '#ff4d6d', radius = 5.5, large = false) {
    if (engine.enemyBullets.length > 150) engine.enemyBullets.shift();
    engine.enemyBullets.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      radius,
      damage,
      color,
      life: 4.5,
      large,
    });
  }

  function updateBoss(engine, b, dt) {
    const p = engine.player;
    const dx = p.x - b.x;
    const dy = p.y - b.y;
    const dist = Math.hypot(dx, dy) || 1;
    const toPlayer = Math.atan2(dy, dx);
    const slowMult = b.slowTimer > 0 ? 0.72 : 1;

    if (b.type === 'dreadnought') {
      // Keeps medium orbit while spinning bullet spirals, aimed 5-shot spreads & spawning drones
      const desired = 265;
      const moveAngle = dist > desired + 40 ? toPlayer : (dist < desired - 40 ? toPlayer + Math.PI : toPlayer + Math.PI * 0.5);
      b.x += Math.cos(moveAngle) * b.speed * slowMult * dt;
      b.y += Math.sin(moveAngle) * b.speed * slowMult * dt;
      b.angle += (toPlayer - b.angle) * Math.min(1, dt * 2.5);

      b.phaseTimer += dt;
      b.aiTimer -= dt;
      if (b.aiTimer <= 0) {
        b.aiTimer = 0.24;
        b.spiralAngle += 0.34;
        for (let k = 0; k < 2; k++) {
          fireEnemyBullet(engine, b.x, b.y, b.spiralAngle + k * Math.PI, 205, 13, '#ff3b7f', 6);
        }
        if (Math.floor(b.phaseTimer) % 4 === 0 && Math.random() < 0.25) {
          for (let s = -2; s <= 2; s++) {
            fireEnemyBullet(engine, b.x, b.y, toPlayer + s * 0.16, 260, 15, '#fbbf24', 6.5, true);
          }
        }
      }
      b.summonTimer -= dt;
      if (b.summonTimer <= 0) {
        b.summonTimer = 9.0;
        for (let i = 0; i < 3; i++) {
          const sa = Math.random() * Math.PI * 2;
          spawnEnemy(engine, i === 0 ? 'kamikaze' : 'pirate_drone', b.x + Math.cos(sa) * 58, b.y + Math.sin(sa) * 58);
        }
      }
    } else if (b.type === 'leviathan') {
      // Articulated 13-segment serpent slithering across space toward player
      b.phaseTimer += dt;
      let diff = toPlayer - b.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      b.angle += Math.max(-dt * 1.45, Math.min(dt * 1.45, diff)) + Math.sin(b.phaseTimer * 3.1) * dt * 1.3;
      b.x += Math.cos(b.angle) * b.speed * slowMult * dt;
      b.y += Math.sin(b.angle) * b.speed * slowMult * dt;

      if (b.segments) {
        let prevX = b.x;
        let prevY = b.y;
        for (let i = 0; i < b.segments.length; i++) {
          const seg = b.segments[i];
          const sdx = prevX - seg.x;
          const sdy = prevY - seg.y;
          const sd = Math.hypot(sdx, sdy) || 1;
          const spacing = i === 0 ? 0 : 28;
          if (i === 0) {
            seg.x = b.x;
            seg.y = b.y;
          } else if (sd > spacing) {
            seg.x = prevX - (sdx / sd) * spacing;
            seg.y = prevY - (sdy / sd) * spacing;
          }
          prevX = seg.x;
          prevY = seg.y;
        }
      }

      b.aiTimer -= dt;
      if (b.aiTimer <= 0) {
        b.aiTimer = 2.6;
        const count = 10;
        for (let k = 0; k < count; k++) {
          fireEnemyBullet(engine, b.x, b.y, b.angle + (k * Math.PI * 2) / count, 185, 14, '#c084fc', 6);
        }
      }
      b.cloudTimer -= dt;
      if (b.cloudTimer <= 0 && b.segments && b.segments.length > 4) {
        b.cloudTimer = 1.9;
        const tail = b.segments[b.segments.length - 1];
        engine.enemyClouds.push({ x: tail.x, y: tail.y, radius: 56, life: 4.5, maxLife: 4.5, color: '#a3e635' });
      }
    } else if (b.type === 'singularity_core') {
      // Alternates gravity pull + escapable rings, telegraphed twin gamma beams, elite summons
      b.phaseTimer += dt;
      b.x += Math.cos(toPlayer) * b.speed * slowMult * (dist > 260 ? 1 : 0.25) * dt;
      b.y += Math.sin(toPlayer) * b.speed * slowMult * (dist > 260 ? 1 : 0.25) * dt;

      // Gentle pull phase
      b.pullPhase = Math.sin(b.phaseTimer * 0.45) > -0.15;
      if (b.pullPhase && dist < 520 && dist > 60 && !p.dashing) {
        p.x -= (dx / dist) * 58 * dt;
        p.y -= (dy / dist) * 58 * dt;
      }

      // Rotating telegraphed twin gamma beams
      if (!b.beamActive && b.beamWarnTimer <= 0 && Math.floor(b.phaseTimer) % 7 === 3) {
        b.beamWarnTimer = 1.1;
        b.beamAngle = toPlayer;
      }
      if (b.beamWarnTimer > 0) {
        b.beamWarnTimer -= dt;
        if (b.beamWarnTimer <= 0) {
          b.beamActive = true;
          b.aiTimer = 3.2;
        }
      } else if (b.beamActive) {
        b.beamAngle += dt * 0.72;
        b.aiTimer -= dt;
        // Damage player if inside either gamma beam
        for (let k = 0; k < 2; k++) {
          const a = b.beamAngle + k * Math.PI;
          const x2 = b.x + Math.cos(a) * 680;
          const y2 = b.y + Math.sin(a) * 680;
          const dLen = Math.hypot(x2 - b.x, y2 - b.y);
          const t = Math.max(0, Math.min(1, ((p.x - b.x) * (x2 - b.x) + (p.y - b.y) * (y2 - b.y)) / (dLen * dLen)));
          const cx = b.x + t * (x2 - b.x);
          const cy = b.y + t * (y2 - b.y);
          if (Math.hypot(p.x - cx, p.y - cy) < p.radius + 13) {
            engine.damagePlayer(20);
          }
        }
        if (b.aiTimer <= 0) b.beamActive = false;
      }

      b.spiralAngle += dt * 1.4;
      b.cloudTimer -= dt;
      if (b.cloudTimer <= 0) {
        b.cloudTimer = 2.4;
        const ringN = 12;
        for (let k = 0; k < ringN; k++) {
          if (k % 4 === 0) continue; // Escapable gaps
          fireEnemyBullet(engine, b.x, b.y, b.spiralAngle + (k * Math.PI * 2) / ringN, 175, 16, '#00f5ff', 6.5, true);
        }
      }

      b.summonTimer -= dt;
      if (b.summonTimer <= 0) {
        b.summonTimer = 11.5;
        spawnAroundPlayer(engine, 'pirate_drone', 320, 420, { elite: true });
      }
    }
  }

  function updateEnemies(engine, dt) {
    const p = engine.player;

    // Update enemy radiation clouds
    for (let i = engine.enemyClouds.length - 1; i >= 0; i--) {
      const c = engine.enemyClouds[i];
      c.life -= dt;
      if (c.life <= 0) {
        engine.enemyClouds.splice(i, 1);
        continue;
      }
      if (Math.hypot(p.x - c.x, p.y - c.y) < c.radius + p.radius) {
        p.cloudSlowTimer = 0.25;
        c.dmgTick = (c.dmgTick || 0) - dt;
        if (c.dmgTick <= 0) {
          c.dmgTick = 0.5;
          engine.damagePlayer(6);
        }
      }
    }

    // Update enemy bullets
    for (let i = engine.enemyBullets.length - 1; i >= 0; i--) {
      const b = engine.enemyBullets[i];
      b.life -= dt;
      if (b.life <= 0) {
        engine.enemyBullets.splice(i, 1);
        continue;
      }
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (Math.hypot(b.x - p.x, b.y - p.y) < b.radius + p.radius) {
        engine.damagePlayer(b.damage);
        engine.particles.burst(b.x, b.y, b.color, 5, 90, 2.5, 0.22);
        engine.enemyBullets.splice(i, 1);
      }
    }

    // Update all enemies
    for (let i = engine.enemies.length - 1; i >= 0; i--) {
      const e = engine.enemies[i];
      if (e.flashTimer > 0) e.flashTimer -= dt;
      if (e.slowTimer > 0) e.slowTimer -= dt;

      // Apply knockback decay
      if (Math.abs(e.knockVx) > 1 || Math.abs(e.knockVy) > 1) {
        e.x += e.knockVx * dt;
        e.y += e.knockVy * dt;
        const kd = Math.pow(0.84, dt * 60);
        e.knockVx *= kd;
        e.knockVy *= kd;
      }

      if (e.isBoss) {
        updateBoss(engine, e, dt);
      } else {
        const dx = p.x - e.x;
        const dy = p.y - e.y;
        const dist = Math.hypot(dx, dy) || 1;
        const toP = Math.atan2(dy, dx);
        const slowMult = e.slowTimer > 0 ? 0.55 : 1;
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
              e.aiTimer = 2.5 + Math.random() * 1.1;
              fireEnemyBullet(engine, e.x, e.y, toP, 195, 11, '#ff5252', 5);
            }
          }
        } else if (e.type === 'asteroid') {
          e.rot += e.rotSpeed * dt;
          e.x += Math.cos(e.driftAngle) * spd * dt;
          e.y += Math.sin(e.driftAngle) * spd * dt;
          // Wrap distant drifting asteroids back near player
          if (dist > 900) {
            e.driftAngle = toP + (Math.random() - 0.5) * 0.5;
          }
        } else if (e.type === 'kamikaze') {
          if (e.aiState === 'idle') {
            e.angle = toP;
            e.x += (dx / dist) * spd * dt;
            e.y += (dy / dist) * spd * dt;
            if (dist < 245) {
              e.aiState = 'charge';
              e.aiTimer = 0.7;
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
            if (dist > 340) {
              e.x += (dx / dist) * spd * dt;
              e.y += (dy / dist) * spd * dt;
            } else if (dist < 210) {
              e.x -= (dx / dist) * spd * 0.85 * dt;
              e.y -= (dy / dist) * spd * 0.85 * dt;
            }
            e.aiTimer -= dt;
            if (e.aiTimer <= 0 && dist < 520) {
              e.aiState = 'aim';
              e.aiTimer = 1.1;
              e.sniperTargetAngle = toP;
            }
          } else {
            e.aiTimer -= dt;
            // Track until final 0.3s, then lock!
            if (e.aiTimer > 0.3) {
              e.sniperTargetAngle = toP;
            }
            e.angle = e.sniperTargetAngle;
            if (e.aiTimer <= 0) {
              fireEnemyBullet(engine, e.x, e.y, e.sniperTargetAngle, 520, 16, '#ff3b7f', 5.5, true);
              e.aiState = 'idle';
              e.aiTimer = 2.6;
            }
          }
        } else if (e.type === 'shield_cruiser') {
          // Slow smooth turning so the player can flank its 120° frontal shield!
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
            e.aiTimer = 3.2;
            engine.enemyClouds.push({ x: e.x, y: e.y, radius: 52, life: 5.0, maxLife: 5.0, color: '#a3e635' });
            if (engine.enemyClouds.length > 26) engine.enemyClouds.shift();
          }
        }
      }

      // Respawn non-boss enemies if player outruns them far away
      if (!e.isBoss && Math.hypot(e.x - p.x, e.y - p.y) > 1050) {
        const a = Math.random() * Math.PI * 2;
        e.x = p.x + Math.cos(a) * 560;
        e.y = p.y + Math.sin(a) * 560;
      }

      // Contact damage with player (and Leviathan segments)
      if (Math.hypot(e.x - p.x, e.y - p.y) < e.radius + p.radius - 2) {
        engine.damagePlayer(e.damage);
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

    // Soft enemy-enemy separation via spatial grid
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
