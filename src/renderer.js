((VV) => {
  'use strict';

  // Deterministic starfield layers for infinite parallax scrolling
  const STAR_LAYERS = [
    { count: 75, parallax: 0.14, size: 1.15, alpha: 0.42 },
    { count: 55, parallax: 0.3, size: 1.65, alpha: 0.65 },
    { count: 28, parallax: 0.52, size: 2.25, alpha: 0.9 },
  ];

  const stars = [];
  for (let li = 0; li < STAR_LAYERS.length; li++) {
    const layer = STAR_LAYERS[li];
    const arr = [];
    let seed = 1337 + li * 7919;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    const palette = ['#e2f5ff', '#bae6fd', '#c4b5fd', '#fde68a', '#fbcfe8'];
    for (let i = 0; i < layer.count; i++) {
      arr.push({
        u: rand() * 2000,
        v: rand() * 1400,
        color: palette[Math.floor(rand() * palette.length)],
        twinkle: rand() * Math.PI * 2,
      });
    }
    stars.push(arr);
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function doubleStroke(ctx, color, width = 2, glowAlpha = 0.32) {
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.save();
    ctx.globalAlpha *= glowAlpha;
    ctx.strokeStyle = color;
    ctx.lineWidth = width * 2.9;
    ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function drawShipGeometry(ctx, shipId, color, secondary, engineTime = 0, thrusting = false) {
    // Thruster flame
    const flicker = 0.78 + Math.sin(engineTime * 42) * 0.22;
    const flameLen = (thrusting ? 20 : 12) * flicker;
    ctx.save();
    ctx.fillStyle = secondary || color;
    ctx.globalAlpha = 0.85;
    if (shipId === 'bastion' || shipId === 'carrier') {
      for (const oy of [-6, 6]) {
        ctx.beginPath();
        ctx.moveTo(-11, oy - 3);
        ctx.lineTo(-11 - flameLen * 0.85, oy);
        ctx.lineTo(-11, oy + 3);
        ctx.closePath();
        ctx.fill();
      }
    } else {
      ctx.beginPath();
      ctx.moveTo(-10, -4);
      ctx.lineTo(-10 - flameLen, 0);
      ctx.lineTo(-10, 4);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = 'rgba(6, 12, 26, 0.92)';
    ctx.beginPath();
    if (shipId === 'interceptor') {
      ctx.moveTo(20, 0);
      ctx.lineTo(-11, -13);
      ctx.lineTo(-5, 0);
      ctx.lineTo(-11, 13);
    } else if (shipId === 'bastion') {
      ctx.moveTo(17, -6);
      ctx.lineTo(17, 6);
      ctx.lineTo(4, 15);
      ctx.lineTo(-13, 13);
      ctx.lineTo(-10, 0);
      ctx.lineTo(-13, -13);
      ctx.lineTo(4, -15);
    } else if (shipId === 'carrier') {
      ctx.moveTo(16, -4);
      ctx.lineTo(16, 4);
      ctx.lineTo(2, 16);
      ctx.lineTo(-12, 15);
      ctx.lineTo(-15, 7);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-15, -7);
      ctx.lineTo(-12, -15);
      ctx.lineTo(2, -16);
    } else if (shipId === 'valkyrie') {
      ctx.moveTo(22, 0);
      ctx.lineTo(4, -7);
      ctx.lineTo(-10, -16);
      ctx.lineTo(-14, -10);
      ctx.lineTo(-7, 0);
      ctx.lineTo(-14, 10);
      ctx.lineTo(-10, 16);
      ctx.lineTo(4, 7);
    } else if (shipId === 'chimera') {
      ctx.moveTo(19, 0);
      ctx.lineTo(10, -12);
      ctx.lineTo(-3, -15);
      ctx.lineTo(-14, -7);
      ctx.lineTo(-9, 0);
      ctx.lineTo(-14, 7);
      ctx.lineTo(-3, 15);
      ctx.lineTo(10, 12);
    } else {
      // specter
      ctx.moveTo(21, 0);
      ctx.lineTo(0, -14);
      ctx.lineTo(-14, -10);
      ctx.lineTo(-7, 0);
      ctx.lineTo(-14, 10);
      ctx.lineTo(0, 14);
    }
    ctx.closePath();
    ctx.fill();
    doubleStroke(ctx, color, 2.2, 0.36);

    // Cockpit / core detail
    ctx.beginPath();
    ctx.arc(3, 0, shipId === 'bastion' ? 5 : 3.5, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = secondary || color;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }

  function drawShipPreview(canvas, shipId, skinId) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const ship = VV.config.getShipById(shipId);
    const activeSkinId = skinId !== undefined ? skinId : (VV.storage ? VV.storage.get().selectedSkin : 'default');
    const skin = VV.config.getSkinById(activeSkinId);
    const color = (skin && skin.id !== 'default' && skin.color) ? skin.color : ship.color;
    const secondary = (skin && skin.id !== 'default' && skin.secondary) ? skin.secondary : ship.secondary;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.strokeStyle = color;
    ctx.globalAlpha = 0.16;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.34, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([6, 8]);
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.42, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.rotate(-0.4);
    ctx.scale(2.15, 2.15);
    drawShipGeometry(ctx, ship.id, color, secondary, 0.5, true);
    ctx.restore();
  }

  function drawBackground(ctx, w, h, camX, camY, time, sector) {
    ctx.fillStyle = sector.bgTint;
    ctx.fillRect(0, 0, w, h);

    // Nebula clouds (2 gentle drifting radial blobs anchored to slow parallax)
    const drawBlob = (ox, oy, r, color) => {
      const gx = mod(ox - camX * 0.08, w + 500) - 250;
      const gy = mod(oy - camY * 0.08, h + 500) - 250;
      const grad = ctx.createRadialGradient(gx, gy, 0, gx, gy, r);
      grad.addColorStop(0, color);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.fillRect(gx - r, gy - r, r * 2, r * 2);
    };
    drawBlob(w * 0.25, h * 0.3, Math.max(w, h) * 0.45, sector.nebulaA);
    drawBlob(w * 0.78, h * 0.72, Math.max(w, h) * 0.48, sector.nebulaB);

    // Faint tactical world grid for crisp motion perception
    const grid = 96;
    const startX = -mod(camX - w * 0.5, grid);
    const startY = -mod(camY - h * 0.5, grid);
    ctx.save();
    ctx.strokeStyle = sector.gridColor;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = startX; x < w; x += grid) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
    }
    for (let y = startY; y < h; y += grid) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
    ctx.restore();

    // 3 parallax star layers
    for (let li = 0; li < STAR_LAYERS.length; li++) {
      const layer = STAR_LAYERS[li];
      const arr = stars[li];
      ctx.save();
      for (let i = 0; i < arr.length; i++) {
        const s = arr[i];
        const sx = mod(s.u - camX * layer.parallax, w);
        const sy = mod(s.v - camY * layer.parallax, h);
        const tw = 0.72 + Math.sin(time * 2.2 + s.twinkle) * 0.28;
        ctx.globalAlpha = layer.alpha * tw;
        ctx.fillStyle = s.color;
        ctx.fillRect(sx, sy, layer.size, layer.size);
      }
      ctx.restore();
    }

    // Subtle arena-specific background ambiance
    if (sector._arenaId === 'asteroid_belt') {
      ctx.save();
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.1)';
      ctx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        const bx = mod(i * 310 + 110 - camX * 0.18, w + 180) - 90;
        const by = mod(i * 217 + 80 - camY * 0.18, h + 180) - 90;
        ctx.save();
        ctx.translate(bx, by);
        ctx.rotate(time * 0.12 * (i % 2 === 0 ? 1 : -1) + i);
        ctx.beginPath();
        for (let k = 0; k < 7; k++) {
          const a = (k / 7) * Math.PI * 2;
          const rr = (30 + (i % 3) * 14) * (k % 2 === 0 ? 1 : 0.76);
          if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
          else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    } else if (sector._arenaId === 'black_hole') {
      ctx.save();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.12)';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 14; i++) {
        const a = (i / 14) * Math.PI * 2 + time * 0.08;
        const r0 = 130 + ((time * 40 + i * 50) % 280);
        ctx.beginPath();
        ctx.moveTo(w * 0.5 + Math.cos(a) * r0, h * 0.5 + Math.sin(a) * r0);
        ctx.lineTo(w * 0.5 + Math.cos(a) * (r0 + 28), h * 0.5 + Math.sin(a) * (r0 + 28));
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  function drawHazardsAndClouds(ctx, engine, particles) {
    // Enemy radiation clouds
    for (const c of engine.enemyClouds) {
      const alpha = Math.min(1, c.life / 1.2) * 0.26;
      const glow = particles.getGlow(c.color);
      if (glow) {
        ctx.save();
        ctx.globalAlpha = alpha * 1.4;
        ctx.drawImage(glow, c.x - c.radius * 1.15, c.y - c.radius * 1.15, c.radius * 2.3, c.radius * 2.3);
        ctx.restore();
      }
      ctx.save();
      ctx.globalAlpha = alpha * 1.6;
      ctx.strokeStyle = c.color;
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Player hazards
    for (const h of engine.hazards) {
      const t = Math.max(0, h.life / h.maxLife);
      if (h.kind === 'plasma_node') {
        const glow = particles.getGlow('orange');
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.65, t * 0.85);
        if (glow) ctx.drawImage(glow, h.x - h.radius * 1.2, h.y - h.radius * 1.2, h.radius * 2.4, h.radius * 2.4);
        ctx.strokeStyle = '#fb923c';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius * 0.72, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (h.kind === 'rail_corridor') {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = t * 0.55;
        ctx.strokeStyle = '#00f5ff';
        ctx.lineWidth = h.radius * 1.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(h.x1, h.y1);
        ctx.lineTo(h.x2, h.y2);
        ctx.stroke();
        ctx.globalAlpha = t * 0.9;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      } else if (h.kind === 'mine') {
        const blink = h.armTimer > 0 ? 0.5 : (0.65 + Math.sin(engine.time * 12) * 0.35);
        ctx.save();
        ctx.translate(h.x, h.y);
        ctx.globalAlpha = blink;
        ctx.strokeStyle = '#ff3b7f';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, h.radius, 0, Math.PI * 2);
        ctx.stroke();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + engine.time;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * h.radius, Math.sin(a) * h.radius);
          ctx.lineTo(Math.cos(a) * (h.radius + 5), Math.sin(a) * (h.radius + 5));
          ctx.stroke();
        }
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(0, 0, 3.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (h.kind === 'singularity' || h.kind === 'quasar') {
        ctx.save();
        ctx.translate(h.x, h.y);
        const pulse = 0.92 + Math.sin(engine.time * 10) * 0.08;
        const glow = particles.getGlow('violet');
        if (glow) {
          ctx.globalAlpha = 0.55;
          ctx.drawImage(glow, -h.radius, -h.radius, h.radius * 2, h.radius * 2);
        }
        ctx.rotate(engine.time * 2.8);
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.85;
        ctx.beginPath();
        ctx.ellipse(0, 0, h.radius * 0.65 * pulse, h.radius * 0.25 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.rotate(Math.PI * 0.5);
        ctx.beginPath();
        ctx.ellipse(0, 0, h.radius * 0.58 * pulse, h.radius * 0.22 * pulse, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#020208';
        ctx.beginPath();
        ctx.arc(0, 0, h.kind === 'quasar' ? 22 : 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }
    }

    // Solar flares telegraph
    for (const f of engine.solarFlares) {
      if (f.erupted) continue;
      const pct = 1 - Math.max(0, f.warnTimer / f.maxWarn);
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.strokeStyle = '#ff7a18';
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = 0.45 + pct * 0.5;
      ctx.beginPath();
      ctx.arc(0, 0, f.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(255, 122, 24, 0.22)';
      ctx.beginPath();
      ctx.arc(0, 0, f.radius * pct, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Supply pod
    if (engine.supplyPod) {
      const pod = engine.supplyPod;
      const pct = pod.progress / pod.captureTime;
      ctx.save();
      ctx.translate(pod.x, pod.y);
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.arc(0, 0, pod.radius, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      if (pct > 0) {
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 4.5;
        ctx.beginPath();
        ctx.arc(0, 0, pod.radius, -Math.PI * 0.5, -Math.PI * 0.5 + pct * Math.PI * 2);
        ctx.stroke();
      }
      ctx.rotate(engine.time * 1.4);
      ctx.fillStyle = 'rgba(6, 28, 22, 0.9)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.rect(-14, -14, 28, 28);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawPickups(ctx, engine, particles, worldW, worldH) {
    const halfW = (worldW || engine.viewW) * 0.5 + 40;
    const halfH = (worldH || engine.viewH) * 0.5 + 40;
    for (const pk of engine.pickups) {
      if (Math.abs(pk.x - engine.camX) > halfW || Math.abs(pk.y - engine.camY) > halfH) continue;
      ctx.save();
      ctx.translate(pk.x, pk.y);
      if (pk.kind === 'xp') {
        const col = pk.value >= 10 ? '#fbbf24' : (pk.value >= 5 ? '#a855f7' : (pk.value >= 2 ? '#34d399' : '#00f5ff'));
        const sz = pk.value >= 10 ? 7.5 : (pk.value >= 5 ? 6.5 : 5);
        const glow = particles.getGlow(col);
        if (glow) {
          ctx.globalAlpha = 0.55;
          ctx.drawImage(glow, -sz * 2.1, -sz * 2.1, sz * 4.2, sz * 4.2);
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.72, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.72, 0);
        ctx.closePath();
        ctx.fill();
      } else if (pk.kind === 'heal') {
        ctx.fillStyle = '#34d399';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.fillRect(-3.5, -9, 7, 18);
        ctx.fillRect(-9, -3.5, 18, 7);
        ctx.strokeRect(-9, -9, 18, 18);
      } else if (pk.kind === 'magnet') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 9, Math.PI, 0, false);
        ctx.stroke();
        ctx.fillStyle = '#fff';
        ctx.fillRect(-9, 0, 3, 7);
        ctx.fillRect(6, 0, 3, 7);
      } else if (pk.kind === 'nova') {
        ctx.rotate(engine.time * 4);
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4;
          const r = k % 2 === 0 ? 11 : 4.5;
          if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.stroke();
      } else if (pk.kind === 'credit') {
        ctx.fillStyle = '#fbbf24';
        ctx.beginPath();
        for (let k = 0; k < 6; k++) {
          const a = (k * Math.PI) / 3 + engine.time * 2;
          if (k === 0) ctx.moveTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
          else ctx.lineTo(Math.cos(a) * 6.5, Math.sin(a) * 6.5);
        }
        ctx.closePath();
        ctx.fill();
      } else if (pk.kind === 'chest') {
        const pulse = 1 + Math.sin(engine.time * 8) * 0.14;
        const glow = particles.getGlow('gold');
        if (glow) {
          ctx.globalAlpha = 0.85;
          ctx.drawImage(glow, -30 * pulse, -30 * pulse, 60 * pulse, 60 * pulse);
        }
        ctx.globalAlpha = 1;
        ctx.scale(pulse, pulse);
        ctx.fillStyle = '#1e1b2e';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.fillRect(-12, -10, 24, 20);
        ctx.strokeRect(-12, -10, 24, 20);
        ctx.beginPath();
        ctx.moveTo(-12, -2);
        ctx.lineTo(12, -2);
        ctx.stroke();
        ctx.fillStyle = '#fde047';
        ctx.fillRect(-3, -5, 6, 6);
      }
      ctx.restore();
    }
  }

  function drawEnemy(ctx, e, time, particles) {
    const col = e.flashTimer > 0 ? '#ffffff' : (e.slowTimer > 0 ? '#67e8f9' : e.color);

    // Leviathan articulated segments drawn from tail to head
    if (e.type === 'leviathan' && e.segments) {
      for (let i = e.segments.length - 1; i >= 1; i--) {
        const seg = e.segments[i];
        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.fillStyle = 'rgba(18, 6, 34, 0.9)';
        ctx.beginPath();
        ctx.arc(0, 0, seg.radius, 0, Math.PI * 2);
        ctx.fill();
        doubleStroke(ctx, e.flashTimer > 0 ? '#ffffff' : (i % 2 === 0 ? '#a855f7' : '#ff3b7f'), 2.2, 0.35);
        ctx.restore();
      }
    }

    // Sniper warning laser line
    if (e.type === 'sniper' && e.aiState === 'aim') {
      const locked = e.aiTimer <= 0.3;
      ctx.save();
      ctx.strokeStyle = locked ? '#ff1744' : '#ff5252';
      ctx.globalAlpha = locked ? 0.95 : 0.48;
      ctx.lineWidth = locked ? 2.5 : 1.4;
      if (!locked) ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(e.x, e.y);
      ctx.lineTo(e.x + Math.cos(e.sniperTargetAngle) * 700, e.y + Math.sin(e.sniperTargetAngle) * 700);
      ctx.stroke();
      ctx.restore();
    }

    // Singularity Core gamma beam telegraph & active beams (2 in P1, 3 in Phase 2!)
    if (e.type === 'singularity_core' && (e.beamWarnTimer > 0 || e.beamActive)) {
      const beamCount = e.phase2 ? 3 : 2;
      ctx.save();
      for (let k = 0; k < beamCount; k++) {
        const a = e.beamAngle + (k * Math.PI * 2) / beamCount;
        const x2 = e.x + Math.cos(a) * 700;
        const y2 = e.y + Math.sin(a) * 700;
        if (e.beamActive) {
          ctx.globalCompositeOperation = 'lighter';
          ctx.strokeStyle = e.phase2 ? '#ff3b7f' : '#00f5ff';
          ctx.lineWidth = 22;
          ctx.globalAlpha = 0.35;
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(x2, y2); ctx.stroke();
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 7;
          ctx.globalAlpha = 0.95;
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#ff3b7f';
          ctx.lineWidth = 2;
          ctx.setLineDash([10, 8]);
          ctx.globalAlpha = 0.68;
          ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(x2, y2); ctx.stroke();
        }
      }
      ctx.restore();
    }

    // Gravity Inhibitor slow field aura
    if (e.type === 'grav_inhibitor') {
      ctx.save();
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.36)';
      ctx.fillStyle = 'rgba(168, 85, 247, 0.08)';
      ctx.lineWidth = 1.6;
      ctx.setLineDash([7, 7]);
      ctx.beginPath();
      ctx.arc(e.x, e.y, 145, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Boss Phase 2 enraged halo
    if (e.isBoss && e.phase2) {
      ctx.save();
      ctx.strokeStyle = '#ff1744';
      ctx.globalAlpha = 0.45 + Math.sin(time * 14) * 0.25;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.radius + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    ctx.save();
    ctx.translate(e.x, e.y);

    // Elite gold halo ring
    if (e.elite) {
      ctx.save();
      ctx.strokeStyle = '#fbbf24';
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.rotate(time * 2.2);
      ctx.beginPath();
      ctx.arc(0, 0, e.radius + 7, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle soft glow for bosses & elites
    if (e.isBoss || e.elite) {
      const glow = particles.getGlow(e.color);
      if (glow) {
        const gr = e.radius * 2.1;
        ctx.globalAlpha = 0.38;
        ctx.drawImage(glow, -gr, -gr, gr * 2, gr * 2);
        ctx.globalAlpha = 1;
      }
    }

    const r = e.radius;
    ctx.fillStyle = 'rgba(10, 6, 18, 0.88)';

    if (e.type === 'void_parasite') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r * 1.15, 0);
      ctx.lineTo(-r * 0.9, -r * 0.72);
      ctx.lineTo(-r * 0.45, 0);
      ctx.lineTo(-r * 0.9, r * 0.72);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 1.8, 0.3);
    } else if (e.type === 'pirate_drone') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r, 0);
      ctx.lineTo(-r * 0.4, -r * 0.95);
      ctx.lineTo(-r, -r * 0.4);
      ctx.lineTo(-r * 0.55, 0);
      ctx.lineTo(-r, r * 0.4);
      ctx.lineTo(-r * 0.4, r * 0.95);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.0, 0.32);
      if (e.shooter) {
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(2, 0, 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (e.type === 'asteroid') {
      ctx.rotate(e.rot);
      ctx.beginPath();
      const poly = e.poly || [];
      for (let i = 0; i < poly.length; i++) {
        if (i === 0) ctx.moveTo(poly[i].x, poly[i].y);
        else ctx.lineTo(poly[i].x, poly[i].y);
      }
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.1, 0.3);
    } else if (e.type === 'kamikaze') {
      ctx.rotate(e.angle);
      const pulse = e.aiState === 'charge' ? 1 + Math.sin(time * 36) * 0.14 : 1;
      ctx.scale(pulse, pulse);
      ctx.beginPath();
      ctx.moveTo(r * 1.45, 0);
      ctx.lineTo(-r * 0.85, -r * 0.72);
      ctx.lineTo(-r * 0.35, 0);
      ctx.lineTo(-r * 0.85, r * 0.72);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, e.aiState === 'charge' ? '#fde047' : col, 2.2, 0.38);
    } else if (e.type === 'sniper') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r * 1.35, 0);
      ctx.lineTo(0, -r * 0.62);
      ctx.lineTo(-r * 1.15, 0);
      ctx.lineTo(0, r * 0.62);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.0, 0.34);
    } else if (e.type === 'shield_cruiser') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.2, 0.3);
      // 120° frontal directional shield arc
      ctx.strokeStyle = '#00f5ff';
      ctx.lineWidth = 4.2;
      ctx.beginPath();
      ctx.arc(0, 0, r + 6, -Math.PI / 3, Math.PI / 3);
      ctx.stroke();
    } else if (e.type === 'nebula_jelly') {
      const wobble = 1 + Math.sin(time * 5 + e.id) * 0.08;
      ctx.scale(wobble, 1 / wobble);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.85, Math.PI, 0, false);
      ctx.lineTo(r * 0.8, r * 0.6);
      ctx.lineTo(0, r * 0.2);
      ctx.lineTo(-r * 0.8, r * 0.6);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.1, 0.35);
    } else if (e.type === 'enemy_carrier') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r * 0.95, -r * 0.4);
      ctx.lineTo(r * 0.95, r * 0.4);
      ctx.lineTo(-r * 0.85, r * 0.85);
      ctx.lineTo(-r * 1.0, 0);
      ctx.lineTo(-r * 0.85, -r * 0.85);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.5, 0.38);
      ctx.fillStyle = '#fde047';
      ctx.fillRect(-5, -5, 10, 10);
    } else if (e.type === 'grav_inhibitor') {
      ctx.rotate(e.rot || time);
      ctx.beginPath();
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2;
        if (k === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
        else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.4, 0.42);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'laser_weaver') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r * 1.2, 0);
      ctx.lineTo(-r * 0.3, -r * 0.95);
      ctx.lineTo(-r * 0.9, -r * 0.25);
      ctx.lineTo(-r * 0.9, r * 0.25);
      ctx.lineTo(-r * 0.3, r * 0.95);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 2.2, 0.4);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-4, -8); ctx.lineTo(-4, 8); ctx.stroke();
    } else if (e.type === 'dreadnought') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r * 1.1, 0);
      ctx.lineTo(r * 0.35, -r * 0.82);
      ctx.lineTo(-r * 0.78, -r * 0.92);
      ctx.lineTo(-r * 0.95, -r * 0.32);
      ctx.lineTo(-r * 0.6, 0);
      ctx.lineTo(-r * 0.95, r * 0.32);
      ctx.lineTo(-r * 0.78, r * 0.92);
      ctx.lineTo(r * 0.35, r * 0.82);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 3.0, 0.45);
      ctx.fillStyle = '#fde047';
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'leviathan') {
      ctx.rotate(e.angle);
      ctx.beginPath();
      ctx.moveTo(r * 1.35, 0);
      ctx.lineTo(r * 0.2, -r * 0.95);
      ctx.lineTo(-r * 0.85, -r * 0.75);
      ctx.lineTo(-r * 0.55, 0);
      ctx.lineTo(-r * 0.85, r * 0.75);
      ctx.lineTo(r * 0.2, r * 0.95);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 3.0, 0.45);
      ctx.fillStyle = '#00f5ff';
      ctx.beginPath(); ctx.arc(r * 0.4, -r * 0.32, 4, 0, Math.PI * 2); ctx.arc(r * 0.4, r * 0.32, 4, 0, Math.PI * 2); ctx.fill();
    } else if (e.type === 'singularity_core') {
      ctx.rotate(time * 1.6);
      ctx.strokeStyle = e.pullPhase ? '#00f5ff' : '#ff3b7f';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k * Math.PI) / 4;
        const rr = k % 2 === 0 ? r * 0.95 : r * 0.62;
        if (k === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
        else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      }
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, col, 3.2, 0.5);
      ctx.fillStyle = '#020208';
      ctx.beginPath(); ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
    }

    ctx.restore();
  }

  function drawAlliesAndOrbitals(ctx, engine, particles) {
    // Orbitals / Dyson Ring
    if (engine.orbitalsView) {
      const ov = engine.orbitalsView;
      if (ov.evolved) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#ff7a18';
        ctx.globalAlpha = 0.28;
        ctx.lineWidth = 24;
        ctx.beginPath();
        ctx.arc(ov.x, ov.y, ov.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#fde047';
        ctx.globalAlpha = 0.9;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
      } else {
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 245, 255, 0.14)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(ov.x, ov.y, ov.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        for (let i = 0; i < ov.count; i++) {
          const a = ov.angle + (i * Math.PI * 2) / ov.count;
          const bx = ov.x + Math.cos(a) * ov.radius;
          const by = ov.y + Math.sin(a) * ov.radius;
          ctx.save();
          ctx.translate(bx, by);
          ctx.rotate(engine.time * 7);
          const glow = particles.getGlow('cyan');
          if (glow) {
            ctx.globalAlpha = 0.6;
            ctx.drawImage(glow, -ov.bladeR * 1.8, -ov.bladeR * 1.8, ov.bladeR * 3.6, ov.bladeR * 3.6);
            ctx.globalAlpha = 1;
          }
          ctx.fillStyle = '#061428';
          ctx.beginPath();
          for (let k = 0; k < 4; k++) {
            const ka = (k * Math.PI) / 2;
            const r = k % 2 === 0 ? ov.bladeR : ov.bladeR * 0.45;
            if (k === 0) ctx.moveTo(Math.cos(ka) * r, Math.sin(ka) * r);
            else ctx.lineTo(Math.cos(ka) * r, Math.sin(ka) * r);
          }
          ctx.closePath();
          ctx.fill();
          doubleStroke(ctx, '#00f5ff', 2, 0.35);
          ctx.restore();
        }
      }
    }

    // Beacon turrets
    for (const t of engine.turrets) {
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.fillStyle = 'rgba(6, 22, 18, 0.9)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.rect(-9, -9, 18, 18);
      ctx.fill();
      ctx.stroke();
      ctx.rotate(t.angle);
      ctx.strokeStyle = '#a7f3d0';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(15, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Interceptor drones / Phantom fleet
    for (const d of engine.drones) {
      ctx.save();
      ctx.translate(d.x, d.y);
      ctx.rotate(d.angle);
      ctx.fillStyle = 'rgba(10, 12, 26, 0.9)';
      ctx.beginPath();
      ctx.moveTo(11, 0);
      ctx.lineTo(-7, -7);
      ctx.lineTo(-4, 0);
      ctx.lineTo(-7, 7);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, d.evolved ? '#e879f9' : '#fbbf24', 1.8, 0.38);
      ctx.restore();
    }

    // Harvester probes
    for (const pr of engine.probes) {
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(engine.time * 4);
      ctx.fillStyle = 'rgba(6, 20, 26, 0.9)';
      ctx.beginPath();
      ctx.moveTo(0, -9); ctx.lineTo(8, 0); ctx.lineTo(0, 9); ctx.lineTo(-8, 0);
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, '#2dd4bf', 1.8, 0.38);
      ctx.restore();
    }
  }

  function drawProjectiles(ctx, engine, particles, worldW, worldH) {
    const projHalfW = (worldW || engine.viewW) * 0.5 + 50;
    const projHalfH = (worldH || engine.viewH) * 0.5 + 50;
    const bulHalfW = (worldW || engine.viewW) * 0.5 + 30;
    const bulHalfH = (worldH || engine.viewH) * 0.5 + 30;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    for (const pr of engine.projectiles) {
      if (Math.abs(pr.x - engine.camX) > projHalfW || Math.abs(pr.y - engine.camY) > projHalfH) continue;
      // Ribbon trail for missiles & boomerangs
      if (pr.trail && pr.trail.length > 1) {
        ctx.save();
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = pr.kind === 'boomerang' ? 3 : 2.6;
        ctx.globalAlpha = 0.4;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pr.trail[0].x, pr.trail[0].y);
        for (let ti = 1; ti < pr.trail.length; ti++) ctx.lineTo(pr.trail[ti].x, pr.trail[ti].y);
        ctx.stroke();
        ctx.restore();
      }
      const glow = particles.getGlow(pr.color);
      if (pr.kind === 'boomerang') {
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(pr.spin);
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.arc(0, 0, pr.radius, -1.2, 1.2);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.restore();
      } else if (pr.kind === 'plasma' || pr.kind === 'drone_bolt' || pr.kind === 'turret_bolt' || pr.kind === 'frag') {
        const a = Math.atan2(pr.vy, pr.vx);
        const len = pr.kind === 'plasma' ? 14 : (pr.kind === 'frag' ? 8 : 11);
        ctx.strokeStyle = pr.color;
        ctx.lineWidth = pr.radius * 1.45;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(pr.x, pr.y);
        ctx.lineTo(pr.x - Math.cos(a) * len, pr.y - Math.sin(a) * len);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.4, pr.radius * 0.55);
        ctx.stroke();
      } else {
        // Missile / cluster bomb
        if (glow) ctx.drawImage(glow, pr.x - 14, pr.y - 14, 28, 28);
        const a = Math.atan2(pr.vy, pr.vx);
        ctx.save();
        ctx.translate(pr.x, pr.y);
        ctx.rotate(a);
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.moveTo(8, 0); ctx.lineTo(-6, -4); ctx.lineTo(-6, 4);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }

    // Enemy bullets
    for (const b of engine.enemyBullets) {
      if (Math.abs(b.x - engine.camX) > bulHalfW || Math.abs(b.y - engine.camY) > bulHalfH) continue;
      const glow = particles.getGlow(b.color);
      if (glow) ctx.drawImage(glow, b.x - b.radius * 2.8, b.y - b.radius * 2.8, b.radius * 5.6, b.radius * 5.6);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius * 0.58, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawOffscreenPointer(ctx, w, h, camX, camY, zoom, tx, ty, color, label) {
    const sx = (tx - camX) * zoom + w * 0.5;
    const sy = (ty - camY) * zoom + h * 0.5;
    const pad = 42;
    if (sx > pad && sx < w - pad && sy > pad && sy < h - pad) return;
    const angle = Math.atan2(ty - camY, tx - camX);
    const edgeX = Math.max(pad, Math.min(w - pad, sx));
    const edgeY = Math.max(pad + 48, Math.min(h - pad - 48, sy));
    ctx.save();
    ctx.translate(edgeX, edgeY);
    ctx.rotate(angle);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(14, 0); ctx.lineTo(-8, -8); ctx.lineTo(-4, 0); ctx.lineTo(-8, 8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    if (label) {
      ctx.save();
      ctx.font = '800 10px "Segoe UI", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillStyle = color;
      ctx.fillText(label, edgeX, edgeY + 18);
      ctx.restore();
    }
  }

  function drawTouchJoystick(ctx, stick) {
    const ox = stick.originX;
    const oy = stick.originY;
    const r = stick.maxR;
    let dx = stick.curX - ox;
    let dy = stick.curY - oy;
    const dist = Math.hypot(dx, dy);
    if (dist > r) {
      dx = (dx / dist) * r;
      dy = (dy / dist) * r;
    }
    const kx = ox + dx;
    const ky = oy + dy;

    ctx.save();
    // Base translucent ring
    ctx.fillStyle = 'rgba(6, 16, 32, 0.32)';
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.45)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Faint crosshair ticks
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.25)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(ox - r + 4, oy); ctx.lineTo(ox - r + 12, oy);
    ctx.moveTo(ox + r - 12, oy); ctx.lineTo(ox + r - 4, oy);
    ctx.moveTo(ox, oy - r + 4); ctx.lineTo(ox, oy - r + 12);
    ctx.moveTo(ox, oy + r - 12); ctx.lineTo(ox, oy + r - 4);
    ctx.stroke();

    // Connecting vector line
    if (dist > 4) {
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(kx, ky);
      ctx.stroke();
    }

    // Thumb knob
    ctx.fillStyle = 'rgba(0, 245, 255, 0.28)';
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(kx, ky, 21, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.beginPath();
    ctx.arc(kx, ky, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawArenaBlackHole(ctx, engine) {
    if (!engine.arena || !engine.arena.blackHole) return;
    const bh = engine.blackHolePos || { x: 0, y: 0 };
    ctx.save();
    ctx.translate(bh.x, bh.y);
    const glow = engine.particles.getGlow('violet');
    if (glow) {
      ctx.globalAlpha = 0.52;
      ctx.drawImage(glow, -210, -210, 420, 420);
    }
    ctx.globalAlpha = 0.25;
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 2;
    ctx.setLineDash([12, 10]);
    ctx.save();
    ctx.rotate(engine.time * 0.35);
    ctx.beginPath();
    ctx.arc(0, 0, 320, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.setLineDash([]);
    ctx.globalAlpha = 0.85;
    ctx.save();
    ctx.rotate(engine.time * 1.1);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.ellipse(0, 0, 102, 46, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#00f5ff';
    ctx.lineWidth = 2.5;
    ctx.rotate(Math.PI * 0.5);
    ctx.beginPath();
    ctx.ellipse(0, 0, 92, 38, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = '#010105';
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ff3b7f';
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.restore();
  }

  function drawEnemyHpBar(ctx, e) {
    if (e.isBoss || e.hp >= e.maxHp) return;
    if (!(e.elite || e.type === 'shield_cruiser' || (e.type === 'asteroid' && !e.isMini))) return;
    const bw = Math.max(26, e.radius * 1.6);
    const bh = 3;
    const bx = e.x - bw * 0.5;
    const by = e.y - e.radius - 10;
    const pct = Math.max(0, Math.min(1, e.hp / Math.max(1, e.maxHp)));
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(bx, by, bw, bh);
    ctx.fillStyle = e.elite ? '#fbbf24' : '#ff3b7f';
    ctx.fillRect(bx, by, bw * pct, bh);
    ctx.restore();
  }

  function drawMiniRadar(ctx, engine, w, h) {
    const mobile = w < 640 || h < 520;
    const r = mobile ? 32 : 46;
    const cx = w - r - (mobile ? 12 : 16);
    const cy = mobile ? 66 + r : 72 + r;
    const range = 920;
    const scale = r / range;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.fillStyle = 'rgba(4, 10, 24, 0.72)';
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.42)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, r - 1, 0, Math.PI * 2);
    ctx.clip();

    // Inner range ring + sweep
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.5, 0, Math.PI * 2);
    ctx.stroke();
    const sweep = engine.time * 2.2;
    ctx.strokeStyle = 'rgba(0, 245, 255, 0.45)';
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(sweep) * r, Math.sin(sweep) * r);
    ctx.stroke();

    const p = engine.player;
    const plot = (wx, wy, col, dotR, clampEdge = false) => {
      let rx = (wx - p.x) * scale;
      let ry = (wy - p.y) * scale;
      const d = Math.hypot(rx, ry);
      if (d > r - 3) {
        if (!clampEdge) return;
        rx = (rx / d) * (r - 4);
        ry = (ry / d) * (r - 4);
      }
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(rx, ry, dotR, 0, Math.PI * 2);
      ctx.fill();
    };

    if (engine.arena && engine.arena.blackHole) {
      plot(0, 0, '#a855f7', 3.5, true);
    }

    // Enemies (sample normal enemies lightly, highlight elites & bosses)
    let normalDrawn = 0;
    for (let i = 0; i < engine.enemies.length; i++) {
      const e = engine.enemies[i];
      if (e.isBoss) plot(e.x, e.y, '#ff3b7f', 4.2, true);
      else if (e.elite) plot(e.x, e.y, '#fbbf24', 2.6, false);
      else if (normalDrawn < 45 && i % 2 === 0) {
        plot(e.x, e.y, 'rgba(255, 92, 128, 0.55)', 1.25, false);
        normalDrawn++;
      }
    }

    // Important pickups
    for (let i = 0; i < engine.pickups.length; i++) {
      const pk = engine.pickups[i];
      if (pk.kind === 'chest') plot(pk.x, pk.y, '#fde047', 3.2, true);
      else if (pk.kind === 'heal') plot(pk.x, pk.y, '#34d399', 2.0, false);
      else if (pk.kind === 'magnet' || pk.kind === 'nova') plot(pk.x, pk.y, '#38bdf8', 2.1, false);
    }
    if (engine.supplyPod) plot(engine.supplyPod.x, engine.supplyPod.y, '#34d399', 3.6, true);
    if (engine.merchantStation) plot(engine.merchantStation.x, engine.merchantStation.y, '#fbbf24', 3.8, true);

    // Player center dot
    ctx.fillStyle = '#00f5ff';
    ctx.beginPath();
    ctx.arc(0, 0, 2.6, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
    ctx.restore();
  }

  function drawDangerEdgePulse(ctx, engine, w, h) {
    const lowHp = engine.player.hp / Math.max(1, engine.stats.maxHp) <= 0.32;
    const pulseLow = lowHp ? (0.14 + Math.sin(engine.time * 7) * 0.08) : 0;
    const alpha = Math.max(engine.dangerFlash * 0.45, pulseLow);
    if (alpha <= 0.02) return;
    ctx.save();
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, Math.min(w, h) * 0.3, w * 0.5, h * 0.5, Math.max(w, h) * 0.68);
    grad.addColorStop(0, 'rgba(255, 30, 80, 0)');
    grad.addColorStop(1, `rgba(255, 30, 80, ${Math.min(0.65, alpha)})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  function renderGame(ctx, engine) {
    const w = engine.viewW;
    const h = engine.viewH;
    const zoom = engine.camZoom || 1;
    const worldW = w / zoom;
    const worldH = h / zoom;
    const sector = { ...VV.config.getSector(engine.time), _arenaId: engine.arena ? engine.arena.id : 'nebula' };
    const shakeX = engine.shake > 0 ? (Math.random() - 0.5) * engine.shake * 2.2 : 0;
    const shakeY = engine.shake > 0 ? (Math.random() - 0.5) * engine.shake * 2.2 : 0;
    const camX = engine.camX + shakeX;
    const camY = engine.camY + shakeY;

    drawBackground(ctx, w, h, camX, camY, engine.time, sector);

    if (engine.mode === 'menu') {
      // Subtle ambient drifting vector diamonds in menu mode
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.16)';
      ctx.lineWidth = 1.4;
      for (let i = 0; i < 4; i++) {
        const a = engine.time * 0.12 * (i % 2 === 0 ? 1 : -1) + i;
        ctx.save();
        ctx.rotate(a);
        const sz = 160 + i * 75;
        ctx.strokeRect(-sz, -sz, sz * 2, sz * 2);
        ctx.restore();
      }
      ctx.restore();
      return;
    }

    ctx.save();
    ctx.translate(w * 0.5, h * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-camX, -camY);

    drawArenaBlackHole(ctx, engine);
    drawHazardsAndClouds(ctx, engine, engine.particles);

    // Merchant Station beacon
    if (engine.merchantStation) {
      const m = engine.merchantStation;
      ctx.save();
      ctx.translate(m.x, m.y);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2.4;
      ctx.setLineDash([8, 6]);
      ctx.beginPath(); ctx.arc(0, 0, m.radius, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      ctx.rotate(engine.time * 0.8);
      ctx.fillStyle = 'rgba(28, 22, 8, 0.9)';
      ctx.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = (k * Math.PI) / 3;
        if (k === 0) ctx.moveTo(Math.cos(a) * 20, Math.sin(a) * 20);
        else ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
      }
      ctx.closePath();
      ctx.fill();
      doubleStroke(ctx, '#fbbf24', 2.4, 0.45);
      ctx.restore();
    }

    // Sweeping enemy laser walls (from Laser Weaver)
    for (const l of engine.enemyLasers) {
      ctx.save();
      if (l.active) {
        ctx.globalCompositeOperation = 'lighter';
        ctx.strokeStyle = '#2dd4bf';
        ctx.lineWidth = 14;
        ctx.globalAlpha = 0.4;
        ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 4;
        ctx.globalAlpha = 0.95;
        ctx.stroke();
      } else {
        ctx.strokeStyle = '#ff3b7f';
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.globalAlpha = 0.72;
        ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke();
      }
      ctx.restore();
    }

    drawPickups(ctx, engine, engine.particles, worldW, worldH);

    // Enemies
    for (const e of engine.enemies) {
      if (!e.isBoss && (Math.abs(e.x - camX) > worldW * 0.5 + 80 || Math.abs(e.y - camY) > worldH * 0.5 + 80)) continue;
      drawEnemy(ctx, e, engine.time, engine.particles);
      drawEnemyHpBar(ctx, e);
    }

    drawAlliesAndOrbitals(ctx, engine, engine.particles);

    // Carrier Omega assault drones
    if (engine.omegaDrones && engine.omegaDrones.length > 0) {
      for (const od of engine.omegaDrones) {
        ctx.save();
        ctx.translate(od.x, od.y);
        ctx.rotate(od.angle);
        ctx.fillStyle = '#241a04';
        ctx.beginPath();
        ctx.moveTo(13, 0); ctx.lineTo(-8, -8); ctx.lineTo(-4, 0); ctx.lineTo(-8, 8);
        ctx.closePath(); ctx.fill();
        doubleStroke(ctx, '#fde047', 2, 0.5);
        ctx.restore();
      }
    }

    // Player ship (with ribbon trail, active neon skin & Overdrive aura)
    const p = engine.player;
    const shipCols = engine.getActiveShipColors ? engine.getActiveShipColors() : { color: engine.ship.color, secondary: engine.ship.secondary };
    if (engine.playerTrail && engine.playerTrail.length > 1) {
      ctx.save();
      ctx.strokeStyle = engine.overdriveActiveTimer > 0 ? '#fde047' : shipCols.color;
      ctx.lineWidth = engine.overdriveActiveTimer > 0 ? 5 : 3;
      ctx.globalAlpha = engine.overdriveActiveTimer > 0 ? 0.5 : 0.25;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(engine.playerTrail[0].x, engine.playerTrail[0].y);
      for (let ti = 1; ti < engine.playerTrail.length; ti++) ctx.lineTo(engine.playerTrail[ti].x, engine.playerTrail[ti].y);
      ctx.stroke();
      ctx.restore();
    }
    ctx.save();
    ctx.translate(p.x, p.y);
    if (engine.overdriveActiveTimer > 0) {
      ctx.strokeStyle = engine.ship.id === 'bastion' ? '#34d399' : '#fde047';
      ctx.lineWidth = 3.2;
      ctx.globalAlpha = 0.65 + Math.sin(engine.time * 16) * 0.25;
      ctx.beginPath();
      ctx.arc(0, 0, engine.ship.id === 'bastion' ? 78 : p.radius + 16, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    if (p.shield > 1) {
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.35)';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(0, 0, p.radius + 9, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (p.hpInvuln > 0 && Math.floor(engine.time * 20) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }
    ctx.rotate(p.angle);
    drawShipGeometry(ctx, engine.ship.id, p.dashing ? '#ffffff' : shipCols.color, shipCols.secondary, engine.time, p.moving);
    ctx.restore();

    drawProjectiles(ctx, engine, engine.particles, worldW, worldH);
    engine.particles.render(ctx, camX, camY, worldW, worldH);

    ctx.restore();

    drawDangerEdgePulse(ctx, engine, w, h);

    // Off-screen radar pointers (boss, supply pod & merchant)
    for (const e of engine.enemies) {
      if (e.isBoss) {
        drawOffscreenPointer(ctx, w, h, camX, camY, zoom, e.x, e.y, e.color, 'JEFE');
      }
    }
    if (engine.supplyPod) {
      drawOffscreenPointer(ctx, w, h, camX, camY, zoom, engine.supplyPod.x, engine.supplyPod.y, '#34d399', 'CÁPSULA');
    }
    if (engine.merchantStation) {
      drawOffscreenPointer(ctx, w, h, camX, camY, zoom, engine.merchantStation.x, engine.merchantStation.y, '#fbbf24', 'MERCADER');
    }

    // Translucent circular Mini-Radar during active gameplay
    if (engine.mode === 'playing') {
      drawMiniRadar(ctx, engine, w, h);
    }

    // Floating virtual joystick on touch screens
    if (engine.mode === 'playing' && engine.touchStick && engine.touchStick.active) {
      drawTouchJoystick(ctx, engine.touchStick);
    }

    // Subtle mouse reticle in manual aim mode (desktop only)
    if (!engine.isTouchDevice && VV.storage.get().settings.aimMode === 'mouse' && engine.mode === 'playing') {
      ctx.save();
      ctx.translate(engine.mouseX, engine.mouseY);
      ctx.strokeStyle = 'rgba(0, 245, 255, 0.72)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 10, 0, Math.PI * 2);
      ctx.moveTo(-14, 0); ctx.lineTo(-6, 0);
      ctx.moveTo(6, 0); ctx.lineTo(14, 0);
      ctx.moveTo(0, -14); ctx.lineTo(0, -6);
      ctx.moveTo(0, 6); ctx.lineTo(0, 14);
      ctx.stroke();
      ctx.restore();
    }
  }

  function generateRunCardPng(engine) {
    if (typeof document === 'undefined' || !document.createElement) return null;
    const c = document.createElement('canvas');
    c.width = 800;
    c.height = 440;
    const ctx = c.getContext('2d');
    if (!ctx) return null;

    const grad = ctx.createLinearGradient(0, 0, 800, 440);
    grad.addColorStop(0, '#04060d');
    grad.addColorStop(1, '#0c1028');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 440);

    ctx.strokeStyle = engine.victoryEarned ? '#fbbf24' : '#00f5ff';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, 772, 412);

    ctx.fillStyle = '#00f5ff';
    ctx.font = '900 32px "Segoe UI", sans-serif';
    ctx.fillText('VOID VANGUARD', 44, 62);

    ctx.fillStyle = engine.victoryEarned ? '#fbbf24' : '#ff3b7f';
    ctx.font = '800 18px "Segoe UI", sans-serif';
    const badge = engine.victoryEarned
      ? (engine.dailyMode ? '★ DESAFÍO DIARIO COMPLETADO' : '★ VICTORIA ESTELAR')
      : 'REPORTE DE MISIÓN';
    ctx.fillText(`${badge}  ·  ${engine.arena.shortName.toUpperCase()}  ·  PELIGRO ${engine.threatLevel}`, 44, 92);

    const cols = engine.getActiveShipColors();
    ctx.save();
    ctx.translate(116, 200);
    ctx.rotate(-0.35);
    ctx.scale(2.8, 2.8);
    drawShipGeometry(ctx, engine.ship.id, cols.color, cols.secondary, 0.4, true);
    ctx.restore();

    ctx.fillStyle = cols.color;
    ctx.font = '800 18px "Segoe UI", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(engine.ship.name, 116, 286);
    ctx.textAlign = 'left';

    const stats = [
      ['TIEMPO', VV.config.formatTime(engine.time), '#00f5ff'],
      ['NIVEL', String(engine.level), '#a855f7'],
      ['BAJAS', String(engine.kills), '#34d399'],
      ['COMBO MÁX', `${engine.maxCombo}x`, '#fbbf24'],
      ['EVOLUCIONES', `${engine.runEvolutions}/6`, '#fde047'],
      ['CRÉDITOS', `+${engine.finalCredits || engine.runCredits}`, '#fbbf24'],
    ];
    stats.forEach(([k, v, col], idx) => {
      const x = 250 + (idx % 3) * 175;
      const y = 148 + Math.floor(idx / 3) * 76;
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      ctx.fillRect(x, y, 160, 62);
      ctx.fillStyle = '#93a7c4';
      ctx.font = '700 11px "Segoe UI", sans-serif';
      ctx.fillText(k, x + 12, y + 20);
      ctx.fillStyle = col;
      ctx.font = '900 22px "Segoe UI", sans-serif';
      ctx.fillText(v, x + 12, y + 48);
    });

    const wNames = engine.weapons.map((w) => {
      const def = VV.weapons.getWeaponDef(w.id);
      if (w.evolved && def && def.evolutionId) return `★ ${VV.weapons.getEvolutionDef(def.evolutionId).name}`;
      return def ? `${def.name} (${w.level})` : w.id;
    }).join('  ·  ');
    ctx.fillStyle = '#e2f5ff';
    ctx.font = '700 12px "Segoe UI", sans-serif';
    ctx.fillText(wNames.slice(0, 95), 44, 344);

    if (engine.relics.length > 0) {
      const rNames = engine.relics.map((id) => VV.config.getRelicById(id)?.name || id).join('  ·  ');
      ctx.fillStyle = '#fde68a';
      ctx.fillText(`Reliquias: ${rNames}`.slice(0, 95), 44, 368);
    }

    ctx.fillStyle = '#64748b';
    ctx.font = '700 13px "Segoe UI", sans-serif';
    ctx.fillText('Juega gratis en juego.serendipiacreaciones.cl', 44, 405);
    return c.toDataURL('image/png');
  }

  VV.renderer = {
    drawShipGeometry,
    drawShipPreview,
    renderGame,
    generateRunCardPng,
  };
})(globalThis.VV = globalThis.VV || {});
