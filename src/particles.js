((VV) => {
  'use strict';

  const GLOW_COLORS = {
    cyan: [0, 245, 255],
    magenta: [255, 59, 127],
    orange: [255, 130, 30],
    green: [52, 211, 153],
    violet: [168, 85, 247],
    gold: [251, 191, 36],
    white: [248, 250, 252],
    red: [255, 77, 109],
    lime: [163, 230, 53],
  };

  function colorToGlowKey(color) {
    if (!color) return 'cyan';
    if (GLOW_COLORS[color]) return color;
    const c = color.toLowerCase();
    if (c.includes('00f5ff') || c.includes('38bdf8') || c.includes('06b6d4')) return 'cyan';
    if (c.includes('ff3b7f') || c.includes('ec4899')) return 'magenta';
    if (c.includes('ff7a') || c.includes('f973')) return 'orange';
    if (c.includes('34d399') || c.includes('10b981')) return 'green';
    if (c.includes('a3e635') || c.includes('84cc16')) return 'lime';
    if (c.includes('a855f7') || c.includes('c084fc') || c.includes('8b5cf6')) return 'violet';
    if (c.includes('fbbf24') || c.includes('fde047') || c.includes('facc15')) return 'gold';
    if (c.includes('ff4d') || c.includes('ef4444')) return 'red';
    return 'white';
  }

  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.shards = [];
      this.rings = [];
      this.beams = [];
      this.ghosts = [];
      this.dmgTexts = [];
      this.glowSprites = Object.create(null);
      this.spritesReady = false;
    }

    initSprites() {
      if (this.spritesReady) return;
      if (typeof document === 'undefined' || !document.createElement) return;
      for (const [key, rgb] of Object.entries(GLOW_COLORS)) {
        const size = 64;
        const c = document.createElement('canvas');
        c.width = size;
        c.height = size;
        const g = c.getContext('2d');
        if (!g) return;
        const half = size / 2;
        const grad = g.createRadialGradient(half, half, 0, half, half, half);
        grad.addColorStop(0, `rgba(255,255,255,0.95)`);
        grad.addColorStop(0.22, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.85)`);
        grad.addColorStop(0.55, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0.24)`);
        grad.addColorStop(1, `rgba(${rgb[0]},${rgb[1]},${rgb[2]},0)`);
        g.fillStyle = grad;
        g.fillRect(0, 0, size, size);
        this.glowSprites[key] = c;
      }
      this.spritesReady = true;
    }

    clear() {
      this.particles.length = 0;
      this.shards.length = 0;
      this.rings.length = 0;
      this.beams.length = 0;
      this.ghosts.length = 0;
      this.dmgTexts.length = 0;
    }

    getGlow(color) {
      if (!this.spritesReady) this.initSprites();
      return this.glowSprites[colorToGlowKey(color)] || this.glowSprites.white || null;
    }

    spawn(x, y, vx, vy, color, size = 3, life = 0.35, drag = 0.94, shape = 'dot') {
      const cap = VV.config.CONSTANTS.MAX_PARTICLES;
      if (this.particles.length >= cap) {
        this.particles.shift();
      }
      this.particles.push({ x, y, vx, vy, color, size, life, maxLife: life, drag, shape });
    }

    burst(x, y, color, count = 10, speed = 150, size = 3.2, life = 0.38) {
      const cap = VV.config.CONSTANTS.MAX_PARTICLES;
      const room = Math.max(0, cap - this.particles.length);
      const n = room > 0 ? Math.min(count, Math.max(count, room)) : Math.min(4, count);
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.35 + Math.random() * 0.85);
        const l = life * (0.65 + Math.random() * 0.55);
        this.spawn(
          x,
          y,
          Math.cos(a) * sp,
          Math.sin(a) * sp,
          color,
          size * (0.7 + Math.random() * 0.65),
          l,
          0.93,
          i % 3 === 0 ? 'spark' : 'dot'
        );
      }
    }

    shatter(x, y, radius, color, count = 10) {
      const cap = VV.config.CONSTANTS.MAX_SHARDS || 140;
      for (let i = 0; i < count; i++) {
        if (this.shards.length >= cap) this.shards.shift();
        const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.45;
        const sp = 75 + Math.random() * 145 + radius * 1.4;
        const len = Math.max(7, radius * (0.42 + Math.random() * 0.42));
        const life = 0.55 + Math.random() * 0.55;
        this.shards.push({
          x: x + Math.cos(a) * radius * 0.45,
          y: y + Math.sin(a) * radius * 0.45,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          angle: a + Math.random() * Math.PI,
          vAngle: (Math.random() - 0.5) * 11,
          len,
          color,
          life,
          maxLife: life,
        });
      }
    }

    ring(x, y, maxRadius, color = '#00f5ff', life = 0.36, lineWidth = 3, startRadius = 6) {
      if (this.rings.length > 45) this.rings.shift();
      this.rings.push({ x, y, r: startRadius, startR: startRadius, maxR: maxRadius, color, life, maxLife: life, lineWidth });
    }

    beam(x1, y1, x2, y2, color = '#00f5ff', width = 4, life = 0.14, jagged = false) {
      if (this.beams.length > 50) this.beams.shift();
      let points = null;
      if (jagged) {
        points = [{ x: x1, y: y1 }];
        const segs = 5;
        const dx = x2 - x1;
        const dy = y2 - y1;
        const len = Math.hypot(dx, dy) || 1;
        const nx = -dy / len;
        const ny = dx / len;
        for (let i = 1; i < segs; i++) {
          const t = i / segs;
          const jitter = (Math.random() - 0.5) * 20;
          points.push({ x: x1 + dx * t + nx * jitter, y: y1 + dy * t + ny * jitter });
        }
        points.push({ x: x2, y: y2 });
      }
      this.beams.push({ x1, y1, x2, y2, color, width, life, maxLife: life, points });
    }

    ghost(x, y, angle, color = '#00f5ff', life = 0.22, shipId = 'interceptor') {
      if (this.ghosts.length > 24) this.ghosts.shift();
      this.ghosts.push({ x, y, angle, color, life, maxLife: life, shipId });
    }

    dmgText(x, y, text, color = '#f8fafc', crit = false, scale = 1) {
      if (VV.storage && !VV.storage.get().settings.damageNumbers) return;
      const cap = VV.config.CONSTANTS.MAX_DMG_TEXTS;
      if (this.dmgTexts.length >= cap) this.dmgTexts.shift();
      this.dmgTexts.push({
        x: x + (Math.random() - 0.5) * 14,
        y: y - 10 + (Math.random() - 0.5) * 6,
        vy: crit ? -62 : -44,
        text: String(text),
        color,
        crit,
        scale: crit ? scale * 1.25 : scale,
        life: crit ? 0.65 : 0.48,
        maxLife: crit ? 0.65 : 0.48,
      });
    }

    update(dt) {
      const pDragBase = dt * 60;
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const d = Math.pow(p.drag, pDragBase);
        p.vx *= d;
        p.vy *= d;
      }

      const shardDrag = Math.pow(0.95, pDragBase);
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const s = this.shards[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.shards.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= shardDrag;
        s.vy *= shardDrag;
        s.angle += s.vAngle * dt;
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) {
          this.rings.splice(i, 1);
          continue;
        }
        const t = 1 - r.life / r.maxLife;
        r.r = r.startR + (r.maxR - r.startR) * (1 - Math.pow(1 - t, 2.2));
      }

      for (let i = this.beams.length - 1; i >= 0; i--) {
        const b = this.beams[i];
        b.life -= dt;
        if (b.life <= 0) this.beams.splice(i, 1);
      }

      for (let i = this.ghosts.length - 1; i >= 0; i--) {
        const g = this.ghosts[i];
        g.life -= dt;
        if (g.life <= 0) this.ghosts.splice(i, 1);
      }

      for (let i = this.dmgTexts.length - 1; i >= 0; i--) {
        const t = this.dmgTexts[i];
        t.life -= dt;
        if (t.life <= 0) {
          this.dmgTexts.splice(i, 1);
          continue;
        }
        t.y += t.vy * dt;
        t.vy *= Math.pow(0.92, pDragBase);
      }
    }

    render(ctx, camX, camY, w, h) {
      const halfW = w * 0.5 + 80;
      const halfH = h * 0.5 + 80;

      // Dash afterimage ghosts
      for (const g of this.ghosts) {
        const a = Math.max(0, g.life / g.maxLife) * 0.48;
        ctx.save();
        ctx.translate(g.x, g.y);
        ctx.rotate(g.angle);
        ctx.globalAlpha = a;
        ctx.strokeStyle = g.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(18, 0);
        ctx.lineTo(-12, -11);
        ctx.lineTo(-7, 0);
        ctx.lineTo(-12, 11);
        ctx.closePath();
        ctx.stroke();
        ctx.restore();
      }

      // Expanding neon rings
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (const r of this.rings) {
        if (Math.abs(r.x - camX) > halfW + r.maxR || Math.abs(r.y - camY) > halfH + r.maxR) continue;
        const t = Math.max(0, r.life / r.maxLife);
        ctx.globalAlpha = t * 0.75;
        ctx.strokeStyle = r.color;
        ctx.lineWidth = Math.max(1, r.lineWidth * t);
        ctx.beginPath();
        ctx.arc(r.x, r.y, Math.max(1, r.r), 0, Math.PI * 2);
        ctx.stroke();
      }

      // Shattered neon vector line shards
      ctx.lineCap = 'round';
      for (const s of this.shards) {
        if (Math.abs(s.x - camX) > halfW || Math.abs(s.y - camY) > halfH) continue;
        const t = Math.max(0, s.life / s.maxLife);
        const hx = Math.cos(s.angle) * s.len * 0.5;
        const hy = Math.sin(s.angle) * s.len * 0.5;
        ctx.globalAlpha = t * 0.45;
        ctx.strokeStyle = s.color;
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.moveTo(s.x - hx, s.y - hy);
        ctx.lineTo(s.x + hx, s.y + hy);
        ctx.stroke();
        ctx.globalAlpha = t * 0.95;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.stroke();
      }

      // Laser beams & lightning arcs
      for (const b of this.beams) {
        const t = Math.max(0, b.life / b.maxLife);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        const trace = () => {
          ctx.beginPath();
          if (b.points) {
            ctx.moveTo(b.points[0].x, b.points[0].y);
            for (let i = 1; i < b.points.length; i++) ctx.lineTo(b.points[i].x, b.points[i].y);
          } else {
            ctx.moveTo(b.x1, b.y1);
            ctx.lineTo(b.x2, b.y2);
          }
          ctx.stroke();
        };
        ctx.globalAlpha = t * 0.45;
        ctx.strokeStyle = b.color;
        ctx.lineWidth = b.width * (1.8 + (1 - t) * 0.6);
        trace();
        ctx.globalAlpha = t * 0.95;
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = Math.max(1.2, b.width * 0.48);
        trace();
      }

      // Additive particles
      for (const p of this.particles) {
        if (Math.abs(p.x - camX) > halfW || Math.abs(p.y - camY) > halfH) continue;
        const t = Math.max(0, p.life / p.maxLife);
        ctx.globalAlpha = t;
        if (p.shape === 'spark') {
          ctx.strokeStyle = p.color;
          ctx.lineWidth = Math.max(1, p.size * 0.55);
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - p.vx * 0.032, p.y - p.vy * 0.032);
          ctx.stroke();
        } else {
          const glow = this.getGlow(p.color);
          const sz = p.size * (2.6 + t * 1.4);
          if (glow) {
            ctx.drawImage(glow, p.x - sz, p.y - sz, sz * 2, sz * 2);
          } else {
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * t, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      ctx.restore();

      // Floating damage texts
      if (this.dmgTexts.length > 0) {
        ctx.save();
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        for (const d of this.dmgTexts) {
          if (Math.abs(d.x - camX) > halfW || Math.abs(d.y - camY) > halfH) continue;
          const t = Math.max(0, d.life / d.maxLife);
          ctx.globalAlpha = Math.min(1, t * 1.4);
          ctx.font = `800 ${Math.round(13 * d.scale)}px "Segoe UI", system-ui, sans-serif`;
          ctx.fillStyle = 'rgba(0,0,0,0.65)';
          ctx.fillText(d.text, d.x + 1, d.y + 1);
          ctx.fillStyle = d.crit ? '#fde047' : d.color;
          ctx.fillText(d.text, d.x, d.y);
        }
        ctx.restore();
      }
    }
  }

  VV.particles = {
    ParticleSystem,
    colorToGlowKey,
  };
})(globalThis.VV = globalThis.VV || {});
