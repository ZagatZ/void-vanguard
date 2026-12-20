((VV) => {
  'use strict';

  class UIController {
    constructor(engine) {
      this.engine = engine;
      this.codexTab = 'weapons';
      this.hudTimer = 0;
      this._els = {};
      this._cacheEls();
      this._bindEvents();
      this.syncSettingsUI();
      this.showScreen('menu');
    }

    _el(id) {
      if (!this._els[id]) this._els[id] = document.getElementById(id);
      return this._els[id];
    }

    _cacheEls() {
      const ids = [
        'screen-menu', 'screen-hangar', 'screen-shop', 'screen-codex', 'screen-missions', 'hud',
        'modal-levelup', 'modal-chest', 'modal-relic', 'modal-pause', 'modal-gameover', 'modal-merchant', 'modal-save',
        'menu-credits', 'menu-ship-preview', 'menu-ship-name', 'menu-ship-perk', 'menu-ship-weapon', 'menu-ship-ult',
        'arena-pills', 'threat-pills', 'btn-mode-std', 'btn-mode-turbo', 'btn-daily', 'daily-sub',
        'stat-best-time', 'stat-max-level', 'stat-total-kills', 'stat-runs-won',
        'hangar-credits', 'hangar-skins', 'hangar-grid', 'shop-credits', 'shop-grid', 'codex-grid',
        'missions-credits', 'missions-grid',
        'hud-xp-fill', 'hud-level', 'hud-xp-text', 'hud-kills', 'hud-credits', 'hud-combo', 'hud-aim-badge',
        'hud-timer', 'hud-sector', 'hud-event-banner', 'hud-boss-warning', 'hud-boss-bar', 'hud-boss-name',
        'hud-boss-hp-fill', 'hud-boss-hp-text', 'hud-toast',
        'hud-hp-fill', 'hud-hp-text', 'hud-shield-fill', 'hud-shield-text', 'hud-dash-fill', 'hud-dash-text',
        'hud-ult-row', 'hud-ult-fill', 'hud-ult-text',
        'hud-weapons', 'hud-passives', 'btn-menu-mute', 'btn-hud-mute',
        'btn-touch-dash', 'touch-dash-cd', 'btn-touch-ult', 'touch-ult-pct',
        'levelup-title', 'levelup-cards', 'btn-reroll', 'reroll-count', 'btn-banish', 'banish-count',
        'relic-cards', 'chest-rewards', 'btn-chest-close',
        'merchant-credits', 'merchant-offers', 'btn-merchant-close',
        'save-code-box', 'save-status',
        'pause-stats', 'pause-relics', 'pause-synergies',
        'set-volume', 'set-mute', 'set-music-vol', 'set-music-mute', 'set-haptics', 'set-shake', 'set-dmgnums', 'set-aim',
        'go-eyebrow', 'go-title', 'go-stats', 'go-breakdown', 'btn-go-endless', 'btn-go-share',
      ];
      for (const id of ids) this._el(id);
    }

    _bindEvents() {
      const on = (id, fn) => {
        const el = document.getElementById(id);
        if (el) el.addEventListener('click', fn);
      };

      on('btn-play', () => {
        VV.audio.play('click');
        this.hideAllOverlays();
        this.engine.startRun();
      });
      on('btn-daily', () => {
        VV.audio.play('click');
        this.hideAllOverlays();
        this.engine.startRun(null, { daily: true });
      });
      on('btn-open-hangar', () => { VV.audio.play('click'); this.showScreen('hangar'); });
      on('btn-open-shop', () => { VV.audio.play('click'); this.showScreen('shop'); });
      on('btn-open-codex', () => { VV.audio.play('click'); this.showScreen('codex'); });
      on('btn-open-missions', () => { VV.audio.play('click'); this.showScreen('missions'); });

      // Save Backup modal
      on('btn-open-save', () => {
        this._el('save-code-box').value = VV.storage.exportCode();
        this._el('save-status').textContent = '';
        this._el('modal-save').classList.add('active');
        VV.audio.play('click');
      });
      on('btn-save-close', () => this._el('modal-save').classList.remove('active'));
      on('btn-save-copy', () => {
        const box = this._el('save-code-box');
        const code = VV.storage.exportCode();
        box.value = code;
        box.select();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).then(() => {
            this._el('save-status').textContent = '✓ Código copiado al portapapeles.';
          }).catch(() => {
            this._el('save-status').textContent = 'Código seleccionado — cópialo manualmente (Ctrl+C).';
          });
        } else {
          this._el('save-status').textContent = 'Código seleccionado — cópialo manualmente.';
        }
      });
      on('btn-save-import', () => {
        const res = VV.storage.importCode(this._el('save-code-box').value);
        if (res.ok) {
          this._el('save-status').style.color = '#34d399';
          this._el('save-status').textContent = '✓ Progreso restaurado con éxito.';
          this.syncSettingsUI();
          this.renderMenu();
          VV.audio.play('evolution');
        } else {
          this._el('save-status').style.color = '#ff3b7f';
          this._el('save-status').textContent = res.error || 'Error al importar.';
        }
      });

      on('btn-mode-std', () => { VV.storage.setTurboMode(false); VV.audio.play('click'); this.renderMenuSelectors(); });
      on('btn-mode-turbo', () => { VV.storage.setTurboMode(true); VV.audio.play('click'); this.renderMenuSelectors(); });

      document.querySelectorAll('.btn-back').forEach((btn) => {
        btn.addEventListener('click', () => {
          VV.audio.play('click');
          this.showScreen(btn.dataset.back || 'menu');
        });
      });

      on('btn-shop-refund', () => {
        const refunded = VV.storage.refundAll();
        VV.audio.play('pickup');
        this.renderShop();
        if (refunded > 0) this.engine.showToast(`Reembolsados ${refunded} Créditos`);
      });

      document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          this.codexTab = btn.dataset.tab;
          VV.audio.play('click');
          this.renderCodex();
        });
      });

      const toggleMute = () => {
        const cur = VV.storage.get().settings.muted;
        VV.storage.updateSettings({ muted: !cur });
        VV.audio.syncVolume();
        this.syncSettingsUI();
      };
      on('btn-menu-mute', toggleMute);
      on('btn-hud-mute', toggleMute);

      on('btn-hud-pause', () => this.engine.pause());
      on('hud-aim-badge', () => this.toggleAimMode());
      on('hud-ult-row', () => this.engine.tryOverdrive());

      const dashBtn = this._el('btn-touch-dash');
      if (dashBtn) {
        let lastDashPointerTs = 0;
        dashBtn.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          lastDashPointerTs = performance.now ? performance.now() : Date.now();
          VV.audio.play('unlock');
          this.engine.tryDash();
        }, { passive: false });
        dashBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const now = performance.now ? performance.now() : Date.now();
          if (now - lastDashPointerTs < 350) return;
          VV.audio.play('unlock');
          this.engine.tryDash();
        });
      }

      const ultBtn = this._el('btn-touch-ult');
      if (ultBtn) {
        let lastUltTs = 0;
        ultBtn.addEventListener('pointerdown', (e) => {
          e.preventDefault(); e.stopPropagation();
          lastUltTs = performance.now ? performance.now() : Date.now();
          VV.audio.play('unlock');
          this.engine.tryOverdrive();
        }, { passive: false });
        ultBtn.addEventListener('click', (e) => {
          e.preventDefault();
          const now = performance.now ? performance.now() : Date.now();
          if (now - lastUltTs < 350) return;
          this.engine.tryOverdrive();
        });
      }

      on('btn-reroll', () => this.engine.rerollChoices());
      on('btn-banish', () => this.engine.toggleBanishMode());
      on('btn-chest-close', () => { VV.audio.play('click'); this.engine.closeChest(); });
      on('btn-merchant-close', () => { VV.audio.play('click'); this.engine.closeMerchant(); });

      on('btn-pause-resume', () => this.engine.resume());
      on('btn-pause-resume-x', () => this.engine.resume());
      on('btn-pause-retry', () => { this.hideAllOverlays(); this.engine.startRun(); });
      on('btn-pause-quit', () => this.engine.quitToMenu());

      on('btn-go-share', () => this.shareRunCard());
      on('btn-go-endless', () => { this.hideAllOverlays(); this.engine.continueEndless(); });
      on('btn-go-retry', () => { this.hideAllOverlays(); this.engine.startRun(); });
      on('btn-go-menu', () => {
        this.engine.mode = 'menu';
        VV.audio.setMusicMode('menu');
        this.showScreen('menu');
      });

      // Settings listeners
      this._el('set-volume').addEventListener('input', (e) => {
        VV.storage.updateSettings({ volume: Number(e.target.value) / 100 });
        VV.audio.syncVolume();
      });
      this._el('set-mute').addEventListener('change', (e) => {
        VV.storage.updateSettings({ muted: e.target.checked });
        VV.audio.syncVolume();
        this.syncSettingsUI();
      });
      this._el('set-music-vol').addEventListener('input', (e) => {
        VV.storage.updateSettings({ musicVolume: Number(e.target.value) / 100 });
        VV.audio.syncVolume();
      });
      this._el('set-music-mute').addEventListener('change', (e) => {
        VV.storage.updateSettings({ musicMuted: e.target.checked });
        VV.audio.syncVolume();
      });
      this._el('set-haptics').addEventListener('change', (e) => {
        VV.storage.updateSettings({ haptics: e.target.checked });
      });
      this._el('set-shake').addEventListener('change', (e) => {
        VV.storage.updateSettings({ screenShake: e.target.checked });
      });
      this._el('set-dmgnums').addEventListener('change', (e) => {
        VV.storage.updateSettings({ damageNumbers: e.target.checked });
      });
      this._el('set-aim').addEventListener('change', (e) => {
        VV.storage.updateSettings({ aimMode: e.target.value });
        this.syncAimBadge();
      });
    }

    shareRunCard() {
      const dataUrl = VV.renderer.generateRunCardPng(this.engine);
      if (!dataUrl) return;
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `void-vanguard-${VV.config.formatTime(this.engine.time).replace(':', 'm')}s.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      VV.audio.play('pickup');
    }

    toggleAimMode() {
      const cur = VV.storage.get().settings.aimMode;
      const next = cur === 'auto' ? 'mouse' : 'auto';
      VV.storage.updateSettings({ aimMode: next });
      this.syncAimBadge();
      this.engine.showToast(next === 'mouse' ? 'APUNTADO: RATÓN' : 'APUNTADO: AUTOMÁTICO', 1.4);
    }

    syncAimBadge() {
      const mode = VV.storage.get().settings.aimMode;
      this._el('hud-aim-badge').textContent = mode === 'mouse' ? 'RATÓN' : 'AUTO';
      this._el('set-aim').value = mode;
    }

    syncSettingsUI() {
      const s = VV.storage.get().settings;
      this._el('set-volume').value = String(Math.round(s.volume * 100));
      this._el('set-mute').checked = s.muted;
      this._el('set-music-vol').value = String(Math.round((s.musicVolume !== undefined ? s.musicVolume : 0.42) * 100));
      this._el('set-music-mute').checked = Boolean(s.musicMuted);
      this._el('set-haptics').checked = s.haptics !== false;
      this._el('set-shake').checked = s.screenShake;
      this._el('set-dmgnums').checked = s.damageNumbers;
      this._el('set-aim').value = s.aimMode;
      const icon = s.muted ? '🔇' : '🔊';
      this._el('btn-menu-mute').textContent = icon;
      this._el('btn-hud-mute').textContent = icon;
      this.syncAimBadge();
    }

    hideAllOverlays() {
      document.querySelectorAll('.overlay').forEach((o) => o.classList.remove('active'));
    }

    showScreen(name) {
      this.hideAllOverlays();
      this._el('hud').classList.add('hidden');
      if (name === 'menu') { this._el('screen-menu').classList.add('active'); this.renderMenu(); }
      else if (name === 'hangar') { this._el('screen-hangar').classList.add('active'); this.renderHangar(); }
      else if (name === 'shop') { this._el('screen-shop').classList.add('active'); this.renderShop(); }
      else if (name === 'codex') { this._el('screen-codex').classList.add('active'); this.renderCodex(); }
      else if (name === 'missions') { this._el('screen-missions').classList.add('active'); this.renderMissions(); }
    }

    onEngineState(mode) {
      this.hideAllOverlays();
      if (mode === 'menu') { this.showScreen('menu'); return; }
      this._el('hud').classList.remove('hidden');
      this.updateHUD();
      if (mode === 'levelup') { this.renderLevelUpModal(); this._el('modal-levelup').classList.add('active'); }
      else if (mode === 'relic') { this.renderRelicModal(); this._el('modal-relic').classList.add('active'); }
      else if (mode === 'chest') { this.renderChestModal(); this._el('modal-chest').classList.add('active'); }
      else if (mode === 'merchant') { this.renderMerchantModal(); this._el('modal-merchant').classList.add('active'); }
      else if (mode === 'paused') { this.renderPauseModal(); this._el('modal-pause').classList.add('active'); }
      else if (mode === 'gameover') { this.renderGameOverModal(); this._el('modal-gameover').classList.add('active'); }
    }

    renderMenuSelectors() {
      const save = VV.storage.get();
      const wrap = this._el('arena-pills');
      if (wrap) {
        wrap.innerHTML = '';
        for (const a of VV.config.ARENAS) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `sel-pill${save.selectedArena === a.id ? ' active' : ''}`;
          btn.style.setProperty('--pill-col', a.color);
          btn.textContent = a.shortName;
          btn.title = a.desc;
          btn.addEventListener('click', () => {
            VV.storage.selectArena(a.id);
            VV.audio.play('click');
            this.renderMenuSelectors();
          });
          wrap.appendChild(btn);
        }
      }
      const thrWrap = this._el('threat-pills');
      if (thrWrap) {
        thrWrap.innerHTML = '';
        for (const t of VV.config.THREAT_LEVELS) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `sel-pill${save.selectedThreat === t.level ? ' active' : ''}`;
          btn.style.setProperty('--pill-col', t.level >= 4 ? '#ff3b7f' : (t.level >= 2 ? '#fbbf24' : '#00f5ff'));
          btn.textContent = `P${t.level}${save.maxThreatCleared >= t.level ? '★' : ''}`;
          btn.title = t.label;
          btn.addEventListener('click', () => {
            VV.storage.setThreat(t.level);
            VV.audio.play('click');
            this.renderMenuSelectors();
          });
          thrWrap.appendChild(btn);
        }
      }
      this._el('btn-mode-std').classList.toggle('active', !save.turboMode);
      this._el('btn-mode-turbo').classList.toggle('active', Boolean(save.turboMode));

      const dc = VV.config.getDailyChallenge();
      const dRec = save.dailyRecords && save.dailyRecords[dc.dateKey];
      const mutNames = dc.mutators.map((id) => VV.config.getMutatorById(id)?.name || id).join(' + ');
      this._el('daily-sub').textContent = dRec && dRec.medal ? `Medalla: ${dRec.medal}` : dc.dateKey;
      this._el('btn-daily').title = `Nave: ${VV.config.getShipById(dc.shipId).name} · Arena: ${VV.config.getArenaById(dc.arenaId).shortName} · Reglas: ${mutNames}`;
    }

    renderMenu() {
      const save = VV.storage.get();
      const ship = VV.config.getShipById(save.selectedShip);
      const skin = VV.config.getSkinById(save.selectedSkin);
      const activeCol = (skin && skin.id !== 'default' && skin.color) ? skin.color : ship.color;
      const startDef = VV.weapons.getWeaponDef(ship.startWeapon);
      this._el('menu-credits').textContent = String(save.credits);
      this._el('menu-ship-name').textContent = ship.name;
      this._el('menu-ship-name').style.color = activeCol;
      this._el('menu-ship-perk').textContent = ship.perk;
      this._el('menu-ship-weapon').textContent = startDef ? startDef.name : ship.startWeapon;
      this._el('menu-ship-ult').textContent = ship.ultName || '';
      this._el('stat-best-time').textContent = VV.config.formatTime(save.stats.bestTime);
      this._el('stat-max-level').textContent = String(save.stats.maxLevel);
      this._el('stat-total-kills').textContent = String(save.stats.totalKills);
      this._el('stat-runs-won').textContent = String(save.stats.runsWon);
      this.renderMenuSelectors();
      VV.renderer.drawShipPreview(this._el('menu-ship-preview'), ship.id, save.selectedSkin);
    }

    renderHangarSkins() {
      const save = VV.storage.get();
      const bar = this._el('hangar-skins');
      if (!bar) return;
      bar.innerHTML = '<span class="skins-label">PALETA NEÓN:</span>';
      for (const sk of VV.config.SKINS) {
        const unlocked = save.unlockedSkins.includes(sk.id);
        const selected = save.selectedSkin === sk.id;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `skin-chip${selected ? ' active' : ''}${unlocked ? '' : ' locked'}`;
        const swatchCol = sk.color || '#00f5ff';
        btn.innerHTML = `<span class="skin-dot" style="background:${swatchCol};box-shadow:0 0 8px ${swatchCol}"></span><span>${sk.name}${unlocked ? '' : ' 🔒'}</span>`;
        btn.disabled = !unlocked;
        if (!unlocked && sk.missionId) {
          const m = VV.config.getMissionById(sk.missionId);
          btn.title = m ? `Logro requerido: ${m.name}` : 'Bloqueada';
        }
        btn.addEventListener('click', () => { VV.storage.selectSkin(sk.id); VV.audio.play('click'); this.renderHangar(); });
        bar.appendChild(btn);
      }
    }

    renderHangar() {
      const save = VV.storage.get();
      this._el('hangar-credits').textContent = String(save.credits);
      this.renderHangarSkins();
      const grid = this._el('hangar-grid');
      grid.innerHTML = '';

      for (const ship of VV.config.SHIPS) {
        const unlocked = save.unlockedShips.includes(ship.id);
        const selected = save.selectedShip === ship.id;
        const startDef = VV.weapons.getWeaponDef(ship.startWeapon);
        const card = document.createElement('div');
        card.className = `ship-card${selected ? ' selected' : ''}`;

        const cvs = document.createElement('canvas');
        cvs.width = 220; cvs.height = 130;
        card.appendChild(cvs);

        const title = document.createElement('h3');
        title.textContent = ship.name;
        title.style.color = ship.color;
        card.appendChild(title);

        const perk = document.createElement('div');
        perk.className = 'ship-perk';
        perk.textContent = ship.perk;
        card.appendChild(perk);

        const wInfo = document.createElement('div');
        wInfo.style.cssText = 'font-size:11px;color:#93a7c4';
        wInfo.innerHTML = `Inicial: <strong style="color:#fbbf24">${startDef ? startDef.name : ship.startWeapon}</strong><br>Ult (E): <strong style="color:#00f5ff">${ship.ultName}</strong>`;
        card.appendChild(wInfo);

        const statList = document.createElement('div');
        statList.className = 'ship-stat-list';
        for (const [label, val, max, col] of [['CASCO', ship.hp, 160, '#ff3b7f'], ['ESC.', ship.shield, 100, '#00f5ff'], ['VEL.', ship.speed, 280, '#a855f7']]) {
          const row = document.createElement('div');
          row.className = 'ship-stat-bar';
          row.innerHTML = `<span>${label}</span><div class="bar-bg"><div class="bar-fill" style="width:${Math.min(100, (val / max) * 100)}%;background:${col}"></div></div><span>${val}</span>`;
          statList.appendChild(row);
        }
        card.appendChild(statList);

        const btn = document.createElement('button');
        if (selected) { btn.className = 'btn btn-primary'; btn.textContent = 'SELECCIONADA'; btn.disabled = true; }
        else if (unlocked) {
          btn.className = 'btn btn-secondary'; btn.textContent = 'SELECCIONAR';
          btn.addEventListener('click', () => { VV.storage.selectShip(ship.id); VV.audio.play('click'); this.renderHangar(); });
        } else {
          btn.className = 'btn btn-gold'; btn.textContent = `DESBLOQUEAR (${ship.cost} CR)`; btn.disabled = save.credits < ship.cost;
          btn.addEventListener('click', () => {
            const res = VV.storage.unlockShip(ship.id);
            if (res.ok) { VV.audio.play('evolution'); this.renderHangar(); }
          });
        }
        card.appendChild(btn);
        grid.appendChild(card);
        VV.renderer.drawShipPreview(cvs, ship.id, save.selectedSkin);
      }
    }

    renderShop() {
      const save = VV.storage.get();
      this._el('shop-credits').textContent = String(save.credits);
      const grid = this._el('shop-grid');
      grid.innerHTML = '';
      for (const upg of VV.config.SHOP_UPGRADES) {
        const rank = save.upgrades[upg.id] || 0;
        const maxed = rank >= upg.maxRank;
        const cost = VV.storage.getUpgradeCost(upg.id, rank);
        const card = document.createElement('div');
        card.className = `shop-card${maxed ? ' maxed' : ''}`;
        let pipsHtml = '';
        for (let i = 0; i < upg.maxRank; i++) pipsHtml += `<span class="pip${i < rank ? ' filled' : ''}"></span>`;
        card.innerHTML = `<div class="shop-card-top"><h3>${upg.name}</h3><span class="shop-rank">${rank}/${upg.maxRank}</span></div><div class="shop-desc">${upg.desc}</div><div class="pips">${pipsHtml}</div>`;
        const btn = document.createElement('button');
        if (maxed) { btn.className = 'btn btn-ghost'; btn.textContent = 'MÁXIMO'; btn.disabled = true; }
        else {
          btn.className = 'btn btn-gold'; btn.textContent = `MEJORAR (${cost} CR)`; btn.disabled = save.credits < cost;
          btn.addEventListener('click', () => { const res = VV.storage.buyUpgrade(upg.id); if (res.ok) { VV.audio.play('pickup'); this.renderShop(); } });
        }
        card.appendChild(btn);
        grid.appendChild(card);
      }
    }

    renderMissions() {
      const save = VV.storage.get();
      this._el('missions-credits').textContent = String(save.credits);
      const grid = this._el('missions-grid');
      grid.innerHTML = '';
      for (const m of VV.config.MISSIONS) {
        const done = save.completedMissions.includes(m.id);
        const skin = m.skinId ? VV.config.getSkinById(m.skinId) : null;
        const card = document.createElement('div');
        card.className = `mission-card${done ? ' done' : ''}`;
        card.innerHTML = `
          <div class="mission-top"><h3>${done ? '✓ ' : ''}${m.name}</h3><span class="mission-status">${done ? 'COMPLETADO' : 'PENDIENTE'}</span></div>
          <p>${m.desc}</p>
          <div class="mission-reward"><span>+${m.reward} CR</span>${skin ? `<span class="skin-tag" style="color:${skin.color}">★ Skin: ${skin.name}</span>` : ''}</div>
        `;
        grid.appendChild(card);
      }
    }

    renderCodex() {
      const grid = this._el('codex-grid');
      grid.innerHTML = '';
      const makeIcon = (id) => {
        const c = document.createElement('canvas');
        c.width = 48; c.height = 48; c.className = 'codex-icon';
        VV.weapons.drawIcon(c.getContext('2d'), id, 48);
        return c;
      };
      if (this.codexTab === 'weapons') {
        for (const w of VV.weapons.WEAPON_LIST) {
          const card = document.createElement('div');
          card.className = 'codex-card';
          card.appendChild(makeIcon(w.id));
          const info = document.createElement('div');
          info.className = 'codex-info';
          const syn = w.passiveSynergy ? `Sinergia: ${VV.weapons.getPassiveDef(w.passiveSynergy).name} → ${VV.weapons.getEvolutionDef(w.evolutionId).name}` : '';
          info.innerHTML = `<span class="tag">${w.category}</span><h4 style="color:${w.color}">${w.name}</h4><p>${w.desc}</p>${syn ? `<div class="codex-synergy">★ ${syn}</div>` : ''}`;
          card.appendChild(info);
          grid.appendChild(card);
        }
      } else if (this.codexTab === 'passives') {
        for (const p of VV.weapons.PASSIVE_LIST) {
          const card = document.createElement('div');
          card.className = 'codex-card';
          card.appendChild(makeIcon(p.id));
          const info = document.createElement('div');
          info.className = 'codex-info';
          const list = (p.synergyWeapons || [p.synergyWeapon]).map((id) => VV.weapons.getWeaponDef(id)?.name).filter(Boolean).join(', ');
          info.innerHTML = `<span class="tag" style="color:#d8b4fe;background:rgba(168,85,247,0.16)">MÓDULO PASIVO</span><h4 style="color:${p.color}">${p.name}</h4><p>${p.desc}</p>${list ? `<div class="codex-synergy">★ Evoluciona: ${list}</div>` : ''}`;
          card.appendChild(info);
          grid.appendChild(card);
        }
      } else {
        for (const ev of VV.weapons.EVOLUTION_LIST) {
          const w = VV.weapons.getWeaponDef(ev.baseWeapon);
          const p = VV.weapons.getPassiveDef(ev.passive);
          const card = document.createElement('div');
          card.className = 'codex-card evo-card';
          card.appendChild(makeIcon(ev.id));
          const info = document.createElement('div');
          info.className = 'codex-info';
          info.innerHTML = `<span class="tag" style="color:#fbbf24;background:rgba(251,191,36,0.18)">EVOLUCIÓN</span><h4 style="color:${ev.color}">${ev.name}</h4><p>${ev.desc}</p><div class="codex-synergy">${w.name} (NV 5) + ${p.name}</div>`;
          card.appendChild(info);
          grid.appendChild(card);
        }
      }
    }

    renderMerchantModal() {
      const e = this.engine;
      this._el('merchant-credits').textContent = String(e.runCredits);
      const wrap = this._el('merchant-offers');
      wrap.innerHTML = '';
      e.merchantOffers.forEach((o, idx) => {
        const row = document.createElement('div');
        row.className = 'chest-reward-item merchant-item';
        const left = document.createElement('div');
        left.className = 'merchant-item-left';
        const c = document.createElement('canvas');
        c.width = 40; c.height = 40;
        VV.weapons.drawIcon(c.getContext('2d'), o.iconId, 40);
        left.appendChild(c);
        const txt = document.createElement('div');
        txt.innerHTML = `<strong>${o.title}</strong><small>${o.desc}</small>`;
        left.appendChild(txt);
        row.appendChild(left);

        const btn = document.createElement('button');
        btn.className = o.purchased ? 'btn btn-ghost' : 'btn btn-gold';
        btn.textContent = o.purchased ? 'COMPRADO' : `${o.cost} CR`;
        btn.disabled = o.purchased || e.runCredits < o.cost;
        btn.addEventListener('click', () => e.buyMerchantOffer(idx));
        row.appendChild(btn);
        wrap.appendChild(row);
      });
    }

    renderLevelUpModal() {
      const e = this.engine;
      this._el('levelup-title').textContent = e.banishMode ? 'ELIGE UNA CARTA PARA DESCARTAR' : `NIVEL ${e.level}`;
      const wrap = this._el('levelup-cards');
      wrap.innerHTML = '';
      e.currentChoices.forEach((card, idx) => {
        const btn = document.createElement('button');
        const cls = card.kind === 'evolution' ? 'card-evolution' : (card.kind === 'passive' ? 'card-passive' : '');
        const banishCls = e.banishMode && card.canBanish ? ' banish-target' : (e.banishMode ? ' banish-dim' : '');
        btn.className = `upgrade-card ${cls}${banishCls}`;
        if (e.banishMode && !card.canBanish) btn.disabled = true;
        const iconCvs = document.createElement('canvas');
        iconCvs.width = 56; iconCvs.height = 56; iconCvs.className = 'upgrade-icon';
        VV.weapons.drawIcon(iconCvs.getContext('2d'), card.iconId, 56);
        btn.innerHTML = `<span class="upgrade-key">${idx + 1}</span><span class="upgrade-badge">${e.banishMode && card.canBanish ? 'DESCARTAR' : card.badge}</span>`;
        btn.appendChild(iconCvs);
        const body = document.createElement('div');
        body.style.cssText = 'display:flex;flex-direction:column;gap:5px;width:100%';
        const synCls = card.pairOwned ? 'upgrade-synergy pair-ready' : 'upgrade-synergy';
        body.innerHTML = `<div class="upgrade-title">${card.title}</div><div class="upgrade-level">${card.levelLabel}</div><div class="upgrade-desc">${card.desc}</div>${card.synergy ? `<div class="${synCls}">${card.pairOwned ? '' : '★ '}${card.synergy}</div>` : ''}`;
        btn.appendChild(body);
        btn.addEventListener('click', () => e.applyChoice(idx));
        wrap.appendChild(btn);
      });
      const rrBtn = this._el('btn-reroll');
      rrBtn.disabled = e.rerollsLeft <= 0 || e.banishMode;
      this._el('reroll-count').textContent = `${e.rerollsLeft} restante${e.rerollsLeft === 1 ? '' : 's'}`;
      const bnBtn = this._el('btn-banish');
      const hasBanishable = e.currentChoices.some((c) => c.canBanish);
      bnBtn.disabled = e.banishesLeft <= 0 || !hasBanishable;
      bnBtn.classList.toggle('active', e.banishMode);
      this._el('banish-count').textContent = e.banishMode ? 'Cancelar' : `${e.banishesLeft} restante${e.banishesLeft === 1 ? '' : 's'}`;
    }

    renderRelicModal() {
      const wrap = this._el('relic-cards');
      wrap.innerHTML = '';
      this.engine.relicChoices.forEach((relic, idx) => {
        const btn = document.createElement('button');
        btn.className = 'upgrade-card card-evolution';
        const iconCvs = document.createElement('canvas');
        iconCvs.width = 56; iconCvs.height = 56; iconCvs.className = 'upgrade-icon';
        VV.weapons.drawIcon(iconCvs.getContext('2d'), relic.id, 56);
        btn.innerHTML = `<span class="upgrade-key">${idx + 1}</span><span class="upgrade-badge">RELIQUIA</span>`;
        btn.appendChild(iconCvs);
        const body = document.createElement('div');
        body.style.cssText = 'display:flex;flex-direction:column;gap:5px;width:100%';
        body.innerHTML = `<div class="upgrade-title" style="color:${relic.color}">${relic.name}</div><div class="upgrade-level">PERMANENTE EN PARTIDA</div><div class="upgrade-desc">${relic.desc}</div>`;
        btn.appendChild(body);
        btn.addEventListener('click', () => this.engine.applyRelicChoice(idx));
        wrap.appendChild(btn);
      });
    }

    renderChestModal() {
      const wrap = this._el('chest-rewards');
      wrap.innerHTML = '';
      for (const r of this.engine.lastChestRewards) {
        const row = document.createElement('div');
        row.className = 'chest-reward-item';
        const c = document.createElement('canvas');
        c.width = 40; c.height = 40;
        VV.weapons.drawIcon(c.getContext('2d'), r.iconId, 40);
        row.appendChild(c);
        const txt = document.createElement('div');
        txt.innerHTML = `<strong>${r.title}</strong><small>${r.desc}</small>`;
        row.appendChild(txt);
        wrap.appendChild(row);
      }
    }

    renderPauseModal() {
      const e = this.engine;
      const st = e.stats;
      const lines = [
        ['Daño Global', `${Math.round(st.dmgMult * 100)}%`],
        ['Enfriamiento', `${Math.round(st.cdMult * 100)}%`],
        ['Área / Tamaño', `${Math.round(st.areaMult * 100)}%`],
        ['Proyectiles Extra', `+${st.extraProjectiles}`],
        ['Velocidad', `${Math.round(st.moveSpeed)}`],
        ['Dash CD', `${st.dashCooldown.toFixed(2)}s`],
        ['Prob. Crítico', `${Math.round(st.critChance * 100)}%`],
        ['Daño Crítico', `${Math.round(st.critMult * 100)}%`],
        ['Radio Imán', `${Math.round(st.magnetRadius)}`],
        ['Combo Máx', `${e.maxCombo}x`],
      ];
      this._el('pause-stats').innerHTML = lines.map(([k, v]) => `<div class="pause-stat-line"><span>${k}</span><strong>${v}</strong></div>`).join('');

      const relWrap = this._el('pause-relics');
      if (e.relics.length === 0) relWrap.innerHTML = '<div class="muted-small">Derrota a un Jefe de Sector para obtener Reliquias Cósmicas.</div>';
      else relWrap.innerHTML = e.relics.map((id) => {
        const r = VV.config.getRelicById(id);
        return r ? `<span class="relic-chip" style="border-color:${r.color};color:${r.color}" title="${r.desc}">✦ ${r.name}</span>` : '';
      }).join('');

      this._el('pause-synergies').innerHTML = VV.weapons.EVOLUTION_LIST.map((ev) => {
        const w = e.getWeaponSlot(ev.baseWeapon);
        const p = e.getPassiveSlot(ev.passive);
        const wDef = VV.weapons.getWeaponDef(ev.baseWeapon);
        const pDef = VV.weapons.getPassiveDef(ev.passive);
        const done = Boolean(w && w.evolved);
        const ready = Boolean(w && w.level >= 5 && p && !done);
        return `<div class="syn-row${ready || done ? ' ready' : ''}"><span>${wDef.name} + ${pDef.name}</span><strong>${done ? '★ ACTIVA' : (ready ? '¡LISTA!' : ev.name)}</strong></div>`;
      }).join('');
      this.syncSettingsUI();
    }

    renderGameOverModal() {
      const e = this.engine;
      const won = e.victoryEarned;
      this._el('go-eyebrow').textContent = won
        ? (e.dailyMode ? 'DESAFÍO DIARIO COMPLETADO' : (e.turboMode ? 'TURBO COMPLETADO' : 'SALTO COMPLETADO'))
        : 'TRANSMISIÓN FINALIZADA';
      this._el('go-title').textContent = won ? '¡VICTORIA ESTELAR!' : 'NAVE DESTRUIDA';
      this._el('go-title').style.color = won ? '#fbbf24' : '#ff3b7f';

      this._el('go-stats').innerHTML = `
        <div class="go-stat-box"><span>TIEMPO</span><strong>${VV.config.formatTime(e.time)}</strong></div>
        <div class="go-stat-box"><span>COMBO MÁX</span><strong>${e.maxCombo}x</strong></div>
        <div class="go-stat-box"><span>BAJAS</span><strong>${e.kills}</strong></div>
        <div class="go-stat-box"><span>CRÉDITOS</span><strong style="color:#fbbf24">+${e.finalCredits || e.runCredits}</strong></div>
      `;

      const entries = Object.entries(e.weaponDamage).filter(([, dmg]) => dmg > 0).sort((a, b) => b[1] - a[1]);
      const maxDmg = entries.length > 0 ? entries[0][1] : 1;
      const bd = this._el('go-breakdown');
      if (entries.length === 0) bd.innerHTML = '<div style="color:#93a7c4;font-size:12px">Sin datos de daño registrados.</div>';
      else bd.innerHTML = entries.map(([id, dmg]) => {
        const def = VV.weapons.getAnyDef(id);
        const name = def ? def.name : (id === 'valkyrie_dash' ? 'Lanza Valquiria' : (id === 'void_dash' ? 'Explosión de Vacío' : (id === 'chimera_arc' ? 'Arco Quimera' : (id === 'nova' ? 'Bomba Nova' : id))));
        const col = def ? def.color : '#00f5ff';
        const pct = Math.max(4, Math.round((dmg / maxDmg) * 100));
        return `<div class="bd-row"><span class="bd-name" style="color:${col}">${name}</span><div class="bd-bar-bg"><div class="bd-bar-fill" style="width:${pct}%;background:${col}"></div></div><span class="bd-val">${dmg.toLocaleString('es-ES')}</span></div>`;
      }).join('');

      const endlessBtn = this._el('btn-go-endless');
      if (won) endlessBtn.classList.remove('hidden');
      else endlessBtn.classList.add('hidden');
    }

    _renderSlots(container, items, isPassive) {
      const maxSlots = 6;
      const sig = items.map((x) => `${x.id}:${x.level}:${x.evolved ? 1 : 0}`).join('|');
      if (container.dataset.sig === sig) return;
      container.dataset.sig = sig;
      container.innerHTML = '';
      for (let i = 0; i < maxSlots; i++) {
        const slot = document.createElement('div');
        const item = items[i];
        slot.className = `slot${isPassive ? ' passive' : ''}${item ? ' filled' : ''}${item && item.evolved ? ' evolved' : ''}`;
        if (item) {
          const def = isPassive ? VV.weapons.getPassiveDef(item.id) : VV.weapons.getWeaponDef(item.id);
          const iconId = (!isPassive && item.evolved && def && def.evolutionId) ? def.evolutionId : item.id;
          const c = document.createElement('canvas');
          c.width = 36; c.height = 36;
          VV.weapons.drawIcon(c.getContext('2d'), iconId, 36);
          slot.appendChild(c);
          if (item.evolved) {
            const st = document.createElement('span'); st.className = 'slot-star'; st.textContent = '★'; slot.appendChild(st);
          } else {
            const lv = document.createElement('span'); lv.className = 'slot-lv'; lv.textContent = String(item.level); slot.appendChild(lv);
          }
          slot.title = def ? def.name : item.id;
        }
        container.appendChild(slot);
      }
    }

    updateHUD() {
      const e = this.engine;
      const p = e.player;
      const st = e.stats;

      const xpPct = Math.min(100, (e.xp / Math.max(1, e.xpToNext)) * 100);
      this._el('hud-xp-fill').style.width = `${xpPct}%`;
      this._el('hud-level').textContent = `NV ${e.level}`;
      this._el('hud-xp-text').textContent = `${e.xp} / ${e.xpToNext} XP`;
      this._el('hud-kills').textContent = String(e.kills);
      this._el('hud-credits').textContent = String(e.runCredits);
      this._el('hud-timer').textContent = VV.config.formatTime(e.time);

      const comboEl = this._el('hud-combo');
      if (e.comboCount >= 5) {
        comboEl.classList.remove('hidden');
        comboEl.textContent = `🔥 ${e.comboCount} · ×${e.comboMult}`;
      } else {
        comboEl.classList.add('hidden');
      }

      const sector = VV.config.getSector(e.time);
      const prefix = e.dailyMode ? '★ DIARIO · ' : (e.turboMode ? '⚡ TURBO · ' : '');
      this._el('hud-sector').textContent = e.endlessMode
        ? `∞ INFINITO · ${e.arena.shortName.toUpperCase()} · P${e.threatLevel}`
        : `${prefix}${e.arena.shortName.toUpperCase()} · P${e.threatLevel}`;
      this._el('hud-sector').style.color = e.arena.color || sector.accent;

      this._el('hud-hp-fill').style.width = `${Math.max(0, Math.min(100, (p.hp / Math.max(1, st.maxHp)) * 100))}%`;
      this._el('hud-hp-text').textContent = `${Math.ceil(p.hp)}/${st.maxHp}`;
      this._el('hud-shield-fill').style.width = `${st.maxShield > 0 ? Math.max(0, Math.min(100, (p.shield / st.maxShield) * 100)) : 0}%`;
      this._el('hud-shield-text').textContent = `${Math.ceil(p.shield)}/${st.maxShield}`;

      const dashReady = p.dashCd <= 0;
      const dashPct = dashReady ? 100 : Math.max(0, (1 - p.dashCd / Math.max(0.1, st.dashCooldown)) * 100);
      this._el('hud-dash-fill').style.width = `${dashPct}%`;
      this._el('hud-dash-text').textContent = dashReady ? 'LISTO' : `${p.dashCd.toFixed(1)}s`;

      const ultActive = e.overdriveActiveTimer > 0;
      const ultReady = e.overdrive >= 100 && !ultActive;
      const ultPct = ultActive ? Math.max(0, (e.overdriveActiveTimer / 6.0) * 100) : Math.min(100, e.overdrive);
      this._el('hud-ult-fill').style.width = `${ultPct}%`;
      this._el('hud-ult-text').textContent = ultActive ? `${e.overdriveActiveTimer.toFixed(1)}s` : (ultReady ? 'LISTO [E]' : `${Math.floor(e.overdrive)}%`);
      this._el('hud-ult-row').classList.toggle('ready', ultReady);

      const touchDash = this._el('btn-touch-dash');
      if (touchDash) {
        touchDash.classList.toggle('ready', dashReady);
        touchDash.classList.toggle('cooldown', !dashReady);
        touchDash.style.setProperty('--dash-pct', `${dashPct}%`);
        const cdLabel = this._el('touch-dash-cd');
        if (cdLabel) cdLabel.textContent = dashReady ? 'LISTO' : `${p.dashCd.toFixed(1)}s`;
      }
      const touchUlt = this._el('btn-touch-ult');
      if (touchUlt) {
        touchUlt.classList.toggle('ready', ultReady || ultActive);
        touchUlt.style.setProperty('--ult-pct', `${ultPct}%`);
        const pctLabel = this._el('touch-ult-pct');
        if (pctLabel) pctLabel.textContent = ultActive ? `${e.overdriveActiveTimer.toFixed(0)}s` : (ultReady ? '¡ULT!' : `${Math.floor(e.overdrive)}%`);
      }

      const evBanner = this._el('hud-event-banner');
      if (e.activeEvent) {
        evBanner.classList.remove('hidden');
        evBanner.textContent = `⚡ ${e.activeEvent.name} · ${Math.ceil(e.activeEvent.timer)}s`;
        evBanner.style.borderColor = e.activeEvent.color;
      } else {
        evBanner.classList.add('hidden');
      }

      const warnEl = this._el('hud-boss-warning');
      if (e.bossWarningTimer > 0 && e.bossWarningText) {
        warnEl.classList.remove('hidden');
        warnEl.textContent = e.bossWarningText;
      } else {
        warnEl.classList.add('hidden');
      }

      const boss = e.enemies.find((x) => x.isBoss);
      const bossBar = this._el('hud-boss-bar');
      if (boss) {
        bossBar.classList.remove('hidden');
        this._el('hud-boss-name').textContent = `${boss.phase2 ? '🔥 F2 · ' : ''}${boss.name}`;
        this._el('hud-boss-hp-text').textContent = `${Math.max(0, Math.ceil(boss.hp))} / ${boss.maxHp}`;
        this._el('hud-boss-hp-fill').style.width = `${Math.max(0, (boss.hp / Math.max(1, boss.maxHp)) * 100)}%`;
      } else {
        bossBar.classList.add('hidden');
      }

      const toast = this._el('hud-toast');
      if (e.toastTimer > 0 && e.toastText) {
        toast.classList.remove('hidden');
        toast.textContent = e.toastText;
      } else {
        toast.classList.add('hidden');
      }

      this._renderSlots(this._el('hud-weapons'), e.weapons, false);
      this._renderSlots(this._el('hud-passives'), e.passives, true);
    }

    tick(dt) {
      if (this.engine.mode === 'playing') {
        this.hudTimer += dt;
        if (this.hudTimer >= 0.05) {
          this.hudTimer = 0;
          this.updateHUD();
        }
      }
    }
  }

  VV.ui = {
    UIController,
  };
})(globalThis.VV = globalThis.VV || {});
