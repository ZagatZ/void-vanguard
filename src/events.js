((VV) => {
  'use strict';

  const EVENT_POOL = ['asteroid_rain', 'supply_pod', 'solar_storm', 'swarm_anomaly'];

  function startEvent(engine, forcedType) {
    let type = forcedType;
    if (!type) {
      if (engine.arena && engine.arena.id === 'asteroid_belt' && Math.random() < 0.48) {
        type = 'asteroid_rain';
      } else {
        type = EVENT_POOL[Math.floor(Math.random() * EVENT_POOL.length)];
      }
    }
    const p = engine.player;

    if (type === 'asteroid_rain') {
      engine.activeEvent = {
        type,
        name: 'LLUVIA DE ASTEROIDES',
        timer: 14,
        color: '#fbbf24',
      };
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 360 + Math.random() * 200;
        VV.enemies.spawnEnemy(engine, 'asteroid', p.x + Math.cos(a) * dist, p.y + Math.sin(a) * dist, {
          golden: true,
          xpOverride: 7,
        });
      }
      engine.showToast('☄ LLUVIA DE ASTEROIDES DORADOS', 3.0);
    } else if (type === 'supply_pod') {
      const a = Math.random() * Math.PI * 2;
      const dist = 300 + Math.random() * 140;
      const pod = {
        x: p.x + Math.cos(a) * dist,
        y: p.y + Math.sin(a) * dist,
        radius: 68,
        progress: 0,
        captureTime: 3.0,
        life: 32,
      };
      engine.supplyPod = pod;
      engine.activeEvent = {
        type,
        name: 'CÁPSULA DE SUMINISTROS',
        timer: 32,
        color: '#34d399',
      };
      engine.particles.ring(pod.x, pod.y, 120, '#34d399', 0.65, 4);
      engine.showToast('✦ CÁPSULA DE SUMINISTROS EN EL RADAR', 3.2);
    } else if (type === 'solar_storm') {
      engine.activeEvent = {
        type,
        name: 'TORMENTA SOLAR',
        timer: 14,
        flareCd: 0.4,
        color: '#ff7a18',
      };
      engine.showToast('☀ TORMENTA SOLAR — EVITA LAS LLAMARADAS', 3.0);
    } else if (type === 'swarm_anomaly') {
      engine.activeEvent = {
        type,
        name: 'ANOMALÍA DE ENJAMBRE',
        timer: 11,
        color: '#ff3b7f',
      };
      const ringN = 20;
      for (let i = 0; i < ringN; i++) {
        const a = (i / ringN) * Math.PI * 2;
        const dist = 410;
        VV.enemies.spawnEnemy(engine, i % 4 === 0 ? 'pirate_drone' : 'void_parasite', p.x + Math.cos(a) * dist, p.y + Math.sin(a) * dist, {
          xpOverride: 3,
        });
      }
      engine.showToast('⚠ ANOMALÍA DE ENJAMBRE DETECTADA', 2.8);
    }
    VV.audio.play('pickup');
  }

  function spawnMerchantStation(engine) {
    const p = engine.player;
    const a = Math.random() * Math.PI * 2;
    const dist = 300 + Math.random() * 100;
    engine.merchantStation = {
      x: p.x + Math.cos(a) * dist,
      y: p.y + Math.sin(a) * dist,
      radius: 52,
      life: 38,
      used: false,
    };
    engine.particles.ring(engine.merchantStation.x, engine.merchantStation.y, 110, '#fbbf24', 0.6, 4);
    engine.showToast('🛒 ESTACIÓN MERCANTE EN EL RADAR', 3.2);
    VV.audio.play('pickup');
  }

  function updateEvents(engine, dt) {
    // Merchant Station periodic spawn
    if (!engine.merchantStation) {
      engine.merchantTimer -= dt;
      if (engine.merchantTimer <= 0) {
        engine.merchantTimer = engine.turboMode ? 85 : 180;
        spawnMerchantStation(engine);
      }
    } else {
      const m = engine.merchantStation;
      m.life -= dt;
      if (m.life <= 0) {
        engine.merchantStation = null;
      } else if (!m.used && Math.hypot(engine.player.x - m.x, engine.player.y - m.y) <= m.radius + engine.player.radius) {
        m.used = true;
        engine.openMerchantModal();
        return;
      }
    }

    // Schedule next dynamic event (30s with storm_front, 42s in Turbo, 95s standard)
    engine.nextEventTimer -= dt;
    if (engine.nextEventTimer <= 0 && !engine.activeEvent) {
      const stormFront = engine.mutators && engine.mutators.has('storm_front');
      engine.nextEventTimer = stormFront
        ? 30
        : (engine.turboMode ? VV.config.CONSTANTS.TURBO_EVENT_INTERVAL : VV.config.CONSTANTS.EVENT_INTERVAL);
      startEvent(engine);
    }

    // Update solar flares (damages BOTH enemies heavily & player moderately)
    for (let i = engine.solarFlares.length - 1; i >= 0; i--) {
      const f = engine.solarFlares[i];
      if (!f.erupted) {
        f.warnTimer -= dt;
        if (f.warnTimer <= 0) {
          f.erupted = true;
          f.eruptTimer = 0.4;
          engine.particles.ring(f.x, f.y, f.radius, '#ff7a18', 0.42, 6);
          engine.particles.burst(f.x, f.y, '#fbbf24', 18, 220, 4, 0.44);
          VV.audio.play('explosionBig');
          engine.addShake(4);

          const targets = engine.queryEnemies(f.x, f.y, f.radius + 30);
          for (const e of targets) {
            if (Math.hypot(e.x - f.x, e.y - f.y) <= f.radius + e.radius) {
              engine.damageEnemy(e, e.isBoss ? 140 : 190, 'solar_storm', { piercing: true, hitX: e.x, hitY: e.y });
            }
          }
          if (Math.hypot(engine.player.x - f.x, engine.player.y - f.y) <= f.radius + engine.player.radius) {
            engine.damagePlayer(16);
          }
        }
      } else {
        f.eruptTimer -= dt;
        if (f.eruptTimer <= 0) engine.solarFlares.splice(i, 1);
      }
    }

    // Update supply pod capture
    if (engine.supplyPod) {
      const pod = engine.supplyPod;
      pod.life -= dt;
      const inside = Math.hypot(engine.player.x - pod.x, engine.player.y - pod.y) <= pod.radius + engine.player.radius;
      if (inside) {
        pod.progress = Math.min(pod.captureTime, pod.progress + dt);
        if (pod.progress >= pod.captureTime) {
          engine.particles.ring(pod.x, pod.y, 150, '#34d399', 0.55, 5);
          engine.particles.burst(pod.x, pod.y, '#fbbf24', 24, 240, 4.2, 0.55);
          engine.spawnPickup(pod.x, pod.y, 'chest', 1);
          engine.spawnPickup(pod.x + 28, pod.y - 16, 'heal', 35);
          engine.spawnPickup(pod.x - 28, pod.y + 18, 'xp', 12);
          engine.showToast('✦ CÁPSULA CAPTURADA: ¡COFRE CÓSMICO!', 2.8);
          VV.audio.play('evolution');
          engine.supplyPod = null;
          if (engine.activeEvent && engine.activeEvent.type === 'supply_pod') {
            engine.activeEvent = null;
          }
        }
      } else {
        pod.progress = Math.max(0, pod.progress - dt * 0.25);
      }
      if (pod.life <= 0) {
        engine.supplyPod = null;
      }
    }

    if (engine.activeEvent) {
      const ev = engine.activeEvent;
      ev.timer -= dt;
      if (ev.type === 'solar_storm') {
        ev.flareCd -= dt;
        if (ev.flareCd <= 0) {
          ev.flareCd = 1.45;
          const a = Math.random() * Math.PI * 2;
          const d = 60 + Math.random() * 290;
          engine.solarFlares.push({
            x: engine.player.x + Math.cos(a) * d,
            y: engine.player.y + Math.sin(a) * d,
            radius: 78 + Math.random() * 26,
            warnTimer: 1.3,
            maxWarn: 1.3,
            erupted: false,
            eruptTimer: 0,
          });
        }
      }
      if (ev.timer <= 0) {
        engine.activeEvent = null;
      }
    }
  }

  VV.events = {
    EVENT_POOL,
    startEvent,
    spawnMerchantStation,
    updateEvents,
  };
})(globalThis.VV = globalThis.VV || {});
