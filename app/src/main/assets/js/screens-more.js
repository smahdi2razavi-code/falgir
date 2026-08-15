/* حافظ، ابجد، تعبیر خواب، انبیا، استخاره، فال هوشمند، نیت و تصادفی */
(function () {
  'use strict';
  var F = window.F, App = window.App, UI = window.UI, S = F.S, M = window.MISC;
  var H = window.HAFEZ, D = window.DREAM;

  /* ============================================================ فال حافظ */
  App.def('hafez', {
    title: 'فال حافظ', tab: 'all',
    render: function () {
      return UI.head('📖', 'فال حافظ', 'نیت کن و دیوان را باز کن') +
        '<div class="card">' + UI.intent('نیت کن و آرزویت را بنویس...', App.params.intent || '') +
        '<button class="btn gold" type="button" data-act="open">📖 باز کردن دیوان حافظ</button>' +
        '<button class="btn ghost" type="button" data-go="favorites">❤️ فال‌های ذخیره‌شده</button>' +
        '</div>' +
        UI.note('📌 اشعار این بخش از دیوان حافظ شیرازی (میراث ادبی و عمومی) انتخاب شده‌اند. تفسیرها برای سرگرمی نوشته شده‌اند.') +
        '<div id="hafezOut"></div>';
    },
    actions: UI.with({
      open: function () {
        var intent = UI.getIntent();
        var r = F.rng(intent + '|' + Date.now());
        var g = r.pick(H.ghazals);
        var poem = '';
        for (var i = 0; i < g.b.length; i++) {
          poem += '<div class="beyt"><span>' + F.esc(g.b[i][0]) + '</span><span>' + F.esc(g.b[i][1]) + '</span></div>';
        }
        var res = F.saveFortune({
          type: 'hafez', icon: '📖', title: 'فال حافظ — ' + g.t,
          subtitle: 'غزل شماره ' + F.fa(g.n) + ' از مجموعه برنامه',
          intent: intent,
          quote: poem,
          sections: [
            { h: '📜 معنی ساده', p: F.esc(g.m) },
            { h: '🔮 تفسیر فال', p: F.esc(g.f) },
            { h: '❤️ عشق', p: F.esc(g.e) },
            { h: '💼 کار و آینده', p: F.esc(g.w) },
            { h: '🌟 نتیجه کلی', p: F.esc(g.r) }
          ],
          meters: [{ label: 'خوش‌یمنی فال', value: r.int(62, 98) }]
        });
        UI.reveal('hafezOut', UI.result(res, { again: 'فال دیگری بگیر' }), 1100);
      },
      again: function () { App.render(); }
    })
  });

  /* ============================================================ فال ابجد */
  function abjadOf(str) {
    var sum = 0, s = String(str || '');
    for (var i = 0; i < s.length; i++) {
      var v = M.abjad[s[i]];
      if (v) sum += v;
    }
    return sum;
  }

  App.def('abjad', {
    title: 'فال ابجد', tab: 'all',
    render: function () {
      return UI.head('🔤', 'فال ابجد', 'حساب ابجد نام تو و نام مادرت') +
        '<div class="card">' +
        '<div class="field"><label class="label">👤 نام تو</label>' +
        '<input class="input" id="aName" maxlength="24" placeholder="نام خودت" value="' + F.esc(S.user.name || '') + '"></div>' +
        '<div class="field"><label class="label">👩 نام مادر</label>' +
        '<input class="input" id="aMom" maxlength="24" placeholder="نام مادرت"></div>' +
        UI.intent('نیتت را بنویس...', App.params.intent || '') +
        '<button class="btn gold" type="button" data-act="calc">🔢 محاسبه ابجد</button>' +
        '</div><div id="abjadOut"></div>';
    },
    actions: UI.with({
      calc: function () {
        var n = ((document.getElementById('aName') || {}).value || '').trim();
        var m = ((document.getElementById('aMom') || {}).value || '').trim();
        if (!n || !m) { F.toast('نام خودت و نام مادرت را وارد کن'); return; }
        var intent = UI.getIntent();
        var v1 = abjadOf(n), v2 = abjadOf(m), sum = v1 + v2;
        if (sum === 0) { F.toast('نام‌ها را با حروف فارسی بنویس'); return; }
        var rem = sum % 12;
        var d = M.abjadResults[rem];
        var r = F.rng(F.norm(n) + F.norm(m) + intent);
        var res = F.saveFortune({
          type: 'abjad', icon: '🔤', title: 'فال ابجد — ' + d.n,
          subtitle: 'نتیجه: ' + d.h, intent: intent,
          sections: [
            { h: '🔢 حساب ابجد', p: 'عدد نام تو: <b>' + F.fa(v1) + '</b><br>عدد نام مادرت: <b>' + F.fa(v2) +
                '</b><br>جمع کل: <b>' + F.fa(sum) + '</b><br>باقی‌مانده بر ۱۲: <b>' + F.fa(rem) + '</b>' },
            { h: d.e + ' ' + F.esc(d.n), p: F.esc(d.t) },
            { h: '💡 توصیه', p: F.esc(d.a) }
          ],
          meters: [{ label: 'میزان مساعد بودن نیت', value: r.int(48, 97) }]
        });
        UI.reveal('abjadOut', UI.result(res, { again: 'محاسبه دوباره' }), 900);
      },
      again: function () { App.render(); }
    })
  });

  /* ============================================================ تعبیر خواب */
  function searchDreams(q) {
    var nq = F.norm(q);
    if (!nq) return [];
    var tokens = nq.split(/[\s،,.؛;:!؟?()"'‌\-]+/).filter(function (t) { return t.length > 1; });
    var out = [];
    for (var i = 0; i < D.items.length; i++) {
      var it = D.items[i];
      var nk = F.norm(it.k), na = F.norm(it.alt);
      var score = 0;
      if (nk.length >= 4 && nq.indexOf(nk) >= 0) score += 12;
      if (na && na.length >= 3 && nq.indexOf(na) >= 0) score += 10;
      for (var t = 0; t < tokens.length; t++) {
        var tok = tokens[t];
        if (tok === nk || tok === na) score += 14;
        else if (nk.length >= 3 && tok.length >= 3 &&
          (tok.indexOf(nk) === 0 || nk.indexOf(tok) === 0)) score += 7;
      }
      if (nk.indexOf(nq) === 0) score += 6;
      if (score > 0) out.push({ it: it, s: score });
    }
    out.sort(function (a, b) { return b.s - a.s; });
    return out.slice(0, 20).map(function (x) { return x.it; });
  }

  function dreamCard(it) {
    var cat = null;
    for (var i = 0; i < D.cats.length; i++) if (D.cats[i].k === it.c) cat = D.cats[i];
    var h = '<div class="dream-item"><h4>' + it.e + ' ' + F.esc(it.k) +
      '<span class="d-cat">' + (cat ? cat.e + ' ' + cat.n : '') + '</span></h4>' +
      '<p><b>معنی:</b> ' + F.esc(it.m) + '</p>' +
      '<p><b>تعبیر سنتی:</b> ' + F.esc(it.t) + '</p>' +
      '<p><b>نگاه روان‌شناختی (سرگرمی):</b> ' + F.esc(it.p) + '</p>';
    if (it.v && it.v.length) {
      h += '<p><b>حالت‌های دیگر:</b> ' + F.esc(it.v.join(' • ')) + '</p>';
    }
    h += '<div class="btn-row"><button class="btn sm" type="button" data-act="savedream" data-val="' +
      F.esc(it.k) + '">💾 ذخیره</button>' +
      '<button class="btn sm" type="button" data-act="sharedream" data-val="' + F.esc(it.k) + '">📤 اشتراک</button></div>';
    return h + '</div>';
  }

  App.def('dream', {
    title: 'تعبیر خواب', tab: 'all', keepScroll: true,
    render: function (p) {
      var q = p.q || '';
      var cat = p.cat || '';
      var h = UI.head('💤', 'تعبیر خواب', 'خوابت را بنویس یا از دسته‌ها انتخاب کن');
      h += '<div class="card">' +
        '<div class="field"><label class="label">🔍 خوابت را توصیف کن</label>' +
        '<textarea class="textarea" id="dq" placeholder="مثلاً: خواب دیدم در یک خانه قدیمی هستم و یک پرنده سفید دیدم">' +
        F.esc(q) + '</textarea></div>' +
        '<button class="btn gold" type="button" data-act="find">🔎 جستجوی تعبیر</button></div>';

      if (q) {
        var found = searchDreams(q);
        h += UI.secTitle('📖 تعبیرهای مرتبط (' + F.fa(found.length) + ')');
        if (!found.length) {
          h += UI.empty('🌙', 'برای این خواب تعبیری پیدا نشد.<br><span class="tiny">کلمه کلیدی ساده‌تری امتحان کن؛ مثلاً «مار» یا «آب»</span>');
        } else {
          for (var i = 0; i < found.length; i++) h += dreamCard(found[i]);
        }
      }

      h += UI.secTitle('🗂️ دسته‌بندی خواب‌ها');
      h += '<div class="chips scroll">';
      for (var c = 0; c < D.cats.length; c++) {
        h += '<div class="chip' + (D.cats[c].k === cat ? ' on' : '') + '" data-go="dream" data-arg=\'{"cat":"' +
          D.cats[c].k + '"}\'>' + D.cats[c].e + ' ' + D.cats[c].n + '</div>';
      }
      h += '</div>';

      if (cat) {
        var list = D.items.filter(function (x) { return x.c === cat; });
        h += '<div style="margin-top:10px">';
        for (var j = 0; j < list.length; j++) h += dreamCard(list[j]);
        h += '</div>';
      } else if (!q) {
        h += '<div style="margin-top:10px" class="card"><div class="card-title"><span class="em">⭐</span>پرجستجوترین خواب‌ها</div>';
        ['مار', 'آب زلال', 'مرده', 'خانه قدیمی', 'پرنده', 'طلا', 'مار', 'دندان'].filter(function (v, i, a) {
          return a.indexOf(v) === i;
        }).forEach(function (k) {
          h += '<div class="chip" style="display:inline-block;margin:3px" data-go="dream" data-arg=\'{"q":"' + k + '"}\'>' + k + '</div>';
        });
        h += '</div>';
      }
      h += UI.disclaimer();
      return h;
    },
    actions: UI.with({
      find: function () {
        var e = document.getElementById('dq');
        var v = e ? e.value.trim() : '';
        if (!v) { F.toast('خوابت را بنویس'); return; }
        F.sfx('tap');
        App.go('dream', { q: v });
      },
      savedream: function (el, k) {
        var it = null;
        for (var i = 0; i < D.items.length; i++) if (D.items[i].k === k) it = D.items[i];
        if (!it) return;
        F.saveFortune({
          type: 'dream', icon: '💤', title: 'تعبیر خواب: ' + it.k,
          subtitle: F.todayText(),
          sections: [
            { h: it.e + ' معنی', p: F.esc(it.m) },
            { h: '📜 تعبیر سنتی', p: F.esc(it.t) },
            { h: '🧠 نگاه روان‌شناختی', p: F.esc(it.p) }
          ]
        });
        F.sfx('coin');
        F.toast('در تاریخچه ذخیره شد ✅');
      },
      sharedream: function (el, k) {
        var it = null;
        for (var i = 0; i < D.items.length; i++) if (D.items[i].k === k) it = D.items[i];
        if (!it) return;
        F.shareResult({
          id: 'dream_' + k, icon: '💤', title: 'تعبیر خواب: ' + it.k,
          subtitle: F.todayText(),
          sections: [
            { h: 'معنی', p: it.m }, { h: 'تعبیر سنتی', p: it.t }, { h: 'نگاه روان‌شناختی', p: it.p }
          ]
        });
      }
    })
  });

  /* ============================================================ فال انبیا */
  App.def('prophets', {
    title: 'فال انبیا', tab: 'all',
    render: function () {
      return UI.head('🌟', 'فال انبیا', 'نیت کن و پیام بگیر') +
        '<div class="card">' + UI.intent('نیتت را بنویس...', App.params.intent || '') +
        '<button class="btn gold" type="button" data-act="draw">🌟 گرفتن فال</button></div>' +
        UI.note('📌 این بخش با احترام کامل و بر پایه پیام‌ها و درس‌های اخلاقی زندگی پیامبران نوشته شده است و جنبه سرگرمی و پندآموزی دارد.') +
        '<div id="propOut"></div>';
    },
    actions: UI.with({
      draw: function () {
        var intent = UI.getIntent();
        var r = F.rng(intent + Date.now());
        var p = r.pick(M.prophets);
        var res = F.saveFortune({
          type: 'prophets', icon: p.e, title: 'فال انبیا — ' + p.n,
          subtitle: p.m, intent: intent,
          sections: [
            { h: '📜 متن پیام', p: F.esc(p.t) },
            { h: '💡 مفهوم', p: F.esc(p.m) },
            { h: '🌟 پیام کلی', p: F.esc(p.p) },
            { h: '🔮 تفسیر فال تو', p: F.esc(p.f) }
          ],
          meters: [{ label: 'گشایش نیت', value: r.int(55, 97) }]
        });
        UI.reveal('propOut', UI.result(res, { again: 'فال دیگری بگیر' }), 1000);
      },
      again: function () { App.render(); }
    })
  });

  /* ============================================================ استخاره */
  App.def('estekhare', {
    title: 'استخاره', tab: 'all',
    render: function () {
      return UI.head('📜', 'استخاره متنی', 'نیت کن و نتیجه را ببین') +
        UI.note('🙏 این بخش با احترام طراحی شده و <b>جایگزین استخاره شرعی</b> نیست. نتیجه آن قطعی نیست و برای تصمیم‌های مهم حتماً با اهل علم و افراد باتجربه مشورت کنید.') +
        '<div class="card">' + UI.intent('کاری که می‌خواهی درباره‌اش استخاره کنی را بنویس...', App.params.intent || '') +
        '<button class="btn gold" type="button" data-act="draw">📜 گرفتن استخاره</button></div>' +
        '<div id="estOut"></div>';
    },
    actions: UI.with({
      draw: function () {
        var intent = UI.getIntent();
        if (!intent) { F.toast('لطفاً نیت خود را بنویس'); return; }
        var r = F.rng(intent + Date.now());
        var e = r.pick(M.estekhare);
        var res = F.saveFortune({
          type: 'estekhare', icon: e.e, title: 'استخاره — ' + e.n,
          subtitle: F.todayText(), intent: intent,
          sections: [
            { h: e.e + ' نتیجه کلی', p: '<b>' + F.esc(e.n) + '</b>' },
            { h: '📜 توضیح نتیجه', p: F.esc(e.t) },
            { h: '💡 توصیه', p: F.esc(e.a) },
            { h: '🙏 یادآوری', p: 'این نتیجه قطعی نیست؛ تصمیم نهایی با مشورت، تحقیق و توکل خودت است.' }
          ]
        });
        UI.reveal('estOut', UI.result(res, { again: 'استخاره دوباره' }), 1200);
      },
      again: function () { App.render(); }
    })
  });

  /* ============================================================ فالگیر هوشمند */
  App.def('smart', {
    title: 'فالگیر هوشمند', tab: 'all',
    render: function () {
      return UI.head('🧠', 'فالگیر هوشمند', 'سؤالت را بپرس تا نشانه‌ها پاسخ دهند') +
        '<div class="card">' +
        '<div class="field"><label class="label">❓ سؤالت را بنویس</label>' +
        '<textarea class="textarea" id="sq" maxlength="220" placeholder="مثلاً: آیا امسال شغل جدید پیدا می‌کنم؟"></textarea></div>' +
        '<div class="tiny muted" style="margin-bottom:8px">' + UI.cost(25) + ' برای هر پرسش (نسخه ویژه رایگان)</div>' +
        '<button class="btn gold" type="button" data-act="ask">🔮 پرسیدن</button></div>' +
        UI.note('🧠 این بخش کاملاً <b>آفلاین</b> کار می‌کند و هیچ اطلاعاتی به سرور فرستاده نمی‌شود. پاسخ‌ها تفسیری و سرگرمی هستند و توصیه پزشکی، حقوقی یا مالی محسوب نمی‌شوند.') +
        '<div id="smartOut"></div>';
    },
    actions: UI.with({
      ask: function () {
        var e = document.getElementById('sq');
        var q = e ? e.value.trim() : '';
        if (q.length < 4) { F.toast('سؤالت را کامل‌تر بنویس'); return; }
        if (!S.premium && !F.spendCoins(25)) return;

        var nq = F.norm(q);
        var topic = M.smart.topics[M.smart.topics.length - 1];
        var best = 0;
        for (var i = 0; i < M.smart.topics.length; i++) {
          var t = M.smart.topics[i], sc = 0;
          for (var k = 0; k < t.kw.length; k++) if (nq.indexOf(F.norm(t.kw[k])) >= 0) sc++;
          if (sc > best) { best = sc; topic = t; }
        }
        var r = F.rng(nq + '|' + F.dayKey());
        var res = F.saveFortune({
          type: 'smart', icon: '🧠', title: 'فالگیر هوشمند',
          subtitle: 'موضوع: ' + topic.n, intent: q.slice(0, 60),
          sections: [
            { h: '🔮 مقدمه', p: F.esc(r.pick(M.smart.intro)) },
            { h: topic.e + ' پاسخ نشانه‌ها', p: F.esc(r.pick(M.smart.ans[topic.k])) },
            { h: '💡 توصیه عملی', p: F.esc(r.pick(M.smart.tips)) },
            { h: '⚠️ یادآوری', p: 'این پاسخ صرفاً یک تفسیر سرگرم‌کننده است و پیش‌بینی قطعی آینده نیست.' }
          ],
          meters: [
            { label: 'میزان مساعد بودن شرایط', value: r.int(45, 95) },
            { label: 'زمان‌بندی مناسب', value: r.int(40, 92), cls: 'work' }
          ]
        });
        UI.reveal('smartOut', UI.result(res, { again: 'سؤال دیگری بپرس' }), 1500);
      },
      again: function () { App.render(); }
    })
  });

  /* ============================================================ فال نیت */
  App.def('intent', {
    title: 'فال مخصوص نیت', tab: 'all',
    render: function () {
      var opts = [
        { r: 'hafez', n: 'حافظ', e: '📖' }, { r: 'tarot', n: 'تاروت', e: '🃏' },
        { r: 'coffee', n: 'قهوه', e: '☕' }, { r: 'cards', n: 'ورق', e: '🎴' },
        { r: 'abjad', n: 'ابجد', e: '🔤' }, { r: 'candle', n: 'شمع', e: '🕯️' },
        { r: 'prophets', n: 'انبیا', e: '🌟' }, { r: 'random', n: 'تصادفی', e: '🎰' }
      ];
      var h = UI.head('🔮', 'فال مخصوص نیت', F.rng().pick(M.intentIntro));
      h += '<div class="card">' + UI.intent('نیتت را با تمام وجود بنویس...', '') + '</div>';
      h += UI.secTitle('🎯 نوع فال را انتخاب کن');
      h += '<div class="grid g3 stagger">';
      for (var i = 0; i < opts.length; i++) {
        h += '<div class="tile" data-act="pickfal" data-val="' + opts[i].r + '">' +
          '<span class="t-ico">' + opts[i].e + '</span><div class="t-name">' + opts[i].n + '</div></div>';
      }
      h += '</div>';
      return h;
    },
    actions: UI.with({
      pickfal: function (el, r) {
        var intent = UI.getIntent();
        if (!intent) { F.toast('اول نیتت را بنویس'); return; }
        F.sfx('magic'); F.haptic(20);
        App.go(r, { intent: intent });
      }
    })
  });

  /* ============================================================ فال تصادفی */
  App.def('random', {
    title: 'فال تصادفی', tab: 'all',
    render: function () {
      var d = window.PERIOD.fortune(F.dayKey(), '');
      return UI.head('🎰', 'فال تصادفی', 'بگذار بخت انتخاب کند') +
        '<div class="big-btn pulse" data-act="roll" id="rollBtn">' +
        '<span class="bb-ico">🔮</span>' +
        '<div class="bb-t">امروز چه چیزی در انتظار من است؟</div>' +
        '<div class="bb-s">برای انتخاب تصادفی یک فال بزن</div></div>' +
        '<div class="card" style="margin-top:14px">' +
        '<div class="card-title"><span class="em">☀️</span>پیام امروز</div>' +
        '<p class="tiny" style="margin:0;line-height:2">' + F.esc(d.general) + '</p></div>' +
        '<div id="rollOut"></div>';
    },
    actions: UI.with({
      roll: function (el) {
        var pool = M.catalog.filter(function (c) {
          return ['random', 'intent', 'smart', 'luck'].indexOf(c.r) < 0;
        });
        var pick = F.rng().pick(pool);
        F.sfx('magic'); F.haptic(30);
        var t = el.querySelector('.bb-t');
        var ico = el.querySelector('.bb-ico');
        var frames = ['🔮', '🃏', '☕', '📖', '🕯️', '🌙', '🎴', '⭐'], i = 0;
        var iv = setInterval(function () {
          if (ico) ico.textContent = frames[i % frames.length];
          i++;
        }, 90);
        if (t) t.textContent = 'در حال انتخاب...';
        setTimeout(function () {
          clearInterval(iv);
          if (ico) ico.textContent = pick.e;
          if (t) t.textContent = 'فال انتخاب‌شده: ' + pick.n;
          F.toast('🎯 ' + pick.n + ' برای تو انتخاب شد');
          setTimeout(function () { App.go(pick.r); }, 700);
        }, 1400);
      }
    })
  });
})();
