/* طالع‌بینی، طالع هندی، فال عشق و فال‌های زمانی */
(function () {
  'use strict';
  var F = window.F, App = window.App, UI = window.UI, S = F.S, M = window.MISC, Z = window.ZODIAC;

  function userSign() {
    if (S.user.birth) return Z.byJMonth(S.user.birth.jm);
    return null;
  }

  /** تولید متن فال برای یک بازه زمانی */
  function periodFortune(key, signName) {
    var p = M.pools;
    var r = F.rng(key + '|' + (S.user.name || 'guest') + '|' + (signName || ''));
    return {
      general: r.pick(p.general),
      love: r.pick(p.love),
      money: r.pick(p.money),
      work: r.pick(p.work),
      family: r.pick(p.family),
      future: r.pick(p.future),
      advice: r.pick(p.advice),
      color: r.pick(p.colors),
      num: r.int(1, 40),
      event: r.pick(p.events),
      luck: r.int(45, 98),
      loveP: r.int(45, 98),
      moneyP: r.int(40, 96),
      workP: r.int(45, 97),
      energy: r.int(50, 99)
    };
  }

  function fortuneSections(d) {
    return [
      { h: '☀️ وضعیت کلی', p: F.esc(d.general) },
      { h: '❤️ عشق و رابطه', p: F.esc(d.love) },
      { h: '💰 مالی', p: F.esc(d.money) },
      { h: '💼 کار و شغل', p: F.esc(d.work) },
      { h: '👨‍👩‍👧 خانواده', p: F.esc(d.family) },
      { h: '🌟 آینده نزدیک', p: F.esc(d.future) },
      { h: '💡 توصیه', p: F.esc(d.advice) },
      { h: '🍀 نشانه‌های شانس', p: 'رنگ شانس: <b>' + d.color + '</b> • عدد شانس: <b>' + F.fa(d.num) + '</b><br>اتفاق محتمل: ' + F.esc(d.event) }
    ];
  }

  function fortuneMeters(d) {
    return [
      { label: '❤️ عشق', value: d.loveP, cls: 'love' },
      { label: '💰 پول', value: d.moneyP, cls: 'money' },
      { label: '💼 کار', value: d.workP, cls: 'work' },
      { label: '🍀 شانس', value: d.luck, cls: '' }
    ];
  }

  /* ============================================================ طالع‌بینی */
  App.def('astro', {
    title: 'طالع‌بینی', tab: 'all', keepScroll: true,
    render: function (p) {
      var sign = p.sign ? Z.signs[Math.max(0, Math.min(11, parseInt(p.sign, 10) - 1))] : userSign();
      var tab = p.tab || 'daily';

      if (!sign) {
        return UI.head('🌙', 'طالع‌بینی', 'تاریخ تولدت را وارد کن') +
          '<div class="card gold"><div class="field">' + UI.birthPicker(S.user.birth) + '</div>' +
          '<button class="btn gold" type="button" data-act="setbirth">🌙 نمایش طالع من</button></div>' +
          UI.secTitle('🔮 یا یکی از برج‌ها را ببین') + signList();
      }

      var h = '<div class="zodiac-head"><span class="z-sym">' + sign.sym + '</span>' +
        '<div><b>برج ' + sign.n + ' ' + sign.e + '</b>' +
        '<span>' + sign.fa + ' • ' + sign.days + ' • عنصر ' + sign.el + '</span></div></div>';

      h += UI.chips([
        { k: 'daily', n: 'روزانه', e: '☀️' },
        { k: 'weekly', n: 'هفتگی', e: '📆' },
        { k: 'monthly', n: 'ماهانه', e: '🗓️' },
        { k: 'yearly', n: 'سالانه', e: '🎊' },
        { k: 'about', n: 'مشخصات', e: '📋' }
      ], tab, 'atab', true);

      if (tab === 'about') {
        h += '<div class="card"><div class="card-title"><span class="em">📋</span>ویژگی‌های کلی</div>' +
          '<p class="tiny" style="margin:0 0 8px;line-height:2">' + F.esc(sign.t) + '</p>' +
          '<div class="kv"><b>سیاره</b><span>' + sign.pl + '</span></div>' +
          '<div class="kv"><b>سنگ شانس</b><span>' + sign.st + '</span></div>' +
          '<div class="kv"><b>رنگ شانس</b><span>' + sign.col + '</span></div>' +
          '<div class="kv"><b>عدد شانس</b><span>' + sign.num + '</span></div>' +
          '<div class="kv"><b>سازگارترین</b><span>' + sign.best + (sign.best2 ? '، ' + sign.best2 : '') + '</span></div>' +
          '</div>';
        h += '<div class="card"><div class="card-title"><span class="em">✅</span>نقاط قوت</div><div class="tag-list">';
        sign.s.forEach(function (x) { h += '<span class="tag">' + F.esc(x) + '</span>'; });
        h += '</div></div>';
        h += '<div class="card"><div class="card-title"><span class="em">⚠️</span>نقاط ضعف</div><div class="tag-list">';
        sign.w.forEach(function (x) { h += '<span class="tag">' + F.esc(x) + '</span>'; });
        h += '</div></div>';
        h += '<div class="card">' +
          '<div class="sec"><h4>❤️ عشق</h4><p>' + F.esc(sign.lv) + '</p></div>' +
          '<div class="sec"><h4>🤝 روابط</h4><p>' + F.esc(sign.rl) + '</p></div>' +
          '<div class="sec"><h4>💼 شغل مناسب</h4><p>' + F.esc(sign.jb) + '</p></div>' +
          '<div class="sec"><h4>💰 وضعیت مالی</h4><p>' + F.esc(sign.mn) + '</p></div>' +
          '<div class="sec"><h4>🌿 سلامتی</h4><p>' + F.esc(sign.hl) + '</p></div>' +
          '</div>';
      } else {
        var key = tab === 'daily' ? F.dayKey() : tab === 'weekly' ? 'w' + F.weekKey() :
          tab === 'monthly' ? 'm' + F.monthKey() : 'y' + F.todayJ().jy;
        var label = tab === 'daily' ? 'طالع امروز' : tab === 'weekly' ? 'طالع این هفته' :
          tab === 'monthly' ? 'طالع این ماه' : 'طالع امسال';
        var d = periodFortune(key, sign.n);
        var res = {
          id: 'astro_' + sign.i + '_' + tab + '_' + key,
          type: 'astro', icon: sign.sym, title: label + ' برج ' + sign.n,
          subtitle: F.todayText(), sections: fortuneSections(d), meters: fortuneMeters(d)
        };
        h += UI.result(res);
        h += '<button class="btn purple" type="button" data-act="saveastro" data-val="' + tab + '">💾 ذخیره در تاریخچه</button>';
      }

      h += UI.secTitle('🔮 برج‌های دیگر') + signList();
      h += UI.disclaimer();
      return h;
    },
    mount: function () { UI.animate(); },
    actions: UI.with({
      atab: function (el, v) {
        App.go('astro', { sign: App.params.sign || (S.user.birth ? S.user.birth.jm : 1), tab: v });
      },
      setbirth: function () {
        var b = UI.readBirth();
        if (!b) { F.toast('تاریخ تولد را کامل انتخاب کن'); return; }
        S.user.birth = b;
        S.user.sign = b.jm;
        F.save(true);
        F.sfx('magic');
        App.go('astro', { tab: 'daily' });
      },
      saveastro: function (el, tab) {
        var sign = App.params.sign ? Z.signs[parseInt(App.params.sign, 10) - 1] : userSign();
        if (!sign) return;
        var key = tab === 'daily' ? F.dayKey() : tab === 'weekly' ? 'w' + F.weekKey() :
          tab === 'monthly' ? 'm' + F.monthKey() : 'y' + F.todayJ().jy;
        var d = periodFortune(key, sign.n);
        F.saveFortune({
          type: 'astro', icon: sign.sym, title: 'طالع برج ' + sign.n,
          subtitle: F.todayText(), sections: fortuneSections(d), meters: fortuneMeters(d)
        });
        F.sfx('coin');
        F.toast('در تاریخچه ذخیره شد ✅');
      }
    })
  });

  function signList() {
    var h = '<div class="grid g3 stagger">';
    for (var i = 0; i < Z.signs.length; i++) {
      var s = Z.signs[i];
      h += '<div class="tile" data-go="astro" data-arg=\'{"sign":' + s.i + ',"tab":"daily"}\'>' +
        '<span class="t-ico">' + s.sym + '</span><div class="t-name">' + s.n + '</div>' +
        '<div class="t-desc">' + s.fa + '</div></div>';
    }
    return h + '</div>';
  }

  /* ============================================================ طالع هندی */
  App.def('indian', {
    title: 'طالع‌بینی هندی', tab: 'all',
    render: function (p) {
      var idx = p.m ? parseInt(p.m, 10) - 1 : (S.user.birth ? S.user.birth.jm - 1 : -1);
      var h = UI.head('🪐', 'طالع‌بینی هندی', 'بر پایه ماه تولد در سنت ودایی');
      h += '<div class="card"><div class="card-title"><span class="em">🗓️</span>ماه تولدت را انتخاب کن</div>' +
        '<div class="grid g3 stagger">';
      for (var i = 0; i < 12; i++) {
        h += '<div class="tile' + (i === idx ? ' hot' : '') + '" data-go="indian" data-arg=\'{"m":' + (i + 1) + '}\'>' +
          '<span class="t-ico">' + Z.indian[i].e + '</span>' +
          '<div class="t-name">' + F.J_MONTHS[i] + '</div>' +
          '<div class="t-desc">' + Z.indian[i].n + '</div></div>';
      }
      h += '</div></div>';

      if (idx >= 0 && idx < 12) {
        var d = Z.indian[idx];
        var r = F.rng(F.daySeed('indian' + idx));
        h += UI.result({
          id: 'indian_' + idx + '_' + F.dayKey(),
          type: 'indian', icon: d.e, title: 'برج ' + d.n + ' (' + F.J_MONTHS[idx] + ')',
          subtitle: 'طالع‌بینی هندی',
          sections: [
            { h: '🪐 ویژگی‌های شخصیتی', p: F.esc(d.t) },
            { h: '❤️ عشق', p: F.esc(d.lv) },
            { h: '💼 شغل', p: F.esc(d.jb) },
            { h: '🤝 روابط', p: F.esc(d.rl) },
            { h: '✅ نقاط قوت', p: F.esc(d.s.join('، ')) },
            { h: '⚠️ نقاط ضعف', p: F.esc(d.w.join('، ')) }
          ],
          meters: [
            { label: 'هماهنگی امروز', value: r.int(55, 96) },
            { label: 'انرژی معنوی', value: r.int(50, 95), cls: 'work' }
          ]
        });
      }
      h += UI.disclaimer();
      return h;
    },
    mount: function () { UI.animate(); },
    actions: UI.with({})
  });

  /* ============================================================ فال عشق */
  App.def('love', {
    title: 'فال عشق', tab: 'all',
    render: function () {
      return UI.head('❤️', 'فال عشق', 'میزان هماهنگی دو نفر را ببین') +
        '<div class="card">' +
        '<div class="field"><label class="label">👤 نام تو</label>' +
        '<input class="input" id="n1" maxlength="24" placeholder="نام خودت" value="' + F.esc(S.user.name || '') + '"></div>' +
        '<div class="field"><label class="label">💗 نام او</label>' +
        '<input class="input" id="n2" maxlength="24" placeholder="نام شخص موردنظر"></div>' +
        '<div class="row2">' +
        '<div><label class="label">🌙 برج تو</label><select class="select" id="s1">' + signOpts(S.user.birth ? S.user.birth.jm : 0) + '</select></div>' +
        '<div><label class="label">🌙 برج او</label><select class="select" id="s2">' + signOpts(0) + '</select></div>' +
        '</div>' +
        '<button class="btn gold" type="button" data-act="calc">💘 محاسبه هماهنگی</button>' +
        '</div><div id="loveOut"></div>';
    },
    actions: UI.with({
      calc: function () {
        var a = (document.getElementById('n1') || {}).value || '';
        var b = (document.getElementById('n2') || {}).value || '';
        a = a.trim(); b = b.trim();
        if (!a || !b) { F.toast('هر دو نام را وارد کن'); return; }
        var s1 = parseInt((document.getElementById('s1') || {}).value || '0', 10);
        var s2 = parseInt((document.getElementById('s2') || {}).value || '0', 10);

        // نتیجه ثابت برای هر جفت نام
        var seed = F.norm(a) + '♥' + F.norm(b) + '|' + s1 + '|' + s2;
        var r = F.rng(seed);
        var base = r.int(48, 99);
        var elBonus = 0;
        if (s1 && s2) {
          var e1 = Z.signs[s1 - 1].el, e2 = Z.signs[s2 - 1].el;
          if (e1 === e2) elBonus = 6;
          else if ((e1 === 'آتش' && e2 === 'باد') || (e1 === 'باد' && e2 === 'آتش') ||
            (e1 === 'خاک' && e2 === 'آب') || (e1 === 'آب' && e2 === 'خاک')) elBonus = 4;
          else elBonus = -3;
        }
        var total = Math.max(35, Math.min(99, base + elBonus));
        var lvl = total >= 85 ? 'هماهنگی بسیار بالا 💖' : total >= 70 ? 'هماهنگی خوب 💕' :
          total >= 55 ? 'هماهنگی متوسط 💛' : 'نیازمند تلاش بیشتر 🤍';

        var L = M.love;
        var secs = [
          { h: '💞 نتیجه هماهنگی', p: '<b>' + lvl + '</b><br>هماهنگی کلی شما ' + F.fa(total) + '٪ محاسبه شد.' },
          { h: '✅ نقاط قوت رابطه', p: F.esc(r.pick(L.strengths)) + '<br>' + F.esc(r.pick(L.strengths)) },
          { h: '⚠️ نقاط ضعف رابطه', p: F.esc(r.pick(L.weaknesses)) },
          { h: '🌟 آینده رابطه', p: F.esc(r.pick(L.futures)) },
          { h: '💡 پیشنهاد برای بهتر شدن', p: F.esc(r.pick(L.tips)) + '<br>' + F.esc(r.pick(L.tips)) }
        ];
        if (s1 && s2) {
          secs.splice(1, 0, {
            h: '🌙 سازگاری برج‌ها',
            p: 'برج ' + Z.signs[s1 - 1].n + ' (' + Z.signs[s1 - 1].el + ') و برج ' + Z.signs[s2 - 1].n +
              ' (' + Z.signs[s2 - 1].el + ')' + (elBonus > 0 ? ' سازگاری عنصری خوبی دارند.' :
                elBonus === 0 ? ' سازگاری متوسطی دارند.' : ' نیاز به مدارای بیشتری دارند.')
          });
        }
        var res = F.saveFortune({
          type: 'love', icon: '❤️', title: 'فال عشق: ' + a + ' و ' + b,
          subtitle: lvl, sections: secs,
          meters: [
            { label: '💞 هماهنگی کلی', value: total, cls: 'love' },
            { label: '🔥 میزان علاقه', value: r.int(55, 99), cls: 'love' },
            { label: '🧠 سازگاری شخصیتی', value: r.int(45, 97), cls: 'work' },
            { label: '🌱 دوام رابطه', value: r.int(50, 98), cls: 'money' }
          ]
        });
        UI.reveal('loveOut', UI.ring(total, 'هماهنگی') + UI.result(res, { again: 'محاسبه دوباره' }), 1100);
      },
      again: function () { App.render(); }
    })
  });

  function signOpts(sel) {
    var h = '<option value="0">انتخاب نشده</option>';
    for (var i = 0; i < Z.signs.length; i++) {
      h += '<option value="' + Z.signs[i].i + '"' + (Z.signs[i].i === sel ? ' selected' : '') + '>' +
        Z.signs[i].sym + ' ' + Z.signs[i].n + '</option>';
    }
    return h;
  }

  /* ============================================================ فال‌های زمانی */
  function timeScreen(route, title, icon, keyFn, label) {
    App.def(route, {
      title: title, tab: 'all',
      render: function () {
        var sign = userSign();
        var key = keyFn();
        var d = periodFortune(key, sign ? sign.n : '');
        var res = {
          id: route + '_' + key,
          type: route, icon: icon, title: label,
          subtitle: F.todayText() + (sign ? ' • برج ' + sign.n : ''),
          sections: fortuneSections(d), meters: fortuneMeters(d)
        };
        return UI.head(icon, title, label) +
          UI.ring(d.luck, 'شانس کلی') +
          UI.result(res) +
          '<button class="btn purple" type="button" data-act="savet">💾 ذخیره در تاریخچه</button>' +
          UI.disclaimer();
      },
      mount: function () { UI.animate(); },
      actions: UI.with({
        savet: function () {
          var sign = userSign();
          var d = periodFortune(keyFn(), sign ? sign.n : '');
          F.saveFortune({
            type: route, icon: icon, title: label, subtitle: F.todayText(),
            sections: fortuneSections(d), meters: fortuneMeters(d)
          });
          F.sfx('coin');
          F.toast('در تاریخچه ذخیره شد ✅');
        }
      })
    });
  }

  timeScreen('daily', 'فال روزانه', '☀️', function () { return F.dayKey(); }, 'فال امروز تو');
  timeScreen('weekly', 'فال هفتگی', '📆', function () { return 'w' + F.weekKey(); }, 'فال این هفته');
  timeScreen('monthly', 'فال ماهانه', '🗓️', function () { return 'm' + F.monthKey(); }, 'فال این ماه');

  /* ============================================================ فال ۲۰ روزه */
  App.def('twenty', {
    title: 'فال ۲۰ روزه', tab: 'all', keepScroll: true,
    render: function () {
      var h = UI.head('📅', 'فال ۲۰ روزه', 'پیش‌بینی سرگرمی بیست روز آینده');
      var today = new Date();
      h += '<div class="card">';
      for (var i = 0; i < 20; i++) {
        var dd = F.addDays(today, i);
        var j = F.todayJ(dd);
        var d = periodFortune('t20|' + F.dayKey(dd), '');
        var col = d.luck >= 80 ? '#4ADE80' : d.luck >= 60 ? '#E9C46A' : d.luck >= 45 ? '#FBBF24' : '#FB7185';
        h += '<div class="day-row" data-act="day" data-val="' + i + '">' +
          '<div class="day-num">' + F.fa(i + 1) + '</div>' +
          '<div class="day-main"><b>' + F.J_DAYS[dd.getDay()] + ' ' + F.jText(j, false) + '</b>' +
          '<span>' + F.esc(d.general.slice(0, 42)) + '…</span></div>' +
          '<span class="badge gold">' + F.fa(d.luck) + '٪</span>' +
          '<span class="luck-dot" style="background:' + col + '"></span></div>';
      }
      h += '</div>' + UI.disclaimer();
      return h;
    },
    actions: UI.with({
      day: function (el, v) {
        var i = parseInt(v, 10);
        var dd = F.addDays(new Date(), i);
        var j = F.todayJ(dd);
        var d = periodFortune('t20|' + F.dayKey(dd), '');
        var res = {
          id: 't20_' + F.dayKey(dd),
          type: 'twenty', icon: '📅',
          title: 'روز ' + F.fa(i + 1) + ' — ' + F.J_DAYS[dd.getDay()] + ' ' + F.jText(j),
          subtitle: 'فال ۲۰ روزه',
          sections: [
            { h: '☀️ وضعیت کلی', p: F.esc(d.general) },
            { h: '❤️ عشق', p: F.esc(d.love) },
            { h: '💼 کار', p: F.esc(d.work) },
            { h: '💰 مالی', p: F.esc(d.money) },
            { h: '⚡ اتفاق مهم روز', p: F.esc(d.event) },
            { h: '💡 توصیه', p: F.esc(d.advice) }
          ],
          meters: [{ label: '🍀 امتیاز شانس', value: d.luck }]
        };
        UI.reg[res.id] = res;
        F.sheet(UI.result(res, { actions: true }) +
          '<button class="btn ghost" type="button" data-act="__closeSheet">بستن</button>');
        UI.animate();
      }
    })
  });

  /* ============================================================ شاخص شانس */
  App.def('luck', {
    title: 'شاخص شانس', tab: 'all',
    render: function () {
      var d = periodFortune(F.dayKey(), '');
      var h = UI.head('🍀', 'شاخص شانس امروز', F.todayText());
      h += '<div class="card gold">' + UI.ring(d.luck, 'شانس کلی امروز') +
        UI.meter('❤️ عشق', d.loveP, 'love') +
        UI.meter('💰 پول', d.moneyP, 'money') +
        UI.meter('💼 کار', d.workP, 'work') +
        UI.meter('🍀 شانس', d.luck, '') +
        UI.meter('⭐ انرژی روز', d.energy, '') +
        '</div>';
      h += '<div class="card"><div class="card-title"><span class="em">🎨</span>نشانه‌های شانس امروز</div>' +
        '<div class="kv"><b>رنگ شانس</b><span>' + d.color + '</span></div>' +
        '<div class="kv"><b>عدد شانس</b><span>' + F.fa(d.num) + '</span></div>' +
        '<div class="kv"><b>اتفاق محتمل</b><span>' + F.esc(d.event) + '</span></div>' +
        '<div class="kv"><b>توصیه روز</b><span>' + F.esc(d.advice) + '</span></div>' +
        '</div>';
      h += '<div class="btn-row"><button class="btn gold" type="button" data-act="shareluck">📤 اشتراک‌گذاری</button></div>';
      h += UI.disclaimer();
      return h;
    },
    mount: function () { UI.animate(); },
    actions: UI.with({
      shareluck: function () {
        var d = periodFortune(F.dayKey(), '');
        F.shareResult({
          id: 'luck_' + F.dayKey(), icon: '🍀', title: 'شاخص شانس امروز من',
          subtitle: F.todayText(),
          sections: [
            { h: '🍀 شانس کلی', p: F.fa(d.luck) + '٪' },
            { h: '❤️ عشق', p: F.fa(d.loveP) + '٪' },
            { h: '💰 پول', p: F.fa(d.moneyP) + '٪' },
            { h: '💼 کار', p: F.fa(d.workP) + '٪' },
            { h: '⭐ انرژی روز', p: F.fa(d.energy) + '٪' },
            { h: '🎨 رنگ شانس', p: d.color }
          ]
        });
      }
    })
  });

  window.PERIOD = { fortune: periodFortune, sections: fortuneSections, meters: fortuneMeters };
})();
