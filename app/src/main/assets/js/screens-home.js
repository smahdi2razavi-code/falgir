/* صفحه‌های ورود، خانه و همه فال‌ها */
(function () {
  'use strict';
  var F = window.F, App = window.App, UI = window.UI, S = F.S, M = window.MISC;

  /* ================================================ صفحه ورود */
  App.def('welcome', {
    title: 'خوش آمدید',
    render: function () {
      return '<div class="center" style="padding:6px 0 2px">' +
        '<div class="about-logo">🔮</div>' +
        '<h2 style="margin:0;font-size:24px">به فالگیر خوش آمدی</h2>' +
        '<p class="tiny muted" style="margin:6px 0 4px">دنیای کامل فال، طالع‌بینی و تعبیر خواب<br>همه چیز آفلاین و بدون نیاز به اینترنت</p>' +
        '</div>' +
        '<div class="card gold">' +
        '<div class="field"><label class="label">👤 نام تو چیست؟</label>' +
        '<input class="input" id="uName" maxlength="20" placeholder="مثلاً: سارا" value="' + F.esc(S.user.name) + '"></div>' +
        '<div class="field">' + UI.birthPicker(S.user.birth) +
        '<div class="tiny muted" style="margin-top:6px">برای محاسبه برج تولد و طالع‌بینی استفاده می‌شود</div></div>' +
        '<button class="btn gold" type="button" data-act="start">✨ شروع کن</button>' +
        '<button class="btn ghost" type="button" data-act="guest">ورود به عنوان مهمان</button>' +
        '</div>' +
        UI.note('🎁 با اولین ورود <b>۳۰۰ سکه</b> هدیه می‌گیری. هر روز که وارد شوی جایزه بیشتری در انتظارت است.') +
        '<div class="center tiny muted" style="margin-top:14px">ساخته شده توسط تیم <b style="color:var(--gold)">SMRx</b></div>';
    },
    actions: {
      start: function () {
        var n = document.getElementById('uName');
        var name = n ? n.value.trim().slice(0, 20) : '';
        if (!name) { F.toast('لطفاً نامت را وارد کن'); return; }
        var b = UI.readBirth();
        S.user.name = name;
        S.user.birth = b;
        S.user.sign = b ? b.jm : null;
        S.user.entered = true;
        S.user.guest = false;
        F.save(true);
        F.sfx('magic');
        App.go('home');
      },
      guest: function () {
        S.user.name = 'مهمان';
        S.user.entered = true;
        S.user.guest = true;
        F.save(true);
        App.go('home');
      }
    }
  });

  /* ================================================ خانه */
  function dailyCard() {
    var r = F.rng(F.daySeed('home'));
    var p = M.pools;
    return {
      text: r.pick(p.general),
      luck: r.int(55, 97),
      color: r.pick(p.colors),
      num: r.int(1, 40)
    };
  }

  App.def('home', {
    title: 'خانه', tab: 'home', keepScroll: true,
    render: function () {
      var d = dailyCard();
      var name = S.user.name || 'دوست من';
      var hour = new Date().getHours();
      var hi = hour < 5 ? 'شب آرامی داشته باشی' : hour < 12 ? 'صبح بخیر' : hour < 17 ? 'ظهر بخیر' : hour < 20 ? 'عصر بخیر' : 'شب بخیر';
      var sign = S.user.birth ? window.ZODIAC.byJMonth(S.user.birth.jm) : null;

      var h = '<div class="hero"><div class="hero-row">' +
        '<div class="avatar">' + (S.user.avatar || '🧿') + '</div>' +
        '<div style="flex:1;min-width:0">' +
        '<div class="hero-hi">' + hi + '</div>' +
        '<div class="hero-name">' + F.esc(name) + '</div>' +
        '<div class="tiny muted">' + F.todayText() + (sign ? ' • برج ' + sign.n + ' ' + sign.sym : '') + '</div>' +
        '</div></div>' +
        '<div class="btn-row" style="position:relative;z-index:1">' +
        '<button class="btn gold" type="button" data-go="random">🔮 فال بگیر</button>' +
        '<button class="btn" type="button" data-go="rewards">🎁 جایزه</button>' +
        '</div></div>';

      if (F.canClaimDaily()) {
        h += '<div class="card gold pulse" data-go="rewards" style="cursor:pointer">' +
          '<div class="card-title"><span class="em">🎁</span>جایزه ورود روزانه آماده است!' +
          '<small>دریافت ›</small></div>' +
          '<div class="tiny muted">زنجیره ورود: روز ' + F.fa(Math.min(S.streak.day + 1, 7)) + ' — ' +
          F.faNum(F.dailyRewards[Math.min(S.streak.day, 6)]) + ' سکه</div></div>';
      }

      h += '<div class="card">' +
        '<div class="card-title"><span class="em">☀️</span>فال امروز تو<small>' + F.todayText() + '</small></div>' +
        '<p class="tiny" style="margin:0 0 10px;line-height:2">' + F.esc(d.text) + '</p>' +
        UI.meter('شانس امروز', d.luck, '') +
        '<div class="chips" style="margin-top:4px">' +
        '<span class="badge gold">🎨 رنگ شانس: ' + d.color + '</span>' +
        '<span class="badge gold">🔢 عدد شانس: ' + F.fa(d.num) + '</span>' +
        '</div>' +
        '<div class="btn-row"><button class="btn purple" type="button" data-go="daily">مشاهده فال کامل روز</button></div>' +
        '</div>';

      h += UI.secTitle('🔥 محبوب‌ترین فال‌ها', 'همه', 'all');
      h += '<div class="rail stagger">';
      M.catalog.filter(function (c) { return c.g === 'popular'; }).forEach(function (c) { h += UI.tile(c); });
      h += '</div>';

      h += UI.secTitle('✨ جدید و ویژه');
      var news = M.catalog.filter(function (c) { return c.tag === 'new' || c.tag === 'pro'; });
      h += UI.grid(news);

      h += UI.secTitle('📅 فال‌های زمانی');
      h += UI.grid(M.catalog.filter(function (c) { return c.g === 'time'; }).slice(0, 4), 'g3');

      // پیشنهاد بر اساس علاقه کاربر
      var fav = null, max = 0;
      for (var k in S.stats.byType) {
        if (S.stats.byType[k] > max) { max = S.stats.byType[k]; fav = k; }
      }
      var sug = M.catalog.filter(function (c) { return c.r !== fav; });
      var sr = F.rng(F.daySeed('sug'));
      sug = sr.pickN(sug, 4);
      h += UI.secTitle('💡 پیشنهاد برای تو');
      h += UI.grid(sug);

      h += '<div class="card" style="margin-top:14px">' +
        '<div class="card-title"><span class="em">📜</span>آخرین فال‌های تو<small data-go="history" style="cursor:pointer">همه ›</small></div>';
      if (!S.history.length) {
        h += '<div class="tiny muted center" style="padding:10px">هنوز فالی نگرفته‌ای. اولین فالت را همین حالا بگیر!</div>';
      } else {
        S.history.slice(0, 3).forEach(function (it) {
          h += '<div class="list-item" data-go="view" data-arg=\'{"id":"' + it.id + '"}\'>' +
            '<div class="li-ico">' + (it.icon || '🔮') + '</div>' +
            '<div class="li-main"><b>' + F.esc(it.title) + '</b><span>' + F.esc(it.dateText || '') + '</span></div>' +
            '<span class="chev muted">›</span></div>';
        });
      }
      h += '</div>';

      h += UI.disclaimer();
      return h;
    },
    mount: function () { UI.animate(); }
  });

  /* ================================================ همه فال‌ها */
  App.def('all', {
    title: 'همه فال‌ها', tab: 'all', keepScroll: true,
    render: function () {
      var q = F.norm(App.params.q || '');
      var h = '<div class="field" style="margin-bottom:14px">' +
        '<input class="input" id="searchAll" placeholder="🔍 جستجو بین فال‌ها..." value="' + F.esc(App.params.q || '') + '"></div>';

      var groups = M.groups;
      var found = 0;
      for (var g = 0; g < groups.length; g++) {
        var list = M.catalog.filter(function (c) {
          if (c.g !== groups[g].k) return false;
          if (!q) return true;
          return F.norm(c.n).indexOf(q) >= 0 || F.norm(c.d).indexOf(q) >= 0;
        });
        if (!list.length) continue;
        found += list.length;
        h += UI.secTitle(groups[g].e + ' ' + groups[g].n);
        h += UI.grid(list);
      }
      if (!found) h += UI.empty('🔍', 'فالی با این نام پیدا نشد.');
      h += '<div style="height:6px"></div>' + UI.disclaimer();
      return h;
    },
    mount: function () {
      var s = document.getElementById('searchAll');
      if (!s) return;
      var t = null;
      s.addEventListener('input', function () {
        if (t) clearTimeout(t);
        t = setTimeout(function () {
          var v = s.value.trim();
          App.params.q = v;
          var view = document.getElementById('view');
          var pos = s.selectionStart;
          view.innerHTML = '<div class="screen">' + App.screens.all.render() + '</div>';
          var ns = document.getElementById('searchAll');
          if (ns) { ns.focus(); try { ns.setSelectionRange(pos, pos); } catch (e) {} }
          App.screens.all.mount();
        }, 260);
      });
    }
  });

  /* ================================================ نمایش یک فال ذخیره‌شده */
  App.def('view', {
    title: 'نتیجه فال',
    render: function (p) {
      var res = F.findFortune(p.id);
      if (!res) return UI.empty('🌙', 'این فال پیدا نشد یا حذف شده است.', 'بازگشت به تاریخچه', 'history');
      return UI.result(res);
    },
    mount: function () { UI.animate(); },
    actions: UI.with({})
  });
})();
