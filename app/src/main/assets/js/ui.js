/* اجزای مشترک رابط کاربری */
(function () {
  'use strict';
  var F = window.F, UI = {};

  UI.reg = {};

  UI.head = function (icon, title, sub) {
    return '<div class="hero"><div class="hero-row">' +
      '<div class="avatar">' + icon + '</div>' +
      '<div style="flex:1;min-width:0">' +
      '<div class="hero-name">' + F.esc(title) + '</div>' +
      '<div class="hero-hi">' + F.esc(sub || '') + '</div>' +
      '</div></div></div>';
  };

  UI.secTitle = function (text, link, route) {
    return '<div class="sec-title"><span>' + text + '</span><i class="st-line"></i>' +
      (link ? '<a data-go="' + route + '">' + F.esc(link) + ' ›</a>' : '') + '</div>';
  };

  UI.tile = function (c) {
    var flag = '';
    if (c.tag === 'hot') flag = '<span class="flag">داغ</span>';
    else if (c.tag === 'new') flag = '<span class="flag new">جدید</span>';
    else if (c.tag === 'pro') flag = '<span class="flag pro">ویژه</span>';
    return '<div class="tile' + (c.tag === 'hot' ? ' hot' : '') + '" data-go="' + c.r + '">' + flag +
      '<span class="t-ico">' + c.e + '</span>' +
      '<div class="t-name">' + F.esc(c.n) + '</div>' +
      '<div class="t-desc">' + F.esc(c.d || '') + '</div></div>';
  };

  UI.grid = function (list, cls) {
    var h = '<div class="grid stagger ' + (cls || '') + '">';
    for (var i = 0; i < list.length; i++) h += UI.tile(list[i]);
    return h + '</div>';
  };

  UI.meter = function (label, value, cls) {
    return '<div class="meter"><div class="meter-top"><span>' + label + '</span>' +
      '<b>' + F.fa(value) + '٪</b></div>' +
      '<div class="bar ' + (cls || '') + '"><i data-w="' + value + '"></i></div></div>';
  };

  UI.ring = function (value, label) {
    var r = 56, c = 2 * Math.PI * r;
    var off = c - (c * value / 100);
    return '<div class="ring-wrap"><div class="ring">' +
      '<svg viewBox="0 0 132 132" width="132" height="132">' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="10"/>' +
      '<circle cx="66" cy="66" r="' + r + '" fill="none" stroke="url(#gg)" stroke-width="10" stroke-linecap="round"' +
      ' stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-ring="' + off.toFixed(1) + '"/>' +
      '<defs><linearGradient id="gg" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0%" stop-color="#B57BFF"/><stop offset="100%" stop-color="#E9C46A"/>' +
      '</linearGradient></defs></svg>' +
      '<div><div class="rv">' + F.fa(value) + '٪</div><div class="rl">' + F.esc(label) + '</div></div>' +
      '</div></div>';
  };

  UI.note = function (t) { return '<div class="note">' + t + '</div>'; };

  UI.disclaimer = function () {
    return UI.note('⚠️ تمام فال‌ها، طالع‌بینی‌ها و تعبیرهای این برنامه صرفاً جنبه <b>سرگرمی</b> دارند و ادعای پیش‌بینی قطعی آینده وجود ندارد. برای تصمیم‌های پزشکی، حقوقی و مالی حتماً با متخصص مشورت کنید.');
  };

  UI.empty = function (icon, text, btn, route) {
    return '<div class="empty"><span class="e-ico">' + icon + '</span>' + text +
      (btn ? '<div style="max-width:220px;margin:14px auto 0"><button class="btn gold" type="button" data-go="' + route + '">' + F.esc(btn) + '</button></div>' : '') +
      '</div>';
  };

  UI.intent = function (ph, val) {
    return '<div class="field"><label class="label">🌙 نیت خود را بنویس</label>' +
      '<textarea class="textarea" id="intentBox" maxlength="180" placeholder="' + F.esc(ph || 'نیت کن و آرزویت را بنویس...') + '">' +
      F.esc(val || '') + '</textarea></div>';
  };
  UI.getIntent = function () {
    var e = document.getElementById('intentBox');
    return e ? e.value.trim().slice(0, 180) : '';
  };

  UI.cost = function (n) {
    if (!n) return '<span class="badge ok">رایگان</span>';
    return '<span class="badge gold">🪙 ' + F.fa(n) + '</span>';
  };

  /** جعبه نتیجه فال */
  UI.result = function (res, opts) {
    opts = opts || {};
    UI.reg[res.id] = res;
    var h = '<div class="result" id="res_' + res.id + '">';
    h += '<div class="result-head"><span class="r-ico">' + (res.icon || '🔮') + '</span>' +
      '<div style="flex:1;min-width:0"><h3>' + F.esc(res.title) + '</h3>' +
      '<span>' + F.esc(res.subtitle || res.dateText || F.todayText()) + '</span></div></div>';

    if (res.intent) {
      h += '<div class="badge gold" style="margin-bottom:10px">🌙 نیت: ' + F.esc(res.intent) + '</div>';
    }
    if (res.quote) h += '<div class="quote">' + res.quote + '</div>';

    if (res.meters && res.meters.length) {
      h += '<div class="sec">';
      for (var m = 0; m < res.meters.length; m++) {
        h += UI.meter(res.meters[m].label, res.meters[m].value, res.meters[m].cls);
      }
      h += '</div>';
    }

    var secs = res.sections || [];
    for (var i = 0; i < secs.length; i++) {
      h += '<div class="sec"><h4>' + secs[i].h + '</h4><p>' + secs[i].p + '</p></div>';
    }

    if (opts.actions !== false) {
      h += '<div class="btn-row">' +
        '<button class="btn gold" type="button" data-act="share" data-val="' + res.id + '">📤 اشتراک‌گذاری</button>' +
        '<button class="btn" type="button" data-act="favres" data-val="' + res.id + '">' +
        (F.isFav(res.id) ? '❤️' : '🤍') + '</button>' +
        '<button class="btn" type="button" data-act="savepic" data-val="' + res.id + '">💾</button>' +
        '</div>';
    }
    if (opts.again) {
      h += '<button class="btn purple" type="button" data-act="again">🔄 ' + F.esc(opts.again) + '</button>';
    }
    h += '</div>';
    return h;
  };

  /** انیمیشن نوارها و حلقه‌ها پس از نمایش */
  UI.animate = function () {
    setTimeout(function () {
      F.$$('.bar > i').forEach(function (el) {
        var w = el.getAttribute('data-w');
        if (w !== null) el.style.width = w + '%';
      });
      F.$$('[data-ring]').forEach(function (el) {
        el.style.transition = 'stroke-dashoffset 1.2s cubic-bezier(.2,.9,.3,1)';
        el.style.strokeDashoffset = el.getAttribute('data-ring');
      });
    }, 60);
  };

  /** نمایش نتیجه با کمی تأخیر و افکت */
  UI.reveal = function (containerId, html, delay) {
    var box = document.getElementById(containerId);
    if (!box) return;
    box.innerHTML = '<div class="spin-load"></div><div class="center tiny muted">در حال خواندن نشانه‌ها...</div>';
    setTimeout(function () {
      box.innerHTML = html;
      UI.animate();
      F.sfx('reveal'); F.haptic(24);
      try {
        var top = box.getBoundingClientRect().top + window.scrollY - 70;
        window.scrollTo({ top: top, behavior: 'smooth' });
      } catch (e) {}
    }, delay === undefined ? 900 : delay);
  };

  /* عملیات مشترک نتیجه */
  UI.acts = {
    share: function (el, id) {
      var r = UI.reg[id] || F.findFortune(id);
      if (r) F.shareResult(r);
    },
    savepic: function (el, id) {
      var r = UI.reg[id] || F.findFortune(id);
      if (r) F.saveImage(r);
    },
    favres: function (el, id) {
      var on = F.favToggle(id);
      el.innerHTML = on ? '❤️' : '🤍';
    }
  };
  UI.with = function (obj) {
    var o = {}, k;
    for (k in UI.acts) o[k] = UI.acts[k];
    for (k in obj) o[k] = obj[k];
    return o;
  };

  /** انتخاب تاریخ تولد شمسی */
  UI.birthPicker = function (b) {
    var jy = b ? b.jy : 1375, jm = b ? b.jm : 1, jd = b ? b.jd : 1;
    var y = '', i;
    for (i = 1400; i >= 1300; i--) y += '<option value="' + i + '"' + (i === jy ? ' selected' : '') + '>' + F.fa(i) + '</option>';
    var mo = '';
    for (i = 1; i <= 12; i++) mo += '<option value="' + i + '"' + (i === jm ? ' selected' : '') + '>' + F.J_MONTHS[i - 1] + '</option>';
    var da = '';
    for (i = 1; i <= 31; i++) da += '<option value="' + i + '"' + (i === jd ? ' selected' : '') + '>' + F.fa(i) + '</option>';
    return '<label class="label">🎂 تاریخ تولد (شمسی)</label><div class="row3">' +
      '<select class="select" id="bY">' + y + '</select>' +
      '<select class="select" id="bM">' + mo + '</select>' +
      '<select class="select" id="bD">' + da + '</select></div>';
  };
  UI.readBirth = function () {
    var y = document.getElementById('bY'), m = document.getElementById('bM'), d = document.getElementById('bD');
    if (!y || !m || !d) return null;
    var jy = parseInt(y.value, 10), jm = parseInt(m.value, 10), jd = parseInt(d.value, 10);
    if (!jy || !jm || !jd) return null;
    var max = F.jMonthLen(jy, jm);
    if (jd > max) jd = max;
    return { jy: jy, jm: jm, jd: jd };
  };

  /* انتخاب تصویر از گالری یا دوربین */
  UI.picker = function (id, label, hint) {
    return '<div class="uploader" data-act="pick" data-val="' + id + '">' +
      '<span class="u-ico">📷</span><b>' + F.esc(label) + '</b>' +
      '<div class="tiny muted">' + F.esc(hint || 'از گالری انتخاب کن یا عکس بگیر') + '</div>' +
      '<input type="file" accept="image/*" id="' + id + '" hidden></div>' +
      '<div id="' + id + '_prev"></div>';
  };
  UI.bindPicker = function (id, onDone) {
    var input = document.getElementById(id);
    if (!input) return;
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      if (f.size > 12 * 1024 * 1024) { F.toast('حجم تصویر خیلی زیاد است'); return; }
      var rd = new FileReader();
      rd.onload = function (ev) {
        var prev = document.getElementById(id + '_prev');
        if (prev) prev.innerHTML = '<img class="preview" src="' + ev.target.result + '" alt="">';
        if (onDone) onDone(ev.target.result);
      };
      rd.onerror = function () { F.toast('خواندن تصویر ممکن نشد'); };
      rd.readAsDataURL(f);
    });
  };
  UI.acts.pick = function (el, id) {
    var input = document.getElementById(id);
    if (input) input.click();
  };

  /** نوار انتخاب (چیپ) */
  UI.chips = function (list, activeKey, act, scroll) {
    var h = '<div class="chips' + (scroll ? ' scroll' : '') + '">';
    for (var i = 0; i < list.length; i++) {
      h += '<div class="chip' + (list[i].k === activeKey ? ' on' : '') + '" data-act="' + act +
        '" data-val="' + F.esc(list[i].k) + '">' + (list[i].e ? list[i].e + ' ' : '') + F.esc(list[i].n) + '</div>';
    }
    return h + '</div>';
  };

  window.UI = UI;
})();
