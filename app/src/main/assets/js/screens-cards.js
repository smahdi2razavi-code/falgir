/* فال قهوه، تاروت، ورق، شمع و کف‌بینی */
(function () {
  'use strict';
  var F = window.F, App = window.App, UI = window.UI, S = F.S, M = window.MISC;
  var C = window.COFFEE, T = window.TAROT;

  /* ============================================================ فال قهوه */
  var cup = { type: 'general', picked: [], stains: [], angle: 0, photo: null };

  /**
   * نقش‌ها را روی دو حلقه داخل فنجان می‌چیند تا هرگز روی هم نیفتند
   * (۲ نقش در حلقه داخلی و ۵ نقش در حلقه بیرونی با کمی جابه‌جایی تصادفی)
   */
  function buildStains(seed) {
    var r = F.rng(seed);
    var list = r.pickN(C.symbols, 7);
    var out = [];
    var base = r.next() * Math.PI * 2;
    var rings = [{ n: 2, rad: 13, off: 0 }, { n: 5, rad: 29, off: Math.PI / 5 }];
    var idx = 0;
    for (var k = 0; k < rings.length; k++) {
      var ring = rings[k];
      for (var i = 0; i < ring.n && idx < list.length; i++, idx++) {
        var ang = base + ring.off + (i * 2 * Math.PI / ring.n) + (r.next() - 0.5) * 0.35;
        var rad = ring.rad + (r.next() - 0.5) * 3;
        out.push({
          s: list[idx],
          x: Math.round(50 + Math.cos(ang) * rad),
          y: Math.round(50 + Math.sin(ang) * rad),
          rot: r.int(-25, 25),
          sz: r.int(16, 21)
        });
      }
    }
    return out;
  }

  function renderStains() {
    var inner = document.getElementById('cupInner');
    if (!inner) return;
    var html = '';
    for (var i = 0; i < cup.stains.length; i++) {
      var st = cup.stains[i];
      var on = cup.picked.indexOf(i) >= 0;
      html += '<div class="stain' + (on ? ' on' : '') + '" data-act="stain" data-val="' + i +
        '" style="left:' + st.x + '%;top:' + st.y + '%;font-size:' + st.sz + 'px">' +
        '<span style="transform:rotate(' + st.rot + 'deg)">' + st.s.e + '</span></div>';
    }
    inner.innerHTML = html;
  }

  /* چرخاندن فنجان — وضعیت در سطح ماژول تا شنونده‌ها فقط یک بار ثبت شوند */
  var drag = { on: false, x: 0, a: 0 };
  function cupX(e) { return (e.touches && e.touches[0]) ? e.touches[0].clientX : e.clientX; }
  function cupDown(e) { drag.on = true; drag.x = cupX(e); drag.a = cup.angle; }
  function cupMove(e) {
    if (!drag.on) return;
    var el = document.getElementById('cupEl');
    if (!el) { drag.on = false; return; }
    cup.angle = drag.a + (cupX(e) - drag.x) * 0.6;
    el.style.transform = 'rotate(' + cup.angle + 'deg)';
    if (e.type === 'touchmove' && e.cancelable) e.preventDefault();
  }
  function cupUp() { drag.on = false; }
  window.addEventListener('mousemove', cupMove);
  window.addEventListener('mouseup', cupUp);

  function cupCount() {
    var stage = document.getElementById('cupEl');
    if (!stage || !stage.closest('.card')) return;
    var sm = stage.closest('.card').querySelector('.card-title small');
    if (sm) sm.textContent = F.fa(cup.picked.length) + ' از ۳ نقش';
  }

  App.def('coffee', {
    title: 'فال قهوه', tab: 'all',
    render: function () {
      if (!cup.stains.length) cup.stains = buildStains('cup' + Date.now());
      var h = UI.head('☕', 'فال قهوه', 'نیت کن، فنجان را بچرخان و نقش‌ها را بخوان');
      h += '<div class="card">' + UI.intent('مثلاً: آیا در کارم موفق می‌شوم؟', App.params.intent || '') +
        '<label class="label">نوع فال</label>' +
        UI.chips(C.types.map(function (t) { return { k: t.k, n: t.n, e: t.e }; }), cup.type, 'ctype', true) +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">🌀</span>فنجان را بچرخان' +
        '<small>' + F.fa(cup.picked.length) + ' از ۳ نقش</small></div>' +
        '<div class="cup-stage"><div class="cup" id="cupEl"><div class="cup-inner" id="cupInner"></div></div></div>' +
        '<div class="cup-hint">فنجان را با انگشت بچرخان و روی نقش‌هایی که می‌بینی بزن (تا ۳ نقش)</div>' +
        '<div class="btn-row">' +
        '<button class="btn gold" type="button" data-act="read">☕ خواندن فال</button>' +
        '<button class="btn" type="button" data-act="reshuffle">🔄</button>' +
        '</div></div>';

      h += '<div class="card"><div class="card-title"><span class="em">📷</span>عکس فنجان (اختیاری)</div>' +
        UI.picker('cupPhoto', 'افزودن عکس فنجان', 'عکس ذخیره می‌شود تا در کنار نتیجه ببینی') +
        '<div class="tiny muted" style="margin-top:8px">تحلیل خودکار تصویر در نسخه‌های بعدی اضافه می‌شود؛ فعلاً تفسیر بر پایه نقش‌های انتخابی توست.</div>' +
        '</div>';

      h += '<div id="coffeeOut"></div>';
      return h;
    },
    mount: function () {
      renderStains();
      var el = document.getElementById('cupEl');
      if (!el) return;
      // شنونده‌های خود عنصر با هر بار ساخته شدن صفحه از بین می‌روند (بدون نشتی)
      el.addEventListener('touchstart', cupDown, { passive: true });
      el.addEventListener('touchmove', cupMove, { passive: false });
      el.addEventListener('touchend', cupUp);
      el.addEventListener('mousedown', cupDown);
      el.style.transform = 'rotate(' + cup.angle + 'deg)';
      UI.bindPicker('cupPhoto', function (d) { cup.photo = d; F.toast('عکس فنجان اضافه شد'); });
    },
    actions: UI.with({
      ctype: function (el, v) {
        cup.type = v;
        F.$$('.chips .chip').forEach(function (c) { c.classList.remove('on'); });
        el.classList.add('on');
        F.sfx('tap');
      },
      stain: function (el, v) {
        var i = parseInt(v, 10);
        var at = cup.picked.indexOf(i);
        if (at >= 0) {
          cup.picked.splice(at, 1);
          el.classList.remove('on');
        } else {
          if (cup.picked.length >= 3) { F.toast('حداکثر ۳ نقش می‌توانی انتخاب کنی'); return; }
          cup.picked.push(i);
          el.classList.add('on');
        }
        F.sfx('tap'); F.haptic(10);
        cupCount();
      },
      reshuffle: function () {
        cup.stains = buildStains('cup' + Date.now() + Math.random());
        cup.picked = [];
        cup.angle = 0;
        F.sfx('magic');
        renderStains();
        cupCount();
        var el = document.getElementById('cupEl');
        if (el) el.style.transform = 'rotate(0deg)';
      },
      read: function () {
        var intent = UI.getIntent();
        var seed = intent + '|' + cup.type + '|' + Date.now();
        var r = F.rng(seed);
        var chosen = [];
        if (cup.picked.length) {
          for (var i = 0; i < cup.picked.length; i++) chosen.push(cup.stains[cup.picked[i]].s);
        } else {
          chosen = r.pickN(C.symbols, 3);
        }
        var type = null;
        for (var t = 0; t < C.types.length; t++) if (C.types[t].k === cup.type) type = C.types[t];
        type = type || C.types[0];

        var secs = [{ h: '☕ نگاه اول به فنجان', p: F.esc(r.pick(C.openings)) }];
        for (var j = 0; j < chosen.length; j++) {
          secs.push({
            h: chosen[j].e + ' نقش ' + F.esc(chosen[j].n),
            p: F.esc(chosen[j].g) + '<br>' + F.esc(chosen[j][type.f])
          });
        }
        secs.push({ h: '🌙 سخن پایانی', p: F.esc(r.pick(C.closings)) });

        var res = F.saveFortune({
          type: 'coffee', icon: '☕', title: 'فال قهوه — ' + type.n,
          subtitle: F.todayText(), intent: intent, sections: secs,
          meters: [
            { label: 'انرژی مثبت', value: r.int(60, 96), cls: '' },
            { label: 'گشایش', value: r.int(55, 95), cls: 'money' }
          ]
        });
        var out = UI.result(res, { again: 'یک فنجان دیگر' });
        if (cup.photo) out = '<img class="preview" src="' + cup.photo + '" alt="">' + out;
        UI.reveal('coffeeOut', out);
      },
      again: function () {
        cup.stains = buildStains('cup' + Date.now() + Math.random());
        cup.picked = [];
        App.render();
      }
    })
  });

  /* ============================================================ تاروت */
  var tarot = { spread: 'three', cards: [], flipped: [], done: false };

  function tarotSpread(k) {
    for (var i = 0; i < T.spreads.length; i++) if (T.spreads[i].k === k) return T.spreads[i];
    return T.spreads[1];
  }

  App.def('tarot', {
    title: 'فال تاروت', tab: 'all',
    render: function () {
      var sp = tarotSpread(tarot.spread);
      var h = UI.head('🃏', 'فال تاروت', '۷۸ کارت اصیل با تفسیر کامل');
      h += '<div class="card">' + UI.intent('نیتت را بنویس تا کارت‌ها پاسخ دهند...', App.params.intent || '') +
        '<label class="label">نوع فال</label>' +
        UI.chips(T.spreads.map(function (s) { return { k: s.k, n: s.n, e: s.e }; }), tarot.spread, 'tspread', true) +
        '<div class="tiny muted" style="margin-top:4px">' + F.esc(sp.d) + ' • ' + UI.cost(sp.cost) + '</div>' +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">✨</span>کارت‌ها را برگردان' +
        '<small>' + F.fa(tarot.flipped.length) + ' از ' + F.fa(sp.count) + '</small></div>' +
        '<div class="deck" id="tdeck"></div>' +
        '<div class="tiny muted center">روی هر کارت بزن تا برگردد</div>' +
        '<div class="btn-row">' +
        '<button class="btn gold" type="button" data-act="draw">🔮 کارت‌های تازه</button>' +
        '</div></div>';
      h += '<div id="tarotOut"></div>';
      return h;
    },
    mount: function () {
      var sp = tarotSpread(tarot.spread);
      if (!tarot.cards.length || tarot.cards.length !== sp.count) {
        tarot.cards = F.rng().pickN(T.cards, sp.count);
        tarot.flipped = [];
        tarot.done = false;
      }
      var deck = document.getElementById('tdeck');
      if (!deck) return;
      var h = '';
      for (var i = 0; i < tarot.cards.length; i++) {
        var c = tarot.cards[i], on = tarot.flipped.indexOf(i) >= 0;
        h += '<div class="tcard' + (on ? ' flip' : '') + '" data-act="flip" data-val="' + i + '">' +
          '<div class="tcard-inner">' +
          '<div class="tface tback">🔮</div>' +
          '<div class="tface tfront"><span class="tf-ico">' + c.e + '</span>' +
          '<span class="tf-name">' + F.esc(c.n) + '</span>' +
          '<span class="tf-pos">' + F.esc(sp.pos[i] || '') + '</span></div>' +
          '</div></div>';
      }
      deck.innerHTML = h;
    },
    actions: UI.with({
      tspread: function (el, v) {
        var sp = tarotSpread(v);
        if (sp.cost && !S.premium) {
          if (!F.spendCoins(sp.cost)) return;
          F.toast('فال ویژه باز شد ✨');
        }
        tarot.spread = v;
        tarot.cards = []; tarot.flipped = []; tarot.done = false;
        App.render();
      },
      flip: function (el, v) {
        var i = parseInt(v, 10);
        if (tarot.flipped.indexOf(i) >= 0) return;
        tarot.flipped.push(i);
        el.classList.add('flip');
        F.sfx('tap'); F.haptic(14);
        var sp = tarotSpread(tarot.spread);
        var head = el.closest('.card').querySelector('.card-title small');
        if (head) head.textContent = F.fa(tarot.flipped.length) + ' از ' + F.fa(sp.count);
        if (tarot.flipped.length === sp.count && !tarot.done) {
          tarot.done = true;
          setTimeout(App.screens.tarot.actions.finish, 700);
        }
      },
      finish: function () {
        var sp = tarotSpread(tarot.spread);
        var intent = UI.getIntent();
        var r = F.rng(intent + Date.now());
        var secs = [];
        var pos = 0, neg = 0;
        for (var i = 0; i < tarot.cards.length; i++) {
          var c = tarot.cards[i];
          var body = '<b>' + F.esc(sp.pos[i] || 'کارت') + '</b><br>' + F.esc(c.g) +
            '<br><b>💛 عشق:</b> ' + F.esc(c.l) +
            '<br><b>💼 کار:</b> ' + F.esc(c.w) +
            '<br><b>💰 مالی:</b> ' + F.esc(c.m) +
            '<br><b>✅ نکته مثبت:</b> ' + F.esc(c.p) +
            '<br><b>⚠️ نکته منفی:</b> ' + F.esc(c.b);
          secs.push({ h: c.e + ' ' + F.esc(c.n), p: body });
          pos += 1; neg += 0;
        }
        var finals = [
          'مجموع کارت‌ها می‌گوید مسیر تو رو به جلوست؛ فقط باید تردید را کنار بگذاری.',
          'کارت‌ها از دوره‌ای پرتحول خبر می‌دهند که در پایانش آرامش است.',
          'پیام کلی کارت‌ها صبر و ادامه دادن است؛ نتیجه نزدیک‌تر از تصور توست.',
          'کارت‌ها می‌گویند کلید این ماجرا در دست خودت است، نه دیگران.',
          'انرژی کارت‌ها مثبت است؛ اگر امروز اقدام کنی نتیجه بهتری می‌گیری.'
        ];
        secs.push({ h: '🔮 تفسیر نهایی', p: F.esc(r.pick(finals)) });

        var res = F.saveFortune({
          type: 'tarot', icon: '🃏', title: sp.n + ' تاروت',
          subtitle: F.esc(sp.d), intent: intent, sections: secs,
          meters: [
            { label: 'انرژی مثبت کارت‌ها', value: r.int(58, 95), cls: '' },
            { label: 'احتمال تحقق نیت', value: r.int(50, 93), cls: 'love' }
          ]
        });
        UI.reveal('tarotOut', UI.result(res, { again: 'فال دوباره' }), 500);
      },
      draw: function () {
        tarot.cards = []; tarot.flipped = []; tarot.done = false;
        F.sfx('magic');
        App.render();
      },
      again: function () {
        tarot.cards = []; tarot.flipped = []; tarot.done = false;
        App.render();
      }
    })
  });

  /* ============================================================ فال ورق */
  var cards = { spread: 'three', fan: [], picked: [], done: false };

  function cardSpread(k) {
    for (var i = 0; i < M.cardSpreads.length; i++) if (M.cardSpreads[i].k === k) return M.cardSpreads[i];
    return M.cardSpreads[1];
  }

  /** کارت‌های انتخاب‌شده را با انیمیشن برگرداندن نشان می‌دهد */
  function renderPicked() {
    var box = document.getElementById('cpicked');
    if (!box) return;
    var sp = cardSpread(cards.spread);
    var p = '';
    for (var j = 0; j < cards.picked.length; j++) {
      var c = cards.fan[cards.picked[j]];
      p += '<div class="tcard' + (j < cards.picked.length - 1 ? ' flip' : '') + '"><div class="tcard-inner">' +
        '<div class="tface tback">🔮</div>' +
        '<div class="tface tfront"><span class="tf-ico" style="color:' + c.color + '">' + c.e + '</span>' +
        '<span class="tf-name">' + F.esc(c.n) + '</span>' +
        '<span class="tf-pos">' + F.esc(sp.pos[j] || '') + '</span></div>' +
        '</div></div>';
    }
    box.innerHTML = p;
    // آخرین کارت با تأخیر کوتاه برمی‌گردد تا انیمیشن دیده شود
    var last = box.lastElementChild;
    if (last) setTimeout(function () { last.classList.add('flip'); }, 60);
  }

  App.def('cards', {
    title: 'فال ورق', tab: 'all',
    render: function () {
      var sp = cardSpread(cards.spread);
      var h = UI.head('🎴', 'فال ورق', 'نیت کن و ورق‌هایت را انتخاب کن');
      h += '<div class="card">' + UI.intent('نیتت را بنویس...', App.params.intent || '') +
        '<label class="label">نوع فال</label>' +
        UI.chips(M.cardSpreads.map(function (s) { return { k: s.k, n: s.n, e: s.e }; }), cards.spread, 'cspread', true) +
        '<div class="tiny muted" style="margin-top:4px">' + F.fa(sp.count) + ' کارت • ' + UI.cost(sp.cost) + '</div>' +
        '</div>';
      h += '<div class="card"><div class="card-title"><span class="em">🎴</span>یک ورق انتخاب کن' +
        '<small>' + F.fa(cards.picked.length) + ' از ' + F.fa(sp.count) + '</small></div>' +
        '<div class="deck-fan" id="cfan"></div>' +
        '<div id="cpicked" class="deck"></div>' +
        '<div class="btn-row"><button class="btn gold" type="button" data-act="reset">🔄 بر زدن دوباره</button></div>' +
        '</div><div id="cardsOut"></div>';
      return h;
    },
    mount: function () {
      if (!cards.fan.length) {
        cards.fan = F.rng().shuffle(M.deck).slice(0, 21);
        cards.picked = [];
        cards.done = false;
      }
      var fan = document.getElementById('cfan');
      if (fan) {
        var h = '';
        for (var i = 0; i < cards.fan.length; i++) {
          var used = cards.picked.indexOf(i) >= 0;
          h += '<div class="mini-card' + (used ? ' used' : '') + '" data-act="pickcard" data-val="' + i + '">🔮</div>';
        }
        fan.innerHTML = h;
      }
      renderPicked();
    },
    actions: UI.with({
      cspread: function (el, v) {
        var sp = cardSpread(v);
        if (sp.cost && !S.premium && !F.spendCoins(sp.cost)) return;
        cards.spread = v; cards.fan = []; cards.picked = []; cards.done = false;
        App.render();
      },
      pickcard: function (el, v) {
        var sp = cardSpread(cards.spread);
        var i = parseInt(v, 10);
        if (cards.picked.indexOf(i) >= 0) return;
        if (cards.picked.length >= sp.count) return;
        cards.picked.push(i);
        F.sfx('tap'); F.haptic(12);
        el.classList.add('used');
        renderPicked();
        var fan = document.getElementById('cfan');
        if (fan && fan.closest('.card')) {
          var sm = fan.closest('.card').querySelector('.card-title small');
          if (sm) sm.textContent = F.fa(cards.picked.length) + ' از ' + F.fa(sp.count);
        }
        if (cards.picked.length === sp.count && !cards.done) {
          cards.done = true;
          setTimeout(App.screens.cards.actions.finish, 600);
        }
      },
      finish: function () {
        var sp = cardSpread(cards.spread);
        var intent = UI.getIntent();
        var r = F.rng(intent + Date.now());
        var secs = [];
        for (var i = 0; i < cards.picked.length; i++) {
          var c = cards.fan[cards.picked[i]];
          secs.push({
            h: c.e + ' ' + F.esc(c.n) + ' — ' + F.esc(sp.pos[i] || ''),
            p: F.esc(c.t) + '<br><b>✅ نکته مثبت:</b> ' + F.esc(c.p) + '<br><b>⚠️ هشدار:</b> ' + F.esc(c.b)
          });
        }
        secs.push({
          h: '🎴 جمع‌بندی ورق‌ها',
          p: F.esc(r.pick([
            'ورق‌ها می‌گویند اوضاع رو به بهبود است؛ کمی صبر لازم داری.',
            'مجموع ورق‌ها از یک خبر خوش در روزهای نزدیک حکایت دارد.',
            'ورق‌ها هشدار می‌دهند در تصمیم پیش رو عجله نکنی.',
            'ورق‌ها می‌گویند حمایت کسی پشت توست؛ تنها نیستی.'
          ]))
        });
        var res = F.saveFortune({
          type: 'cards', icon: '🎴', title: 'فال ورق — ' + sp.n,
          subtitle: F.todayText(), intent: intent, sections: secs,
          meters: [{ label: 'بخت امروز', value: r.int(55, 96), cls: 'money' }]
        });
        UI.reveal('cardsOut', UI.result(res, { again: 'فال دوباره' }), 450);
      },
      reset: function () {
        cards.fan = []; cards.picked = []; cards.done = false;
        F.sfx('magic');
        App.render();
      },
      again: function () {
        cards.fan = []; cards.picked = []; cards.done = false;
        App.render();
      }
    })
  });

  /* ============================================================ فال شمع */
  App.def('candle', {
    title: 'فال شمع', tab: 'all',
    render: function () {
      return UI.head('🕯️', 'فال شمع', 'نیت کن و شمع را روشن کن') +
        '<div class="card">' + UI.intent('نیتت را در دل نگه دار و بنویس...', App.params.intent || '') +
        '<div class="candle-stage" id="candle" data-act="light">' +
        '<div class="halo"></div>' +
        '<div class="candle-body"><div class="wick"></div><div class="flame"></div></div>' +
        '</div>' +
        '<div class="tiny muted center">برای روشن کردن شمع، روی آن بزن</div>' +
        '</div><div id="candleOut"></div>';
    },
    actions: UI.with({
      light: function (el) {
        if (el.classList.contains('lit')) return;
        el.classList.add('lit');
        F.sfx('magic'); F.haptic(30);
        var intent = UI.getIntent();
        var r = F.rng(intent + Date.now());
        var fl = r.pick(M.candle.flame);
        var secs = [
          { h: fl.e + ' ' + F.esc(fl.n), p: F.esc(fl.t) },
          { h: '❤️ عشق', p: F.esc(r.pick(M.candle.love)) },
          { h: '🌟 آینده', p: F.esc(r.pick(M.candle.future)) },
          { h: '💼 کار', p: F.esc(r.pick(M.candle.work)) },
          { h: '💰 پول', p: F.esc(r.pick(M.candle.money)) },
          { h: '👨‍👩‍👧 خانواده', p: F.esc(r.pick(M.candle.family)) },
          { h: '🕯️ نتیجه کلی', p: F.esc(r.pick(M.candle.result)) }
        ];
        var res = F.saveFortune({
          type: 'candle', icon: '🕯️', title: 'فال شمع',
          subtitle: F.todayText(), intent: intent, sections: secs,
          meters: [{ label: 'روشنایی نیت', value: r.int(62, 98), cls: '' }]
        });
        UI.reveal('candleOut', UI.result(res, { again: 'شمع دیگری روشن کن' }), 1200);
      },
      again: function () { App.render(); }
    })
  });

  /* ============================================================ کف‌بینی */
  var palm = { photo: null };
  App.def('palm', {
    title: 'کف‌بینی', tab: 'all',
    render: function () {
      return UI.head('🖐️', 'کف‌بینی', 'عکس کف دستت را اضافه کن') +
        '<div class="card">' +
        UI.picker('palmPhoto', 'عکس کف دست', 'دستت را زیر نور خوب بگیر و عکس بگیر') +
        '<div class="btn-row"><button class="btn gold" type="button" data-act="analyze">🔍 خواندن خطوط دست</button></div>' +
        '</div>' +
        UI.note('📌 نتیجه کف‌بینی در این برنامه بر پایه الگوهای سنتی و کاملاً برای <b>سرگرمی</b> است. تحلیل خودکار تصویر انجام نمی‌شود و هیچ عکسی از دستگاه تو خارج نمی‌شود.') +
        '<div id="palmOut"></div>';
    },
    mount: function () {
      UI.bindPicker('palmPhoto', function (d) { palm.photo = d; });
    },
    actions: UI.with({
      analyze: function () {
        var r = F.rng((palm.photo ? palm.photo.length : 0) + '|' + Date.now());
        var p = M.palm;
        var lines = [
          { i: '💫', n: 'خط زندگی', t: r.pick(p.life) },
          { i: '❤️', n: 'خط قلب', t: r.pick(p.heart) },
          { i: '🧠', n: 'خط سر', t: r.pick(p.head) },
          { i: '🌟', n: 'خط تقدیر', t: r.pick(p.fate) },
          { i: '🖐️', n: 'شکل کف دست', t: r.pick(p.shape) }
        ];
        var secs = lines.map(function (l) { return { h: l.i + ' ' + l.n, p: F.esc(l.t) }; });
        secs.push({ h: '🔮 نتیجه کلی', p: F.esc(r.pick(p.result)) });
        var res = F.saveFortune({
          type: 'palm', icon: '🖐️', title: 'کف‌بینی',
          subtitle: F.todayText(), sections: secs,
          meters: [
            { label: 'انرژی حیاتی', value: r.int(60, 97) },
            { label: 'هماهنگی عاطفی', value: r.int(55, 95), cls: 'love' }
          ]
        });
        var html = '';
        html += '<div class="palm-lines">';
        for (var i = 0; i < lines.length; i++) {
          html += '<div class="palm-line"><span class="pl-ico">' + lines[i].i + '</span>' +
            '<div><b>' + lines[i].n + '</b><p>' + F.esc(lines[i].t) + '</p></div></div>';
        }
        html += '</div>';
        UI.reveal('palmOut', html + UI.result(res, { again: 'تحلیل دوباره' }), 1400);
      },
      again: function () { App.render(); }
    })
  });
})();
