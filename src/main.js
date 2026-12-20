((VV) => {
  'use strict';

  function boot() {
    VV.storage.load();
    const canvas = document.getElementById('game-canvas');
    const engine = new VV.engine.GameEngine(canvas);
    const ui = new VV.ui.UIController(engine);
    engine.onStateChange = (mode) => ui.onEngineState(mode);

    // Expose for quick console inspection/debugging if needed
    VV.game = engine;
    VV.uiInstance = ui;

    const enableTouchMode = () => {
      if (!engine.isTouchDevice) {
        engine.isTouchDevice = true;
        document.body.classList.add('is-touch');
      }
      if (VV.storage.get().settings.aimMode === 'mouse') {
        VV.storage.updateSettings({ aimMode: 'auto' });
        ui.syncAimBadge();
      }
    };

    const hasCoarse = (window.matchMedia && window.matchMedia('(pointer: coarse)').matches) || ('ontouchstart' in window);
    if (hasCoarse) {
      enableTouchMode();
    }

    const handleResize = () => {
      const vv = window.visualViewport;
      const w = vv ? vv.width : window.innerWidth;
      const h = vv ? vv.height : window.innerHeight;
      engine.resize(w, h);
    };
    window.addEventListener('resize', handleResize);
    window.addEventListener('orientationchange', () => setTimeout(handleResize, 120));
    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
    }
    handleResize();

    window.addEventListener('blur', () => {
      engine.clearKeys();
    });

    window.addEventListener('mousemove', (e) => {
      engine.mouseX = e.clientX;
      engine.mouseY = e.clientY;
    });

    if (canvas) {
      canvas.addEventListener('contextmenu', (e) => e.preventDefault());
      canvas.addEventListener('pointerdown', (e) => {
        if (e.pointerType !== 'touch') return;
        enableTouchMode();
        if (engine.mode !== 'playing' || engine.touchStick.active) return;
        e.preventDefault();
        VV.audio.play('unlock');
        try {
          canvas.setPointerCapture(e.pointerId);
        } catch {}
        engine.setTouchStick(true, e.clientX, e.clientY, e.clientX, e.clientY, e.pointerId);
      }, { passive: false });

      canvas.addEventListener('pointermove', (e) => {
        if (!engine.touchStick.active || e.pointerId !== engine.touchStick.pointerId) return;
        e.preventDefault();
        engine.setTouchStick(true, engine.touchStick.originX, engine.touchStick.originY, e.clientX, e.clientY, e.pointerId);
      }, { passive: false });

      const endStick = (e) => {
        if (engine.touchStick.active && e.pointerId === engine.touchStick.pointerId) {
          engine.setTouchStick(false);
        }
      };
      canvas.addEventListener('pointerup', endStick);
      canvas.addEventListener('pointercancel', endStick);
      canvas.addEventListener('lostpointercapture', endStick);
    }

    window.addEventListener('keydown', (e) => {
      const code = e.code;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space', 'Tab'].includes(code)) {
        e.preventDefault();
      }
      VV.audio.play('unlock');

      if (code === 'KeyM') {
        const cur = VV.storage.get().settings.muted;
        VV.storage.updateSettings({ muted: !cur });
        VV.audio.syncVolume();
        ui.syncSettingsUI();
        return;
      }

      if (code === 'Tab' && engine.mode === 'playing') {
        ui.toggleAimMode();
        return;
      }

      if (code === 'Escape') {
        if (engine.mode === 'playing') engine.pause();
        else if (engine.mode === 'paused') engine.resume();
        else if (engine.mode === 'merchant') engine.closeMerchant();
        return;
      }

      if ((code === 'KeyE' || code === 'KeyQ') && engine.mode === 'playing') {
        engine.tryOverdrive();
        return;
      }

      if (engine.mode === 'levelup') {
        if (code === 'Digit1') engine.applyChoice(0);
        else if (code === 'Digit2') engine.applyChoice(1);
        else if (code === 'Digit3') engine.applyChoice(2);
        else if (code === 'KeyR') engine.rerollChoices();
        else if (code === 'KeyB') engine.toggleBanishMode();
        return;
      }

      if (engine.mode === 'relic') {
        if (code === 'Digit1') engine.applyRelicChoice(0);
        else if (code === 'Digit2') engine.applyRelicChoice(1);
        else if (code === 'Digit3') engine.applyRelicChoice(2);
        return;
      }

      if (engine.mode === 'chest') {
        if (code === 'Space' || code === 'Enter') engine.closeChest();
        return;
      }

      if (engine.mode === 'playing') {
        engine.setKey(code, true);
      }
    });

    window.addEventListener('keyup', (e) => {
      engine.setKey(e.code, false);
    });

    let lastTime = performance.now();
    const frame = (now) => {
      const rawDt = Math.max(0, (now - lastTime) / 1000);
      lastTime = now;
      engine.step(rawDt);
      engine.render();
      ui.tick(rawDt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);

    // Register PWA Service Worker strictly scoped to ./ when served over HTTP/HTTPS
    if (
      typeof navigator !== 'undefined' &&
      'serviceWorker' in navigator &&
      (location.protocol === 'http:' || location.protocol === 'https:')
    ) {
      navigator.serviceWorker.register('./sw.js', { scope: './' }).catch(() => {});
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})(globalThis.VV = globalThis.VV || {});
