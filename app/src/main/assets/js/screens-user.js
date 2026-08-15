/* تاریخچه، علاقه‌مندی‌ها، سکه، مأموریت، جایزه، پروفایل، تنظیمات و درباره */
(function () {
  'use strict';
  var F = window.F, App = window.App, UI = window.UI, S = F.S, M = window.MISC;

  function itemRow(it, showFav) {
    var fav = F.isFav(it.id);
    return '<div class="list-item">' +
      '<div class="li-ico" data-go="view" data-arg=\'{"id":"' + it.id + '"}\'>' + (it.icon || '🔮') + '</div>' +
      '<div class="li-main" data-go="view" data-arg=\'{"id":"' + it.id + '"}\'>' +
      '<b>' + F.esc(it.title) + '</b><span>' + F.esc(it.dateText || '') + '</span></div>' +
      '<div class="li-act">' +
      '<button class="mini-btn' + (fav ? ' on' : '') + '" type="button" data-act="fav" data-val="' + it.id + '">' +
      (fav ? '❤️' : '🤍') + '</button>' +
      '<button class="mini-btn" type="button" data-act="del" data-val="' + it.id + '">🗑️</button>' +
      '</div></div>';
  }

  /* ============================================================ تاریخچه */
  App.def('history', {
    title: 'تاریخچه فال‌ها', tab: 'history', keepScroll: true,
    render: function (p) {
      var filter = p.t || '';
      var list = S.history;
      if (filter) list = list.filter(function (x) { return x.type === filter; });

      var types = [{ k: '', n: 'همه', e: '📜' }];
      var seen = {};
      S.history.forEach(function (x) {
        if (seen[x.type]) return;
        seen[x.type] = 1;
        var c = null;
        for (var i = 0; i < M.catalog.length; i++) if (M.catalog[i].r === x.type) c = M.catalog[i];
        types.push({ k: x.type, n: c ? c.n : x.type, e: x.icon || '🔮' });
      });

      var h = UI.head('📜', 'تاریخچه فال‌ها', F.fa(S.history.length) + ' فال ذخیره شده');
      if (!S.history.length) {
        return h + UI.empty('📭', 'هنوز فالی نگرفته‌ای.<br><span class="tiny">اولین فالت را همین حالا بگیر</span>', 'مشاهده فال‌ها', 'all');
      }
      h += '<div class="chips scroll">';
      for (var t = 0; t < types.length; t++) {
        h += '<div class="chip' + (types[t].k === filter ? ' on' : '') + '" data-go="history" data-arg=\'{"t":"' +
          types[t].k + '"}\'>' + types[t].e + ' ' + F.esc(types[t].n) + '</div>';
      }
      h += '</div><div style="margin-top:12px">';
      for (var i = 0; i < list.length; i++) h += itemRow(list[i]);
      h += '</div>';
      h += '<button class="btn danger" type="button" data-act="clearall">🗑️ پاک کردن کل تاریخچه</button>';
      return h;
    },
    actions: UI.with({
      fav: function (el, id) {
        var on = F.favToggle(id);
        el.innerHTML = on ? '❤️' : '🤍';
        el.classList.toggle('on', on);
      },
      del: function (el, id) {
        for (var i = 0; i < S.history.length; i++) {
          if (S.history[i].id === id) { S.history.splice(i, 1); break; }
        }
        var f = S.favorites.indexOf(id);
        if (f >= 0) S.favorites.splice(f, 1);
        F.save();
        F.toast('حذف شد');
        App.render();
      },
      clearall: function () {
        F.confirm('پاک کردن تاریخچه', 'همه فال‌های ذخیره‌شده حذف می‌شوند. مطمئنی؟', 'پاک کن', function () {
          S.history = [];
          S.favorites = [];
          F.save(true);
          F.toast('تاریخچه پاک شد');
          App.render();
        });
      }
    })
  });

  /* ============================================================ علاقه‌مندی‌ها */
  App.def('favorites', {
    title: 'علاقه‌مندی‌ها', tab: 'history',
    render: function () {
      var list = S.history.filter(function (x) { return F.isFav(x.id); });
      var h = UI.head('❤️', 'علاقه‌مندی‌ها', F.fa(list.length) + ' فال محبوب');
      if (!list.length) {
        return h + UI.empty('🤍', 'هنوز فالی را به علاقه‌مندی‌ها اضافه نکرده‌ای.<br><span class="tiny">در هر نتیجه فال روی ❤️ بزن</span>', 'مشاهده تاریخچه', 'history');
      }
      for (var i = 0; i < list.length; i++) h += itemRow(list[i]);
      return h;
    },
    actions: UI.with({
      fav: function (el, id) {
        F.favToggle(id);
        App.render();
      },
      del: function (el, id) {
        for (var i = 0; i < S.history.length; i++) {
          if (S.history[i].id === id) { S.history.splice(i, 1); break; }
        }
        var f = S.favorites.indexOf(id);
        if (f >= 0) S.favorites.splice(f, 1);
        F.save();
        App.render();
      }
    })
  });

  /* ============================================================ سکه‌ها */
  var FREE_GAP = 4 * 3600 * 1000;

  App.def('coins', {
    title: 'سکه‌ها', tab: 'coins',
    render: function () {
      var last = S.cache.freeCoin || 0;
      var left = FREE_GAP - (Date.now() - last);
      var h = '<div class="hero center"><div style="position:relative;z-index:1">' +
        '<div style="font-size:44px">🪙</div>' +
        '<div style="font-size:32px;font-weight:800;color:var(--gold)">' + F.faNum(S.coins) + '</div>' +
        '<div class="tiny muted">سکه‌های تو</div></div></div>';

      h += UI.secTitle('🎁 راه‌های دریافت سکه');
      h += '<div class="card">' +
        '<div class="list-item" data-go="rewards"><div class="li-ico">📅</div>' +
        '<div class="li-main"><b>جایزه ورود روزانه</b><span>' +
        (F.canClaimDaily() ? 'آماده دریافت است!' : 'امروز دریافت کردی؛ فردا برگرد') + '</span></div>' +
        '<span class="badge gold">تا ۷۰۰</span></div>' +

        '<div class="list-item" data-act="freecoin"><div class="li-ico">⏰</div>' +
        '<div class="li-main"><b>سکه رایگان هر ۴ ساعت</b><span>' +
        (left <= 0 ? 'آماده دریافت است!' : 'زمان باقی‌مانده: ' + F.fa(Math.ceil(left / 60000)) + ' دقیقه') + '</span></div>' +
        '<span class="badge gold">۵۰</span></div>' +

        '<div class="list-item" data-go="missions"><div class="li-ico">🏆</div>' +
        '<div class="li-main"><b>انجام مأموریت‌ها</b><span>مأموریت‌های روزانه و هفتگی</span></div>' +
        '<span class="badge gold">تا ۲۰۰</span></div>' +

        '<div class="list-item" data-act="invite"><div class="li-ico">👥</div>' +
        '<div class="li-main"><b>دعوت از دوستان</b><span>برنامه را با دوستانت به اشتراک بگذار</span></div>' +
        '<span class="badge gold">۱۰۰</span></div>' +

        '<div class="list-item" data-go="all"><div class="li-ico">🔮</div>' +
        '<div class="li-main"><b>گرفتن فال</b><span>با هر فال به مأموریت‌هایت نزدیک‌تر می‌شوی</span></div>' +
        '<span class="badge">+</span></div>' +
        '</div>';

      h += UI.secTitle('💎 نسخه ویژه');
      h += '<div class="card gold">' +
        (S.premium
          ? '<div class="center"><div style="font-size:34px">💎</div><b>نسخه ویژه فعال است</b>' +
            '<p class="tiny muted">همه فال‌های ویژه و فالگیر هوشمند برای تو رایگان است.</p></div>'
          : '<div class="card-title"><span class="em">💎</span>مزایای نسخه ویژه</div>' +
            '<div class="kv"><b>فال‌های ویژه</b><span>باز شدن همه فال‌های قفل‌دار</span></div>' +
            '<div class="kv"><b>فالگیر هوشمند</b><span>پرسش نامحدود و رایگان</span></div>' +
            '<div class="kv"><b>تحلیل بیشتر</b><span>بخش‌های تکمیلی در نتایج</span></div>' +
            '<div class="kv"><b>بدون تبلیغ</b><span>تجربه تمیز و بدون مزاحمت</span></div>' +
            '<button class="btn gold" type="button" data-act="buypro">💎 فعال‌سازی با ۵٬۰۰۰ سکه</button>') +
        '</div>';

      h += UI.note('💡 این برنامه کاملاً آفلاین است؛ سکه‌ها فقط داخل خود برنامه معنا دارند و هیچ پرداخت درون‌برنامه‌ای انجام نمی‌شود.');
      return h;
    },
    actions: UI.with({
      freecoin: function () {
        var last = S.cache.freeCoin || 0;
        if (Date.now() - last < FREE_GAP) {
          F.toast('هنوز زمانش نرسیده؛ کمی بعد برگرد');
          return;
        }
        S.cache.freeCoin = Date.now();
        F.addCoins(50);
        F.save();
        App.render();
      },
      invite: function () {
        var last = S.cache.invite || 0;
        F.shareResult({
          id: 'invite', icon: '🔮', title: 'برنامه فالگیر',
          subtitle: 'فال، طالع‌بینی و تعبیر خواب در یک برنامه',
          sections: [{ h: '✨ فالگیر', p: 'فال قهوه، تاروت، حافظ، طالع‌بینی، تعبیر خواب و ده‌ها فال دیگر — کاملاً آفلاین.' }]
        });
        if (Date.now() - last > 86400000) {
          S.cache.invite = Date.now();
          F.addCoins(100);
          F.save();
        }
      },
      buypro: function () {
        if (S.premium) return;
        F.confirm('فعال‌سازی نسخه ویژه', '۵٬۰۰۰ سکه از حساب تو کم می‌شود و همه امکانات ویژه باز می‌شود.', 'فعال کن', function () {
          if (!F.spendCoins(5000)) return;
          S.premium = true;
          F.save(true);
          F.sfx('reveal');
          F.toast('💎 نسخه ویژه فعال شد');
          App.render();
        });
      }
    })
  });

  /* ============================================================ جایزه روزانه */
  App.def('rewards', {
    title: 'جایزه روزانه', tab: 'coins',
    render: function () {
      var day = S.streak.day || 0;
      var can = F.canClaimDaily();
      var h = UI.head('🎁', 'جایزه ورود روزانه', 'هر روز که بیایی جایزه بیشتری می‌گیری');
      h += '<div class="card gold"><div class="card-title"><span class="em">🔥</span>زنجیره ورود تو' +
        '<small>' + F.fa(day) + ' روز پیاپی</small></div><div class="streak">';
      for (var i = 1; i <= 6; i++) {
        var done = i <= day;
        var today = can && i === Math.min(day + 1, 7);
        h += '<div class="streak-day' + (done ? ' done' : '') + (today ? ' today' : '') + '">' +
          '<div class="sd-day">روز ' + F.fa(i) + '</div>' +
          '<div class="sd-ico">' + (done ? '✅' : '🪙') + '</div>' +
          '<div class="sd-coin">' + F.fa(F.dailyRewards[i - 1]) + '</div></div>';
      }
      var d7 = day >= 7, t7 = can && Math.min(day + 1, 7) === 7;
      h += '<div class="streak-day gift' + (d7 ? ' done' : '') + (t7 ? ' today' : '') + '">' +
        '<div class="sd-day">روز ۷ — جایزه ویژه</div>' +
        '<div class="sd-ico">🎁</div>' +
        '<div class="sd-coin">' + F.fa(F.dailyRewards[6]) + ' سکه + قفل‌شکن فال ویژه</div></div>';
      h += '</div>';
      h += can
        ? '<button class="btn gold pulse" type="button" data-act="claim">🎁 دریافت جایزه امروز</button>'
        : '<button class="btn" type="button" disabled>✅ جایزه امروز را گرفتی</button>';
      h += '</div>';
      h += '<div id="rewOut"></div>';
      h += UI.note('اگر یک روز نیایی، زنجیره از روز اول شروع می‌شود. هر روز وارد شو تا به جایزه ویژه روز هفتم برسی!');
      return h;
    },
    actions: UI.with({
      claim: function () {
        var r = F.claimDaily();
        if (!r) { F.toast('امروز جایزه‌ات را گرفته‌ای'); return; }
        F.sfx('coin'); F.haptic(30);
        var box = document.getElementById('rewOut');
        if (box) {
          box.innerHTML = '<div class="result pop-in center">' +
            '<div style="font-size:46px">' + (r.special ? '🎁' : '🪙') + '</div>' +
            '<h3 style="margin:6px 0">' + F.faNum(r.amount) + ' سکه گرفتی!</h3>' +
            '<p class="tiny muted">روز ' + F.fa(r.day) + ' زنجیره ورود' +
            (r.special ? '<br>🎉 جایزه ویژه روز هفتم' : '') + '</p></div>';
        }
        setTimeout(function () { App.render(); }, 1600);
      }
    })
  });

  /* ============================================================ مأموریت‌ها */
  function missionCard(m, scope) {
    F.rollMissions();
    var store = scope === 'daily' ? S.missions.daily : S.missions.weekly;
    var got = Math.min(m.goal, store[m.type] || 0);
    var claimed = !!(S.missions.claimed[scope] && S.missions.claimed[scope][m.id]);
    var done = got >= m.goal;
    var pct = Math.round(got * 100 / m.goal);
    return '<div class="mission' + (done ? ' done' : '') + '">' +
      '<div class="mission-top"><span class="m-ico">' + m.e + '</span><b>' + F.esc(m.n) + '</b>' +
      '<span class="m-rew">🪙 ' + F.fa(m.rew) + '</span></div>' +
      '<div class="bar"><i data-w="' + pct + '"></i></div>' +
      '<div class="meter-top" style="margin-top:6px"><span class="tiny muted">' +
      F.fa(got) + ' از ' + F.fa(m.goal) + '</span>' +
      (claimed ? '<span class="badge ok">دریافت شد</span>'
        : done ? '<button class="btn sm gold" type="button" data-act="claimM" data-val="' + scope + '|' + m.id + '|' + m.rew + '">دریافت</button>'
          : '<span class="badge">' + F.fa(pct) + '٪</span>') +
      '</div></div>';
  }

  App.def('missions', {
    title: 'مأموریت‌ها', tab: 'coins',
    render: function () {
      F.rollMissions();
      var h = UI.head('🏆', 'مأموریت‌ها', 'مأموریت‌ها را کامل کن و سکه بگیر');
      h += UI.secTitle('☀️ مأموریت‌های روزانه');
      for (var i = 0; i < M.missions.daily.length; i++) h += missionCard(M.missions.daily[i], 'daily');
      h += UI.secTitle('📆 مأموریت‌های هفتگی');
      for (var j = 0; j < M.missions.weekly.length; j++) h += missionCard(M.missions.weekly[j], 'weekly');
      h += UI.note('مأموریت‌های روزانه هر روز و مأموریت‌های هفتگی هر شنبه از نو شروع می‌شوند.');
      return h;
    },
    mount: function () { UI.animate(); },
    actions: UI.with({
      claimM: function (el, v) {
        var parts = String(v).split('|');
        var scope = parts[0], id = parts[1], rew = parseInt(parts[2], 10);
        F.rollMissions();
        if (S.missions.claimed[scope][id]) return;
        S.missions.claimed[scope][id] = true;
        F.addCoins(rew);
        F.save();
        App.render();
      }
    })
  });

  /* ============================================================ پروفایل */
  var AVATARS = ['🧿', '🔮', '🌙', '⭐', '🦋', '🐈', '🦁', '🌸', '🕊️', '🪐', '🧙', '👑'];

  App.def('profile', {
    title: 'پروفایل', tab: 'profile',
    render: function () {
      var sign = S.user.birth ? window.ZODIAC.byJMonth(S.user.birth.jm) : null;
      var favType = null, max = 0;
      for (var k in S.stats.byType) if (S.stats.byType[k] > max) { max = S.stats.byType[k]; favType = k; }
      var favName = '—';
      if (favType) {
        for (var i = 0; i < M.catalog.length; i++) if (M.catalog[i].r === favType) favName = M.catalog[i].e + ' ' + M.catalog[i].n;
      }

      var h = '<div class="hero center"><div style="position:relative;z-index:1">' +
        '<div class="avatar" style="margin:0 auto 8px;width:74px;height:74px;font-size:38px">' + (S.user.avatar || '🧿') + '</div>' +
        '<div style="font-size:20px;font-weight:800">' + F.esc(S.user.name || 'مهمان') + '</div>' +
        '<div class="tiny muted">' + (sign ? 'برج ' + sign.n + ' ' + sign.sym + ' • ' + F.jText(S.user.birth) : 'تاریخ تولد ثبت نشده') + '</div>' +
        (S.premium ? '<div class="badge gold" style="margin-top:6px">💎 کاربر ویژه</div>' : '') +
        '</div></div>';

      h += '<div class="stats">' +
        '<div class="stat"><b>' + F.faNum(S.stats.total || 0) + '</b><span>فال گرفته</span></div>' +
        '<div class="stat"><b>' + F.faNum(S.coins) + '</b><span>سکه</span></div>' +
        '<div class="stat"><b>' + F.fa(S.stats.days || 0) + '</b><span>روز ورود</span></div>' +
        '</div>';

      h += '<div class="card" style="margin-top:12px">' +
        '<div class="card-title"><span class="em">👤</span>ویرایش پروفایل</div>' +
        '<div class="field"><label class="label">نام</label>' +
        '<input class="input" id="pName" maxlength="20" value="' + F.esc(S.user.name || '') + '"></div>' +
        '<div class="field"><label class="label">عکس پروفایل</label><div class="chips">';
      for (var a = 0; a < AVATARS.length; a++) {
        h += '<div class="chip' + (S.user.avatar === AVATARS[a] ? ' on' : '') + '" data-act="setav" data-val="' +
          AVATARS[a] + '" style="font-size:19px">' + AVATARS[a] + '</div>';
      }
      h += '</div></div>' +
        '<div class="field">' + UI.birthPicker(S.user.birth) + '</div>' +
        '<button class="btn gold" type="button" data-act="savep">💾 ذخیره تغییرات</button>' +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">📊</span>خلاصه فعالیت</div>' +
        '<div class="kv"><b>فال محبوب</b><span>' + favName + '</span></div>' +
        '<div class="kv"><b>زنجیره ورود</b><span>' + F.fa(S.streak.day || 0) + ' روز پیاپی</span></div>' +
        '<div class="kv"><b>علاقه‌مندی‌ها</b><span>' + F.fa(S.favorites.length) + ' فال</span></div>' +
        '<div class="kv"><b>نوع حساب</b><span>' + (S.user.guest ? 'مهمان' : 'حساب محلی') + '</span></div>' +
        '</div>';

      h += '<div class="card">' +
        '<div class="list-item" data-go="history"><div class="li-ico">📜</div><div class="li-main"><b>تاریخچه فال‌ها</b><span>' + F.fa(S.history.length) + ' مورد</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="favorites"><div class="li-ico">❤️</div><div class="li-main"><b>علاقه‌مندی‌ها</b><span>' + F.fa(S.favorites.length) + ' مورد</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="missions"><div class="li-ico">🏆</div><div class="li-main"><b>مأموریت‌ها</b><span>سکه بیشتری بگیر</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="settings"><div class="li-ico">⚙️</div><div class="li-main"><b>تنظیمات</b><span>تم، صدا، اعلان‌ها</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="about"><div class="li-ico">ℹ️</div><div class="li-main"><b>درباره برنامه</b><span>تیم سازنده SMRx</span></div><span class="chev muted">›</span></div>' +
        '</div>';
      return h;
    },
    actions: UI.with({
      setav: function (el, v) {
        S.user.avatar = v;
        F.save();
        F.sfx('tap');
        App.render();
      },
      savep: function () {
        var n = document.getElementById('pName');
        var name = n ? n.value.trim().slice(0, 20) : '';
        if (!name) { F.toast('نام نمی‌تواند خالی باشد'); return; }
        var b = UI.readBirth();
        S.user.name = name;
        S.user.birth = b;
        S.user.sign = b ? b.jm : null;
        S.user.guest = false;
        F.save(true);
        F.sfx('coin');
        F.toast('پروفایل ذخیره شد ✅');
        App.render();
      }
    })
  });

  /* ============================================================ تنظیمات */
  function sw(id, icon, label, on) {
    return '<div class="switch"><div class="switch-l"><i>' + icon + '</i>' + label + '</div>' +
      '<div class="toggle' + (on ? ' on' : '') + '" data-act="tg" data-val="' + id + '"></div></div>';
  }

  App.def('settings', {
    title: 'تنظیمات', tab: 'profile',
    render: function () {
      var st = S.settings;
      var h = UI.head('⚙️', 'تنظیمات', 'برنامه را به سلیقه خودت تنظیم کن');
      h += '<div class="card"><div class="card-title"><span class="em">🎨</span>ظاهر</div>' +
        '<div class="switch"><div class="switch-l"><i>🌗</i>حالت نمایش</div>' +
        '<div class="chips"><div class="chip' + (st.theme === 'dark' ? ' on' : '') + '" data-act="theme" data-val="dark">🌙 تاریک</div>' +
        '<div class="chip' + (st.theme === 'light' ? ' on' : '') + '" data-act="theme" data-val="light">☀️ روشن</div></div></div>' +
        sw('anim', '✨', 'انیمیشن و افکت‌ها', st.anim) +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">🔊</span>صدا</div>' +
        sw('sound', '🔔', 'افکت‌های صوتی', st.sound) +
        sw('music', '🎵', 'موسیقی پس‌زمینه', st.music) +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">🔔</span>اعلان‌ها</div>' +
        sw('notif', '📢', 'یادآور فال و جایزه روزانه', st.notif) +
        '<div class="tiny muted" style="padding-top:6px">با فعال کردن این گزینه، هر روز ساعت ۱۰ صبح یادآوری دریافت می‌کنی.</div>' +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">🌐</span>زبان</div>' +
        '<div class="kv"><b>زبان برنامه</b><span>فارسی (پیش‌فرض)</span></div>' +
        '<div class="tiny muted">نسخه فعلی فقط فارسی است؛ زبان‌های دیگر در به‌روزرسانی‌های بعدی اضافه می‌شوند.</div>' +
        '</div>';

      h += '<div class="card"><div class="card-title"><span class="em">🗄️</span>داده‌ها</div>' +
        '<div class="list-item" data-act="clearh"><div class="li-ico">🗑️</div>' +
        '<div class="li-main"><b>حذف تاریخچه</b><span>پاک کردن همه فال‌های ذخیره‌شده</span></div></div>' +
        '<div class="list-item" data-act="delacc"><div class="li-ico">⚠️</div>' +
        '<div class="li-main"><b>حذف حساب و بازنشانی</b><span>همه اطلاعات از این دستگاه پاک می‌شود</span></div></div>' +
        '</div>';

      h += '<div class="card">' +
        '<div class="list-item" data-go="privacy"><div class="li-ico">🔒</div><div class="li-main"><b>حریم خصوصی</b><span>اطلاعات تو کجا ذخیره می‌شود</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="terms"><div class="li-ico">📄</div><div class="li-main"><b>قوانین استفاده</b><span>شرایط استفاده از برنامه</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="about"><div class="li-ico">ℹ️</div><div class="li-main"><b>درباره برنامه</b><span>نسخه و تیم سازنده</span></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="support"><div class="li-ico">💬</div><div class="li-main"><b>ارتباط با پشتیبانی</b><span>ارسال نظر و گزارش مشکل</span></div><span class="chev muted">›</span></div>' +
        '</div>';
      return h;
    },
    actions: UI.with({
      theme: function (el, v) {
        S.settings.theme = v;
        F.save();
        F.applyTheme();
        App.render();
      },
      tg: function (el, id) {
        var st = S.settings;
        st[id] = !st[id];
        el.classList.toggle('on', st[id]);
        F.save();
        F.sfx('tap');
        if (id === 'music') {
          if (st.music) F.music(true); else F.music(false);
        }
        if (id === 'notif') {
          try {
            if (window.FalgirNative && window.FalgirNative.setNotificationsEnabled) {
              window.FalgirNative.setNotificationsEnabled(!!st.notif, st.notifHour || 10, st.notifMin || 0);
            } else if (st.notif) {
              F.toast('یادآور فقط در نسخه اندروید فعال می‌شود');
            }
          } catch (e) {}
        }
        if (id === 'anim') {
          document.body.style.setProperty('--anim', st.anim ? '1' : '0');
        }
      },
      clearh: function () {
        F.confirm('حذف تاریخچه', 'همه فال‌های ذخیره‌شده و علاقه‌مندی‌ها حذف می‌شوند.', 'حذف کن', function () {
          S.history = [];
          S.favorites = [];
          F.save(true);
          F.toast('تاریخچه حذف شد');
        });
      },
      delacc: function () {
        F.confirm('حذف حساب', 'نام، تاریخ تولد، سکه‌ها، تاریخچه و همه تنظیمات پاک می‌شود. این کار برگشت‌پذیر نیست.', 'حذف کن', function () {
          F.resetAll();
          F.applyTheme();
          F.toast('همه اطلاعات پاک شد');
          window.location.hash = '#/welcome';
          App.render();
        });
      }
    })
  });

  /* ============================================================ درباره برنامه */
  App.def('about', {
    title: 'درباره برنامه', tab: 'profile',
    render: function () {
      var ver = '1.0.0';
      try {
        if (window.FalgirNative && window.FalgirNative.appVersion) ver = window.FalgirNative.appVersion();
      } catch (e) {}

      return '<div class="card gold center">' +
        '<div class="about-logo">🔮</div>' +
        '<h2 style="margin:0;font-size:24px">فالگیر</h2>' +
        '<p class="tiny muted" style="margin:4px 0 10px">برنامه جامع فال، طالع‌بینی و تعبیر خواب</p>' +
        '<span class="badge gold">نسخه ' + F.fa(ver) + '</span>' +
        '<div class="divider"></div>' +
        '<div class="tiny muted">تیم سازنده</div>' +
        '<div class="team-badge">✨ SMRx</div>' +
        '<p class="tiny muted" style="margin-top:10px;line-height:2">طراحی، توسعه و تولید محتوا<br>توسط تیم <b style="color:var(--gold)">SMRx</b></p>' +
        '</div>' +

        '<div class="card"><div class="card-title"><span class="em">✨</span>درباره فالگیر</div>' +
        '<p class="tiny" style="margin:0;line-height:2">«فالگیر» یک برنامه کامل سرگرمی فارسی است که مجموعه‌ای گسترده از انواع فال، ' +
        'طالع‌بینی، تعبیر خواب و سرگرمی‌های مرتبط را در یک برنامه کنار هم جمع کرده است. ' +
        'همه بخش‌ها کاملاً <b>آفلاین</b> کار می‌کنند و برای استفاده از آن‌ها به اینترنت نیاز نداری.</p></div>' +

        '<div class="card"><div class="card-title"><span class="em">🔮</span>امکانات برنامه</div>' +
        '<div class="tag-list">' +
        M.catalog.map(function (c) { return '<span class="tag">' + c.e + ' ' + c.n + '</span>'; }).join('') +
        '</div></div>' +

        '<div class="card"><div class="card-title"><span class="em">📚</span>درباره محتوا</div>' +
        '<p class="tiny" style="margin:0;line-height:2">' +
        '• اشعار بخش حافظ از دیوان حافظ شیرازی (میراث ادبی عمومی) انتخاب شده‌اند.<br>' +
        '• محتوای بخش انبیا با احترام و بر پایه درس‌های اخلاقی نوشته شده است.<br>' +
        '• تعبیر خواب‌ها ترکیبی از تعابیر سنتی و نگاه روان‌شناختی عمومی است.<br>' +
        '• هیچ‌کدام از نتایج، پیش‌بینی قطعی آینده نیستند.</p></div>' +

        '<div class="card">' +
        '<div class="list-item" data-go="privacy"><div class="li-ico">🔒</div><div class="li-main"><b>حریم خصوصی</b></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="terms"><div class="li-ico">📄</div><div class="li-main"><b>قوانین استفاده</b></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-go="support"><div class="li-ico">💬</div><div class="li-main"><b>ارتباط با پشتیبانی</b></div><span class="chev muted">›</span></div>' +
        '<div class="list-item" data-act="shareapp"><div class="li-ico">📤</div><div class="li-main"><b>معرفی برنامه به دوستان</b></div><span class="chev muted">›</span></div>' +
        '</div>' +
        UI.disclaimer() +
        '<div class="center tiny muted" style="margin:16px 0 6px">ساخته شده با ❤️ توسط تیم <b style="color:var(--gold)">SMRx</b></div>';
    },
    actions: UI.with({
      shareapp: function () {
        F.shareResult({
          id: 'app', icon: '🔮', title: 'برنامه فالگیر',
          subtitle: 'ساخته تیم SMRx',
          sections: [{ h: '✨ فالگیر', p: 'فال قهوه، تاروت، حافظ، طالع‌بینی، تعبیر خواب و ده‌ها فال دیگر در یک برنامه آفلاین.' }]
        });
      }
    })
  });

  /* ============================================================ حریم خصوصی */
  App.def('privacy', {
    title: 'حریم خصوصی', tab: 'profile',
    render: function () {
      return UI.head('🔒', 'حریم خصوصی', 'اطلاعات تو فقط روی گوشی خودت است') +
        '<div class="card"><p class="tiny" style="margin:0;line-height:2.1">' +
        '<b>۱. ذخیره‌سازی محلی:</b> نام، تاریخ تولد، سکه‌ها، تاریخچه فال‌ها و تنظیمات تو فقط روی حافظه داخلی همین دستگاه ذخیره می‌شوند.<br><br>' +
        '<b>۲. بدون سرور:</b> این برنامه هیچ اطلاعاتی را به سرور یا اینترنت ارسال نمی‌کند و برای کار کردن به اینترنت نیاز ندارد.<br><br>' +
        '<b>۳. تصاویر:</b> عکس‌هایی که برای فال قهوه یا کف‌بینی انتخاب می‌کنی، فقط در همان صفحه نمایش داده می‌شوند و جایی ارسال نمی‌شوند.<br><br>' +
        '<b>۴. اشتراک‌گذاری:</b> وقتی روی دکمه اشتراک‌گذاری بزنی، تصویر نتیجه ساخته می‌شود و خودت انتخاب می‌کنی با چه برنامه‌ای به اشتراک بگذاری.<br><br>' +
        '<b>۵. حذف اطلاعات:</b> هر زمان بخواهی می‌توانی از بخش تنظیمات، تاریخچه یا کل اطلاعات خود را پاک کنی.<br><br>' +
        '<b>۶. اعلان‌ها:</b> یادآورها به‌صورت محلی روی خود دستگاه ساخته می‌شوند.' +
        '</p></div>';
    }
  });

  /* ============================================================ قوانین */
  App.def('terms', {
    title: 'قوانین استفاده', tab: 'profile',
    render: function () {
      return UI.head('📄', 'قوانین استفاده', 'لطفاً پیش از استفاده بخوان') +
        '<div class="card"><p class="tiny" style="margin:0;line-height:2.1">' +
        '<b>۱.</b> تمام محتوای این برنامه شامل فال، طالع‌بینی، تعبیر خواب، استخاره و پیش‌بینی‌ها صرفاً جنبه <b>سرگرمی</b> دارد.<br><br>' +
        '<b>۲.</b> برنامه هیچ ادعایی مبنی بر پیش‌بینی قطعی آینده ندارد و نتایج آن نباید مبنای تصمیم‌های مهم زندگی قرار گیرد.<br><br>' +
        '<b>۳.</b> محتوای مربوط به سلامتی صرفاً سرگرمی است و جایگزین مشورت با پزشک نیست. برای مسائل پزشکی، حقوقی و مالی حتماً با متخصص مشورت کنید.<br><br>' +
        '<b>۴.</b> بخش استخاره جایگزین استخاره شرعی نیست و برای تصمیم‌های مهم باید با اهل علم مشورت شود.<br><br>' +
        '<b>۵.</b> سکه‌های داخل برنامه ارزش مالی واقعی ندارند، قابل خرید و فروش نیستند و فقط داخل برنامه کاربرد دارند.<br><br>' +
        '<b>۶.</b> استفاده از این برنامه برای افراد زیر ۱۲ سال توصیه نمی‌شود.<br><br>' +
        '<b>۷.</b> با ادامه استفاده از برنامه، این شرایط را می‌پذیری.' +
        '</p></div>';
    }
  });

  /* ============================================================ پشتیبانی */
  App.def('support', {
    title: 'پشتیبانی', tab: 'profile',
    render: function () {
      return UI.head('💬', 'ارتباط با پشتیبانی', 'نظر یا مشکلت را بنویس') +
        '<div class="card">' +
        '<div class="field"><label class="label">موضوع</label>' +
        '<select class="select" id="spTopic">' +
        '<option>گزارش مشکل</option><option>پیشنهاد فال جدید</option>' +
        '<option>مشکل در نمایش برنامه</option><option>سایر موارد</option></select></div>' +
        '<div class="field"><label class="label">متن پیام</label>' +
        '<textarea class="textarea" id="spBody" maxlength="500" placeholder="توضیح بده چه اتفاقی افتاده یا چه پیشنهادی داری..."></textarea></div>' +
        '<button class="btn gold" type="button" data-act="send">📤 ارسال پیام</button>' +
        '</div>' +
        UI.note('چون این نسخه از برنامه کاملاً آفلاین است، پیام تو با برنامه‌های موجود روی گوشی (مثل تلگرام، واتساپ یا ایمیل) برای تیم <b>SMRx</b> فرستاده می‌شود.');
    },
    actions: {
      send: function () {
        var t = document.getElementById('spTopic'), b = document.getElementById('spBody');
        var body = b ? b.value.trim() : '';
        if (body.length < 5) { F.toast('لطفاً متن پیام را بنویس'); return; }
        var text = '📩 پیام پشتیبانی فالگیر\nموضوع: ' + (t ? t.value : '') + '\n\n' + body +
          '\n\n— نسخه برنامه: ۱٫۰٫۰';
        try {
          if (window.FalgirNative && window.FalgirNative.shareText) {
            window.FalgirNative.shareText(text);
          } else if (navigator.share) {
            navigator.share({ text: text }).catch(function () {});
          } else {
            F.toast('پیام آماده شد');
          }
        } catch (e) { F.toast('ارسال ممکن نشد'); }
        if (b) b.value = '';
      }
    }
  });
})();
