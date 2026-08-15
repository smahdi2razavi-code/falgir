/* راه‌اندازی برنامه فالگیر — SMRx */
(function () {
  'use strict';
  var F = window.F, App = window.App, S = F.S;

  /* ------------------------------------------------ موسیقی پس‌زمینه */
  var musicNodes = null;
  F.music = function (on) {
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!on) {
        if (musicNodes) {
          try { musicNodes.gain.gain.value = 0; musicNodes.o1.stop(); musicNodes.o2.stop(); } catch (e) {}
          musicNodes = null;
        }
        return;
      }
      if (musicNodes) return;
      var ctx = new AC();
      var gain = ctx.createGain();
      gain.gain.value = 0.014;
      gain.connect(ctx.destination);
      var o1 = ctx.createOscillator(), o2 = ctx.createOscillator();
      o1.type = 'sine'; o2.type = 'sine';
      o1.frequency.value = 146.8;   // ره آرام
      o2.frequency.value = 220.0;
      var lfo = ctx.createOscillator(), lg = ctx.createGain();
      lfo.frequency.value = 0.07; lg.gain.value = 0.006;
      lfo.connect(lg); lg.connect(gain.gain);
      o1.connect(gain); o2.connect(gain);
      o1.start(); o2.start(); lfo.start();
      musicNodes = { ctx: ctx, gain: gain, o1: o1, o2: o2, lfo: lfo };
    } catch (e) {}
  };

  /* ------------------------------------------------ افکت ذرات */
  function startFx() {
    var cv = document.getElementById('fx');
    if (!cv || !cv.getContext) return;
    var ctx = cv.getContext('2d');
    if (!ctx) return;
    var w = 0, h = 0, parts = [], raf = null, dpr = Math.min(window.devicePixelRatio || 1, 2);

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      cv.width = Math.floor(w * dpr);
      cv.height = Math.floor(h * dpr);
      cv.style.width = w + 'px';
      cv.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      build();
    }
    function build() {
      parts = [];
      var n = Math.max(26, Math.min(46, Math.round(w * h / 22000)));
      for (var i = 0; i < n; i++) {
        parts.push({
          x: Math.random() * w, y: Math.random() * h,
          r: Math.random() * 1.6 + 0.5,
          s: Math.random() * 0.22 + 0.05,
          a: Math.random() * 0.6 + 0.2,
          t: Math.random() * 6.28,
          g: Math.random() < 0.25
        });
      }
    }
    function frame() {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        p.y -= p.s;
        p.t += 0.02;
        if (p.y < -6) { p.y = h + 6; p.x = Math.random() * w; }
        var tw = p.a * (0.65 + 0.35 * Math.sin(p.t));
        ctx.globalAlpha = tw;
        ctx.fillStyle = p.g ? '#E9C46A' : '#FFFFFF';
        ctx.beginPath();
        ctx.arc(p.x + Math.sin(p.t) * 4, p.y, p.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      raf = window.requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener('resize', function () {
      if (raf) window.cancelAnimationFrame(raf);
      resize();
      raf = window.requestAnimationFrame(frame);
    });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (raf) { window.cancelAnimationFrame(raf); raf = null; }
      } else if (!raf) {
        raf = window.requestAnimationFrame(frame);
      }
    });
    raf = window.requestAnimationFrame(frame);
  }

  /* ------------------------------------------------ راه‌اندازی */
  function boot() {
    F.applyTheme();
    F.checkDay();
    F.paintCoins();

    // نوار پایین
    F.$$('#tabbar .tab').forEach(function (t) {
      t.addEventListener('click', function () {
        F.sfx('tap'); F.haptic(10);
        App.go(t.getAttribute('data-route'));
      });
    });

    var back = document.getElementById('backBtn');
    if (back) back.addEventListener('click', function () { F.sfx('tap'); App.back(); });

    var coin = document.getElementById('coinPill');
    if (coin) coin.addEventListener('click', function () { F.sfx('tap'); App.go('coins'); });

    var bd = document.getElementById('sheetBackdrop');
    if (bd) bd.addEventListener('click', function () { F.closeSheet(); });

    // مسیر اولیه
    if (!S.user.entered) {
      window.location.replace('#/welcome');
    } else if (!window.location.hash || window.location.hash === '#' || window.location.hash === '#/welcome') {
      window.location.replace('#/home');
    }

    App.render();

    var app = document.getElementById('app');
    if (app) app.hidden = false;

    setTimeout(function () {
      var sp = document.getElementById('splash');
      if (sp) {
        sp.classList.add('gone');
        setTimeout(function () { if (sp.parentNode) sp.parentNode.removeChild(sp); }, 600);
      }
    }, 1250);

    startFx();

    if (S.settings.music) {
      // موسیقی پس از اولین تعامل کاربر شروع می‌شود (محدودیت مرورگر)
      var once = function () {
        F.music(true);
        document.removeEventListener('touchstart', once);
        document.removeEventListener('click', once);
      };
      document.addEventListener('touchstart', once, { passive: true });
      document.addEventListener('click', once);
    }

    // هماهنگ کردن یادآور با تنظیمات ذخیره‌شده
    try {
      if (window.FalgirNative && window.FalgirNative.setNotificationsEnabled && S.settings.notif) {
        window.FalgirNative.setNotificationsEnabled(true, S.settings.notifHour || 10, S.settings.notifMin || 0);
      }
    } catch (e) {}

    window.addEventListener('beforeunload', function () { F.save(true); });
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) F.save(true);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
