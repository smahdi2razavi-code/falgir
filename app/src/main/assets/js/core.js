/* =========================================================
   فالگیر — هسته برنامه (ذخیره‌سازی، مسیریابی، ابزارها)
   تیم سازنده: SMRx
   ========================================================= */
(function () {
  'use strict';

  var Native = (typeof window.FalgirNative !== 'undefined') ? window.FalgirNative : null;
  var F = {};
  var App = {};

  /* ------------------------------------------------ ذخیره‌سازی */
  var Store = {
    get: function (k) {
      try {
        if (Native && Native.getItem) { var v = Native.getItem(k); return (v === undefined) ? null : v; }
      } catch (e) {}
      try { return window.localStorage.getItem(k); } catch (e) { return null; }
    },
    set: function (k, v) {
      try { if (Native && Native.setItem) { Native.setItem(k, v); return; } } catch (e) {}
      try { window.localStorage.setItem(k, v); } catch (e) {}
    },
    del: function (k) {
      try { if (Native && Native.removeItem) { Native.removeItem(k); return; } } catch (e) {}
      try { window.localStorage.removeItem(k); } catch (e) {}
    }
  };
  F.Store = Store;
  F.isNative = !!Native;

  var KEY = 'falgir_state_v1';

  function defaultState() {
    return {
      v: 1,
      user: { name: '', avatar: '', birth: null, sign: null, entered: false, guest: true, phone: '' },
      coins: 300,
      premium: false,
      streak: { day: 0, last: '', claimed: '' },
      stats: { total: 0, byType: {}, days: 0, lastDay: '' },
      history: [],
      favorites: [],
      missions: { dayKey: '', daily: {}, weekKey: '', weekly: {}, claimed: {} },
      cache: {},
      unlocked: {},
      settings: {
        theme: 'dark', sound: true, music: false, notif: false,
        anim: true, notifHour: 10, notifMin: 0
      },
      seen: {}
    };
  }

  function loadState() {
    var raw = Store.get(KEY);
    var st = defaultState();
    if (!raw) return st;
    try {
      var p = JSON.parse(raw);
      if (p && typeof p === 'object') {
        for (var k in st) {
          if (!Object.prototype.hasOwnProperty.call(st, k)) continue;
          if (p[k] === undefined || p[k] === null) continue;
          if (typeof st[k] === 'object' && !Array.isArray(st[k])) {
            for (var j in st[k]) {
              if (p[k][j] !== undefined && p[k][j] !== null) st[k][j] = p[k][j];
            }
            // کلیدهایی که در ساختار پیش‌فرض نیستند هم باید حفظ شوند
            // (مثل cache.freeCoin و unlocked.*) وگرنه با هر اجرا پاک می‌شدند
            for (var j2 in p[k]) {
              if (!(j2 in st[k]) && p[k][j2] !== undefined && p[k][j2] !== null) {
                st[k][j2] = p[k][j2];
              }
            }
          } else {
            st[k] = p[k];
          }
        }
      }
    } catch (e) {}
    return st;
  }

  var S = loadState();
  F.S = S;

  var saveTimer = null;
  F.save = function (now) {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    if (now) {
      try { Store.set(KEY, JSON.stringify(S)); } catch (e) {}
      return;
    }
    saveTimer = setTimeout(function () {
      saveTimer = null;
      try { Store.set(KEY, JSON.stringify(S)); } catch (e) {}
    }, 220);
  };
  F.resetAll = function () {
    var st = defaultState();
    for (var k in st) S[k] = st[k];
    F.save(true);
  };

  /* ------------------------------------------------ اعداد و متن */
  var FA_DIGITS = ['۰', '۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹'];
  F.fa = function (n) {
    if (n === null || n === undefined) return '';
    return String(n).replace(/[0-9]/g, function (d) { return FA_DIGITS[+d]; });
  };
  F.faNum = function (n) {
    var s = String(Math.round(n || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '٬');
    return F.fa(s);
  };
  F.esc = function (s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };
  /** نرمال‌سازی حروف عربی/فارسی برای جستجو */
  F.norm = function (s) {
    return String(s || '')
      .replace(/[يى]/g, 'ی').replace(/[ك]/g, 'ک')
      .replace(/[أإآ]/g, 'ا').replace(/[ة]/g, 'ه')
      .replace(/[ً-ٟـ‌‏‎]/g, '')
      .replace(/[۰-۹]/g, function (d) { return String(FA_DIGITS.indexOf(d)); })
      .replace(/\s+/g, ' ')
      .trim().toLowerCase();
  };

  /* ------------------------------------------------ تاریخ شمسی */
  function div(a, b) { return ~~(a / b); }
  function mod(a, b) { return a - ~~(a / b) * b; }

  function g2d(gy, gm, gd) {
    var d = div((gy + div(gm - 8, 6) + 100100) * 1461, 4) +
      div(153 * mod(gm + 9, 12) + 2, 5) + gd - 34840408;
    d = d - div(div(gy + 100100 + div(gm - 8, 6), 100) * 3, 4) + 752;
    return d;
  }
  function d2g(jdn) {
    var j = 4 * jdn + 139361631;
    j = j + div(div(4 * jdn + 183187720, 146097) * 3, 4) * 4 - 3908;
    var i = div(mod(j, 1461), 4) * 5 + 308;
    var gd = div(mod(i, 153), 5) + 1;
    var gm = mod(div(i, 153), 12) + 1;
    var gy = div(j, 1461) - 100100 + div(8 - gm, 6);
    return { gy: gy, gm: gm, gd: gd };
  }
  function jalCal(jy) {
    var breaks = [-61, 9, 38, 199, 426, 686, 756, 818, 1111, 1181, 1210,
      1635, 2060, 2097, 2192, 2262, 2324, 2394, 2456, 3178];
    var bl = breaks.length, gy = jy + 621, leapJ = -14, jp = breaks[0];
    var jm, jump = 0, leap, n, i;
    if (jy < jp || jy >= breaks[bl - 1]) jy = 1400;
    for (i = 1; i < bl; i += 1) {
      jm = breaks[i]; jump = jm - jp;
      if (jy < jm) break;
      leapJ = leapJ + div(jump, 33) * 8 + div(mod(jump, 33), 4);
      jp = jm;
    }
    n = jy - jp;
    leapJ = leapJ + div(n, 33) * 8 + div(mod(n, 33) + 3, 4);
    if (mod(jump, 33) === 4 && jump - n === 4) leapJ += 1;
    var leapG = div(gy, 4) - div((div(gy, 100) + 1) * 3, 4) - 150;
    var march = 20 + leapJ - leapG;
    if (jump - n < 6) n = n - jump + div(jump + 4, 33) * 33;
    leap = mod(mod(n + 1, 33) - 1, 4);
    if (leap === -1) leap = 4;
    return { leap: leap, gy: gy, march: march };
  }
  F.j2g = function (jy, jm, jd) {
    var r = jalCal(jy);
    return d2g(g2d(r.gy, 3, r.march) + (jm - 1) * 31 - div(jm, 7) * (jm - 7) + jd - 1);
  };
  F.g2j = function (gy, gm, gd) {
    var jdn = g2d(gy, gm, gd);
    var gyy = d2g(jdn).gy, jy = gyy - 621;
    var r = jalCal(jy), jdn1f = g2d(gyy, 3, r.march), jd, jm, k;
    k = jdn - jdn1f;
    if (k >= 0) {
      if (k <= 185) { jm = 1 + div(k, 31); jd = mod(k, 31) + 1; return { jy: jy, jm: jm, jd: jd }; }
      k -= 186;
    } else {
      jy -= 1; k += 179;
      if (jalCal(jy).leap === 1) k += 1;
    }
    jm = 7 + div(k, 30); jd = mod(k, 30) + 1;
    return { jy: jy, jm: jm, jd: jd };
  };
  F.jIsLeap = function (jy) { return jalCal(jy).leap === 0; };
  F.jMonthLen = function (jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return F.jIsLeap(jy) ? 30 : 29;
  };

  F.J_MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
    'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند'];
  F.J_DAYS = ['یکشنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنجشنبه', 'جمعه', 'شنبه'];

  F.now = function () { return new Date(); };
  F.todayJ = function (d) {
    d = d || new Date();
    return F.g2j(d.getFullYear(), d.getMonth() + 1, d.getDate());
  };
  F.jText = function (j, withYear) {
    if (!j) return '';
    return F.fa(j.jd) + ' ' + F.J_MONTHS[j.jm - 1] + (withYear === false ? '' : ' ' + F.fa(j.jy));
  };
  F.todayText = function () {
    var d = new Date();
    return F.J_DAYS[d.getDay()] + ' ' + F.jText(F.todayJ(d));
  };
  F.dayKey = function (d) {
    d = d || new Date();
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' + m : m) + '-' + (dd < 10 ? '0' + dd : dd);
  };
  F.weekKey = function (d) {
    d = d || new Date();
    var t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    t.setDate(t.getDate() - ((t.getDay() + 1) % 7)); // شروع هفته: شنبه
    return F.dayKey(t);
  };
  F.monthKey = function () {
    var j = F.todayJ();
    return j.jy + '-' + j.jm;
  };
  F.daysBetween = function (k1, k2) {
    var a = new Date(k1 + 'T00:00:00'), b = new Date(k2 + 'T00:00:00');
    if (isNaN(a.getTime()) || isNaN(b.getTime())) return 999;
    return Math.round((b - a) / 86400000);
  };
  F.addDays = function (d, n) {
    var t = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    t.setDate(t.getDate() + n);
    return t;
  };

  /* ------------------------------------------------ تصادفی با بذر */
  F.hash = function (s) {
    var h = 2166136261 >>> 0;
    s = String(s);
    for (var i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  };
  function mulberry32(a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  /** مولد تصادفی؛ اگر بذر ندهید کاملاً تصادفی است */
  F.rng = function (seed) {
    var r = (seed === undefined || seed === null)
      ? Math.random
      : mulberry32(F.hash(seed));
    var o = {};
    o.next = function () { return r(); };
    o.int = function (min, max) { return min + Math.floor(r() * (max - min + 1)); };
    o.pick = function (arr) { return arr[Math.floor(r() * arr.length) % arr.length]; };
    o.pickN = function (arr, n) {
      var copy = arr.slice(), out = [];
      n = Math.min(n, copy.length);
      for (var i = 0; i < n; i++) out.push(copy.splice(Math.floor(r() * copy.length), 1)[0]);
      return out;
    };
    o.shuffle = function (arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(r() * (i + 1));
        var t = a[i]; a[i] = a[j]; a[j] = t;
      }
      return a;
    };
    o.pct = function (min, max) { return o.int(min, max); };
    return o;
  };
  /** بذر روزانه مخصوص هر کاربر */
  F.daySeed = function (topic) {
    return F.dayKey() + '|' + (S.user.name || 'guest') + '|' + (topic || '');
  };

  /* ------------------------------------------------ DOM */
  F.$ = function (sel, root) { return (root || document).querySelector(sel); };
  F.$$ = function (sel, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(sel));
  };

  var toastTimer = null;
  F.toast = function (msg) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  };

  /* ------------------------------------------------ پنجره کشویی */
  F.sheet = function (html) {
    var wrap = document.getElementById('sheetWrap');
    var body = document.getElementById('sheetBody');
    if (!wrap || !body) return;
    body.innerHTML = html;
    wrap.hidden = false;
    document.body.style.overflow = 'hidden';
  };
  F.closeSheet = function () {
    var wrap = document.getElementById('sheetWrap');
    if (!wrap) return;
    wrap.hidden = true;
    document.body.style.overflow = '';
  };
  F.confirm = function (title, text, okLabel, onOk) {
    F._confirmCb = onOk;
    F.sheet(
      '<div class="center" style="padding:6px 4px 2px">' +
      '<div style="font-size:34px">⚠️</div>' +
      '<h3 style="margin:8px 0 4px;font-size:16px">' + F.esc(title) + '</h3>' +
      '<p class="tiny muted" style="margin:0 0 6px">' + F.esc(text) + '</p></div>' +
      '<div class="btn-row">' +
      '<button class="btn ghost" type="button" data-act="__closeSheet">انصراف</button>' +
      '<button class="btn danger" type="button" data-act="__confirmOk">' + F.esc(okLabel) + '</button>' +
      '</div>'
    );
  };

  /* ------------------------------------------------ صدا و لرزش */
  var audioCtx = null;
  function ctx() {
    if (!S.settings.sound) return null;
    try {
      if (!audioCtx) {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        audioCtx = new AC();
      }
      if (audioCtx.state === 'suspended') audioCtx.resume();
      return audioCtx;
    } catch (e) { return null; }
  }
  function tone(freq, dur, type, gain, delay) {
    var c = ctx(); if (!c) return;
    try {
      var t0 = c.currentTime + (delay || 0);
      var osc = c.createOscillator(), g = c.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freq, t0);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain || 0.06, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      osc.connect(g); g.connect(c.destination);
      osc.start(t0); osc.stop(t0 + dur + 0.05);
    } catch (e) {}
  }
  F.sfx = function (kind) {
    if (!S.settings.sound) return;
    if (kind === 'tap') tone(660, 0.08, 'sine', 0.03);
    else if (kind === 'coin') { tone(880, 0.1, 'triangle', 0.05); tone(1320, 0.14, 'triangle', 0.04, 0.07); }
    else if (kind === 'reveal') { tone(523, 0.3, 'sine', 0.05); tone(784, 0.35, 'sine', 0.04, 0.1); tone(1046, 0.45, 'sine', 0.035, 0.2); }
    else if (kind === 'magic') { tone(392, 0.25, 'triangle', 0.04); tone(587, 0.3, 'triangle', 0.035, 0.09); tone(880, 0.4, 'sine', 0.03, 0.18); }
    else if (kind === 'error') tone(200, 0.2, 'sawtooth', 0.03);
  };
  F.haptic = function (ms) {
    try { if (Native && Native.vibrate) Native.vibrate(ms || 18); } catch (e) {}
  };

  /* ------------------------------------------------ سکه و آمار */
  F.addCoins = function (n, silent) {
    S.coins = Math.max(0, (S.coins || 0) + n);
    F.save();
    F.paintCoins();
    if (!silent && n > 0) { F.sfx('coin'); F.toast('🪙 ' + F.faNum(n) + ' سکه گرفتی'); }
  };
  F.spendCoins = function (n) {
    if ((S.coins || 0) < n) {
      F.sfx('error');
      F.toast('سکه کافی نداری! از بخش سکه‌ها سکه بگیر');
      return false;
    }
    S.coins -= n;
    F.save();
    F.paintCoins();
    return true;
  };
  F.paintCoins = function () {
    var e = document.getElementById('coinCount');
    if (e) e.textContent = F.faNum(S.coins || 0);
  };

  /**
   * فال ویژه را با پرداخت سکه باز می‌کند.
   * اگر قبلاً باز شده یا کاربر ویژه است، دوباره سکه کم نمی‌شود.
   */
  F.unlock = function (key, cost) {
    if (!cost || S.premium || S.unlocked[key]) return true;
    if (!F.spendCoins(cost)) return false;
    S.unlocked[key] = true;
    F.save();
    F.toast('فال ویژه باز شد ✨');
    return true;
  };
  F.isUnlocked = function (key, cost) {
    return !cost || S.premium || !!S.unlocked[key];
  };

  /* ------------------------------------------------ نتیجه فال */
  var uid = 0;
  F.newId = function () {
    uid++;
    return Date.now().toString(36) + '-' + uid.toString(36);
  };

  /**
   * ثبت نتیجه فال در تاریخچه و پیشرفت مأموریت‌ها
   * res = {type, icon, title, subtitle, intent, sections:[{h,p}], meters, quote}
   */
  F.saveFortune = function (res) {
    res.id = res.id || F.newId();
    res.ts = Date.now();
    res.dateKey = F.dayKey();
    res.dateText = F.todayText();
    S.history.unshift(res);
    if (S.history.length > 100) S.history.length = 100;

    S.stats.total = (S.stats.total || 0) + 1;
    S.stats.byType[res.type] = (S.stats.byType[res.type] || 0) + 1;

    F.mission(res.type);
    F.save();
    return res;
  };

  F.favToggle = function (id) {
    var i = S.favorites.indexOf(id);
    if (i >= 0) { S.favorites.splice(i, 1); F.toast('از علاقه‌مندی‌ها حذف شد'); }
    else { S.favorites.push(id); F.sfx('tap'); F.toast('❤️ به علاقه‌مندی‌ها اضافه شد'); }
    F.save();
    return i < 0;
  };
  F.isFav = function (id) { return S.favorites.indexOf(id) >= 0; };
  F.findFortune = function (id) {
    for (var i = 0; i < S.history.length; i++) if (S.history[i].id === id) return S.history[i];
    return null;
  };

  /* ------------------------------------------------ مأموریت‌ها */
  F.mission = function (type) {
    F.rollMissions();
    var m = S.missions;
    m.daily.any = (m.daily.any || 0) + 1;
    m.weekly.any = (m.weekly.any || 0) + 1;
    m.daily[type] = (m.daily[type] || 0) + 1;
    m.weekly[type] = (m.weekly[type] || 0) + 1;
    F.save();
  };
  F.rollMissions = function () {
    var m = S.missions, dk = F.dayKey(), wk = F.weekKey();
    if (m.dayKey !== dk) { m.dayKey = dk; m.daily = {}; m.claimed = m.claimed || {}; m.claimed.daily = {}; }
    if (m.weekKey !== wk) { m.weekKey = wk; m.weekly = {}; m.claimed = m.claimed || {}; m.claimed.weekly = {}; }
    if (!m.claimed) m.claimed = { daily: {}, weekly: {} };
    if (!m.claimed.daily) m.claimed.daily = {};
    if (!m.claimed.weekly) m.claimed.weekly = {};
  };

  /* ------------------------------------------------ ورود روزانه */
  F.checkDay = function () {
    var dk = F.dayKey();
    if (S.stats.lastDay !== dk) {
      S.stats.lastDay = dk;
      S.stats.days = (S.stats.days || 0) + 1;
    }
    var st = S.streak;
    if (!st.last) { st.day = 0; }
    else {
      var diff = F.daysBetween(st.last, dk);
      if (diff === 0) { /* همان روز */ }
      else if (diff === 1) { /* ادامه زنجیره در زمان دریافت جایزه */ }
      else if (diff > 1) { st.day = 0; }
    }
    F.rollMissions();
    F.save();
  };
  F.canClaimDaily = function () { return S.streak.claimed !== F.dayKey(); };
  F.dailyRewards = [100, 150, 200, 250, 300, 400, 700];
  F.claimDaily = function () {
    var dk = F.dayKey();
    if (S.streak.claimed === dk) return null;
    var st = S.streak;
    var diff = st.last ? F.daysBetween(st.last, dk) : 99;
    if (diff === 1 && st.day < 7) st.day = st.day + 1;
    else if (diff === 1 && st.day >= 7) st.day = 1;
    else st.day = 1;
    st.last = dk;
    st.claimed = dk;
    var amount = F.dailyRewards[Math.min(st.day, 7) - 1];
    F.addCoins(amount, true);
    F.save();
    return { day: st.day, amount: amount, special: st.day === 7 };
  };

  /* ------------------------------------------------ مسیریاب */
  App.screens = {};
  App.current = null;
  App.params = {};
  var scrollMem = {};

  App.def = function (name, def) { App.screens[name] = def; def.name = name; };

  App.go = function (route, params) {
    var q = '';
    if (params) {
      var parts = [];
      for (var k in params) {
        if (params[k] === undefined || params[k] === null) continue;
        parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(params[k]));
      }
      if (parts.length) q = '?' + parts.join('&');
    }
    var target = '#/' + route + q;
    if (window.location.hash === target) { App.render(); return; }
    window.location.hash = target;
  };
  App.back = function () {
    if (window.history.length > 1) window.history.back();
    else App.go('home');
  };

  function parseHash() {
    var h = window.location.hash || '';
    h = h.replace(/^#\/?/, '');
    if (!h) return { name: 'home', params: {} };
    var qi = h.indexOf('?');
    var name = qi >= 0 ? h.substring(0, qi) : h;
    var params = {};
    if (qi >= 0) {
      h.substring(qi + 1).split('&').forEach(function (pair) {
        if (!pair) return;
        var kv = pair.split('=');
        try {
          params[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
        } catch (e) { params[kv[0]] = kv[1] || ''; }
      });
    }
    return { name: name || 'home', params: params };
  }

  App.render = function () {
    var r = parseHash();
    var scr = App.screens[r.name];
    if (!scr) { scr = App.screens.home; r.name = 'home'; }

    // ذخیره موقعیت اسکرول صفحه قبلی
    if (App.current && App.current.name) scrollMem[App.current.name] = window.scrollY || 0;

    App.current = scr;
    App.params = r.params;

    var view = document.getElementById('view');
    var title = document.getElementById('topTitle');
    var back = document.getElementById('backBtn');
    if (!view) return;

    F.closeSheet();

    var isHome = (r.name === 'home');
    if (back) back.hidden = isHome;
    if (title) {
      if (isHome) {
        title.innerHTML = '<span class="brand-mark">🔮</span><span class="brand-name">فالگیر</span>';
      } else {
        title.innerHTML = '<span class="brand-name">' + F.esc(scr.title || '') + '</span>';
      }
    }

    var html = '';
    try {
      html = scr.render ? (scr.render(r.params) || '') : '';
    } catch (e) {
      html = '<div class="empty"><span class="e-ico">🌙</span>مشکلی در نمایش این بخش پیش آمد.<br><span class="tiny">' +
        F.esc(e && e.message ? e.message : '') + '</span></div>';
    }
    view.innerHTML = '<div class="screen">' + html + '</div>';

    // نوار پایین
    var activeTab = scr.tab || '';
    F.$$('#tabbar .tab').forEach(function (t) {
      t.classList.toggle('on', t.getAttribute('data-route') === activeTab);
    });

    if (scr.mount) {
      try { scr.mount(r.params); } catch (e) {}
    }

    window.scrollTo(0, scr.keepScroll ? (scrollMem[r.name] || 0) : 0);
    F.paintCoins();
  };

  /* ------------------------------------------------ رویدادهای سراسری */
  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t || !t.closest) return;

    var go = t.closest('[data-go]');
    if (go) {
      var route = go.getAttribute('data-go');
      var arg = go.getAttribute('data-arg');
      F.sfx('tap'); F.haptic(12);
      if (arg) {
        var obj = {};
        try { obj = JSON.parse(arg); } catch (e) { obj = { q: arg }; }
        App.go(route, obj);
      } else App.go(route);
      return;
    }

    var act = t.closest('[data-act]');
    if (act) {
      var name = act.getAttribute('data-act');
      var val = act.getAttribute('data-val');
      if (name === '__closeSheet') { F.closeSheet(); return; }
      if (name === '__confirmOk') {
        var cb = F._confirmCb; F._confirmCb = null; F.closeSheet();
        if (cb) cb();
        return;
      }
      var handlers = (App.current && App.current.actions) || {};
      if (handlers[name]) {
        try { handlers[name](act, val, ev); } catch (e) { F.toast('خطا در انجام عملیات'); }
      }
    }
  }, false);

  window.addEventListener('hashchange', function () { App.render(); });

  /* ------------------------------------------------ تم */
  F.applyTheme = function () {
    var light = S.settings.theme === 'light';
    document.documentElement.setAttribute('data-theme', light ? 'light' : 'dark');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', light ? '#F6F1FF' : '#0B0616');
    try {
      if (Native && Native.setStatusBarColor) Native.setStatusBarColor(light ? '#F6F1FF' : '#0B0616', light);
    } catch (e) {}
  };

  /* ------------------------------------------------ اشتراک‌گذاری */
  function wrapText(ctx2, text, maxWidth) {
    var words = String(text).split(' '), lines = [], line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx2.measureText(test).width > maxWidth && line) {
        lines.push(line); line = words[i];
      } else line = test;
    }
    if (line) lines.push(line);
    return lines;
  }

  F.buildShareImage = function (res) {
    var cv = document.getElementById('shareCanvas');
    if (!cv || !cv.getContext) return null;
    var W = 900, H = 1600;
    cv.width = W; cv.height = H;
    var c = cv.getContext('2d');
    if (!c) return null;

    var g = c.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, '#1B0B3A'); g.addColorStop(0.5, '#2A1257'); g.addColorStop(1, '#0B0616');
    c.fillStyle = g; c.fillRect(0, 0, W, H);

    var rg = c.createRadialGradient(W * 0.8, 120, 20, W * 0.8, 120, 520);
    rg.addColorStop(0, 'rgba(233,196,106,.25)'); rg.addColorStop(1, 'rgba(233,196,106,0)');
    c.fillStyle = rg; c.fillRect(0, 0, W, H);

    var sr = F.rng('share' + res.id);
    for (var i = 0; i < 70; i++) {
      var x = sr.next() * W, y = sr.next() * H, rr = sr.next() * 2.1 + 0.5;
      c.globalAlpha = 0.25 + sr.next() * 0.6;
      c.fillStyle = i % 4 === 0 ? '#E9C46A' : '#FFFFFF';
      c.beginPath(); c.arc(x, y, rr, 0, 6.283); c.fill();
    }
    c.globalAlpha = 1;

    c.direction = 'rtl';
    c.textAlign = 'right';
    var right = W - 70, maxW = W - 140, y2 = 150;

    c.font = 'bold 52px Tahoma, sans-serif';
    c.fillStyle = '#E9C46A';
    c.fillText((res.icon || '🔮') + ' ' + (res.title || 'فال'), right, y2);
    y2 += 56;

    if (res.subtitle) {
      c.font = '30px Tahoma, sans-serif';
      c.fillStyle = '#C9B8E8';
      c.fillText(res.subtitle, right, y2);
      y2 += 46;
    }
    c.strokeStyle = 'rgba(233,196,106,.5)';
    c.lineWidth = 2;
    c.beginPath(); c.moveTo(70, y2); c.lineTo(W - 70, y2); c.stroke();
    y2 += 50;

    if (res.intent) {
      c.font = 'bold 30px Tahoma, sans-serif';
      c.fillStyle = '#B57BFF';
      c.fillText('نیت: ' + res.intent, right, y2);
      y2 += 50;
    }

    var secs = res.sections || [];
    for (var s = 0; s < secs.length && y2 < H - 240; s++) {
      c.font = 'bold 34px Tahoma, sans-serif';
      c.fillStyle = '#F7E3A1';
      c.fillText(secs[s].h || '', right, y2);
      y2 += 46;
      c.font = '29px Tahoma, sans-serif';
      c.fillStyle = '#EDE6FA';
      var plain = String(secs[s].p || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
      var lines = wrapText(c, plain, maxW);
      for (var l = 0; l < lines.length && y2 < H - 230; l++) {
        c.fillText(lines[l], right, y2);
        y2 += 42;
      }
      y2 += 22;
    }

    // پانویس
    c.textAlign = 'center';
    c.font = 'bold 42px Tahoma, sans-serif';
    c.fillStyle = '#E9C46A';
    c.fillText('🔮 فالگیر', W / 2, H - 120);
    c.font = '26px Tahoma, sans-serif';
    c.fillStyle = '#9A8CB8';
    c.fillText('برنامه جامع فال و طالع‌بینی — SMRx', W / 2, H - 74);
    c.font = '22px Tahoma, sans-serif';
    c.fillStyle = '#7C6DA0';
    c.fillText('این نتیجه صرفاً جنبه سرگرمی دارد', W / 2, H - 36);

    try { return cv.toDataURL('image/jpeg', 0.86); } catch (e) { return null; }
  };

  F.shareResult = function (res) {
    var text = (res.icon || '🔮') + ' ' + (res.title || 'فال') + '\n';
    if (res.intent) text += 'نیت: ' + res.intent + '\n';
    (res.sections || []).forEach(function (s) {
      text += '\n' + (s.h || '') + '\n' + String(s.p || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
    });
    text += '\n\n🔮 برنامه فالگیر — SMRx';

    var img = null;
    try { img = F.buildShareImage(res); } catch (e) { img = null; }

    if (Native && Native.shareImage && img) {
      try { Native.shareImage(img, text); return; } catch (e) {}
    }
    if (Native && Native.shareText) {
      try { Native.shareText(text); return; } catch (e) {}
    }
    if (navigator.share) {
      navigator.share({ title: 'فالگیر', text: text }).catch(function () {});
      return;
    }
    F.toast('اشتراک‌گذاری در این حالت پشتیبانی نمی‌شود');
  };

  F.saveImage = function (res) {
    var img = null;
    try { img = F.buildShareImage(res); } catch (e) {}
    if (Native && Native.saveImage && img) {
      var ok = false;
      try { ok = Native.saveImage(img); } catch (e) { ok = false; }
      if (ok) { F.sfx('coin'); return; }
    }
    F.toast('ذخیره ممکن نشد؛ از اشتراک‌گذاری استفاده کن');
  };

  window.F = F;
  window.App = App;
})();
