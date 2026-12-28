/* بستان — تطبيق تعلّم للأطفال. كل الكود ES5 عشان يشتغل على أي موبايل. */
(function () {
  var D = window.BOSTAN_KIDS || {};
  var APP = document.getElementById("app");
  var ACACHE = {};

  /* ---------- أدوات ---------- */
  function ar(n) {
    var s = String(n), out = "", map = "٠١٢٣٤٥٦٧٨٩";
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      out += (c >= "0" && c <= "9") ? map.charAt(+c) : c;
    }
    return out;
  }
  function play(slug) {
    if (!slug) return;
    var a = ACACHE[slug];
    if (!a) { a = new Audio("audio/" + slug + ".mp3"); ACACHE[slug] = a; }
    try { a.currentTime = 0; } catch (e) {}
    var p = a.play();
    if (p && p["catch"]) p["catch"](function () {});
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function shuffle(a) {
    var x = a.slice(), i, j, t;
    for (i = x.length - 1; i > 0; i--) { j = Math.floor(Math.random() * (i + 1)); t = x[i]; x[i] = x[j]; x[j] = t; }
    return x;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }

  /* ---------- النجوم ---------- */
  var SKEY = "bostan.stars.v1";
  var S = { total: 0, by: {} };
  try {
    var raw = localStorage.getItem(SKEY);
    if (raw) { var p = JSON.parse(raw); if (p && typeof p.total === "number") S = p; }
  } catch (e) {}
  function saveStars() { try { localStorage.setItem(SKEY, JSON.stringify(S)); } catch (e) {} }
  function addStars(n, key) {
    S.total += n; S.by[key] = (S.by[key] || 0) + n; saveStars();
    var box = document.getElementById("starBox");
    if (box) box.innerHTML = "⭐ " + ar(S.total);
  }

  /* ---------- الهيدر ---------- */
  function head(title, back) {
    return '<div class="top">' +
      (back ? '<button class="back" data-act="go" data-to="' + back + '">‹</button>' : "") +
      '<h1>' + esc(title) + '</h1>' +
      '<div class="star" id="starBox">⭐ ' + ar(S.total) + '</div></div>';
  }

  /* ---------- الرئيسية ---------- */
  function vHome() {
    var h = '<div class="hero"><b>بستان</b><span>حروف وأرقام وحكايات وألعاب… من ٣ سنين وطالع</span></div>';
    h += '<div class="journey">' +
      '<div class="jstep"><i>١</i><b>يكتشف</b></div>' +
      '<div class="jstep"><i>٢</i><b>يتعلّم</b></div>' +
      '<div class="jstep"><i>٣</i><b>ينمو</b></div>' +
      '<div class="jstars">⭐ ' + ar(S.total) + '</div>' +
      '</div>';
    h += '<div class="secs">';
    h += sec("c1", "🔤", "الأساسيات", "حروف عربي وإنجليزي، أرقام وحساب", "#/basics");
    h += sec("c2", "📚", "القصص التفاعلية", "حكايات مسموعة وحكايات الأنبياء", "#/storyhub");
    h += sec("c3", "🎮", "الأنشطة والألعاب", "٦ ألعاب بثلاث مستويات", "#/games");
    h += sec("c4", "🙋", "التواصل والتعبير", "بطاقات ومُنشئ جُمل", "#/aac");
    h += sec("c5", "🔎", "مستكشف بستان", "خمّن من الوصف", "#/explore");
    h += sec("c6", "🎨", "استوديو الفنون", "لوّن وارسم ولوّن بالأرقام", "#/studio");
    h += sec("c2", "🕌", "إسلامياتي", "قرآن أسمعه وحكايات", "#/islam");
    h += sec("c1", "⭐", "نجومي", ar(S.total) + " نجمة حتى الآن", "#/stars");
    h += "</div>";
    h += '<p class="note">كله مجاني، من غير حساب ولا تسجيل. بعد أول فتحة بيشتغل من غير نت.</p>';
    return h;
  }
  function sec(cls, ic, tt, ss, to) {
    return '<button class="sec ' + cls + '" data-act="go" data-to="' + to + '"><span class="ic">' + ic + '</span><span class="tx"><b>' + esc(tt) + '</b><i>' + esc(ss) + "</i></span><span class=\"ch\">‹</span></button>";
  }

  function tile(cls, ic, tt, ss, to) {
    return '<button class="tile ' + cls + '" data-act="go" data-to="' + to + '"><span class="ic">' + ic + '</span><span class="tt">' + esc(tt) + '</span><span class="ss">' + esc(ss) + "</span></button>";
  }

  /* ---------- الحروف العربية ---------- */
  function vLetters() {
    var h = head("حروفي العربية", "#/"), i, L;
    h += '<div class="grid">';
    for (i = 0; i < D.letters.length; i++) {
      L = D.letters[i];
      h += '<button class="chip ltr" data-act="go" data-to="#/letter/' + L.slug + '"><span class="g">' + L.l + '</span><span class="s">' + esc(L.name) + "</span></button>";
    }
    return h + "</div>";
  }
  function vLetter(slug) {
    var L = null, i;
    for (i = 0; i < D.letters.length; i++) if (D.letters[i].slug === slug) L = D.letters[i];
    if (!L) return head("مش موجود", "#/letters") + '<p class="empty">الحرف مش موجود.</p>';
    var h = head("حرف " + L.name, "#/letters");
    h += '<div class="big"><div class="glyph">' + L.l + '</div><div class="nm">' + esc(L.name) + "</div>" +
      '<div class="row">' +
      '<button class="btn" data-act="play" data-slug="l-' + L.slug + '-name">🔊 اسم الحرف</button>' +
      '<button class="btn alt" data-act="play" data-slug="l-' + L.slug + '-snd">🎵 صوته بالحركات</button>' +
      '<button class="btn soft" data-act="play" data-slug="l-' + L.slug + '-w">🗣️ كلماته</button>' +
      "</div></div>";
    h += '<div class="words">';
    for (i = 0; i < L.words.length; i++) {
      h += '<button class="word" data-act="play" data-slug="l-' + L.slug + '-w"><span class="em">' + L.words[i][1] + '</span><span class="tx">' + esc(L.words[i][0]) + "</span></button>";
    }
    h += "</div>";
    var idx = -1;
    for (i = 0; i < D.letters.length; i++) if (D.letters[i].slug === slug) idx = i;
    var nx = D.letters[(idx + 1) % D.letters.length];
    h += '<div class="row" style="margin-top:16px"><button class="btn soft" data-act="go" data-to="#/letter/' + nx.slug + '">الحرف اللي بعده ‹</button></div>';
    return h;
  }

  /* ---------- الحروف الإنجليزية ---------- */
  function vEnglish() {
    var h = head("English Letters", "#/"), i, L;
    h += '<div class="grid n5">';
    for (i = 0; i < D.english.length; i++) {
      L = D.english[i];
      h += '<button class="chip ltr" data-act="go" data-to="#/en/' + L.l.toLowerCase() + '"><span class="g">' + L.l + "</span></button>";
    }
    return h + "</div>";
  }
  function vEnLetter(letter) {
    var L = null, i;
    for (i = 0; i < D.english.length; i++) if (D.english[i].l.toLowerCase() === letter) L = D.english[i];
    if (!L) return head("Not found", "#/english") + '<p class="empty">Letter not found.</p>';
    var h = head("Letter " + L.l, "#/english");
    h += '<div class="big"><div class="glyph" style="color:#0f766e">' + L.l + "</div>" +
      '<div class="row"><button class="btn alt" data-act="play" data-slug="e-' + L.l.toLowerCase() + '">🔊 Listen</button></div></div>';
    h += '<div class="words">';
    for (i = 0; i < L.words.length; i++) {
      h += '<button class="word" data-act="play" data-slug="e-' + L.l.toLowerCase() + '"><span class="em">' + L.words[i][1] + '</span><span class="tx" style="direction:ltr">' + esc(L.words[i][0]) + "</span></button>";
    }
    return h + "</div>";
  }

  /* ---------- الأرقام ---------- */
  function vNumbers() {
    var h = head("الأرقام والحساب", "#/"), i, N;
    h += '<div class="grid n5">';
    for (i = 0; i < D.numbers.length; i++) {
      N = D.numbers[i];
      h += '<button class="chip" data-act="go" data-to="#/number/' + i + '"><span class="g">' + ar(N.n) + '</span></button>';
    }
    h += "</div>";
    h += '<div class="tiles" style="margin-top:16px">' +
      '<button class="tile c2" data-act="go" data-to="#/math"><span class="ic">➕</span><span class="tt">جمع وطرح</span><span class="ss">لحد ٢٠</span></button>' +
      '<button class="tile c5" data-act="go" data-to="#/tables"><span class="ic">✖️</span><span class="tt">جدول الضرب</span><span class="ss">من ١ لـ ١٠</span></button>' +
      "</div>";
    return h;
  }
  function vNumber(i) {
    var N = D.numbers[+i];
    if (!N) return head("الأرقام", "#/numbers") + '<p class="empty">مش موجود.</p>';
    var h = head("الرقم " + ar(N.n), "#/numbers");
    var dots = "", k;
    for (k = 0; k < Math.min(N.n, 20); k++) dots += "🍎";
    h += '<div class="big"><div class="glyph" style="color:#0f766e">' + ar(N.n) + "</div><div class=\"nm\">" + esc(N.w) + "</div>" +
      '<div class="row"><button class="btn" data-act="play" data-slug="n-' + N.n + '">🔊 اسمعه</button></div>' +
      (N.n > 0 ? '<div style="font-size:26px;line-height:1.6;margin-top:10px">' + dots + "</div>" : "") +
      "</div>";
    var prev = Math.max(0, N.n - 1), next = Math.min(D.numbers.length - 1, N.n + 1);
    h += '<div class="row" style="margin-top:14px">' +
      '<button class="btn soft" data-act="go" data-to="#/number/' + prev + '">‹ اللي قبله</button>' +
      '<button class="btn soft" data-act="go" data-to="#/number/' + next + '">اللي بعده ›</button></div>';
    return h;
  }

  /* ---------- القصص ---------- */
  function vStories() {
    var h = head("حكايات مسموعة", "#/"), i, st;
    h += '<div class="tiles">';
    for (i = 0; i < D.stories.length; i++) {
      st = D.stories[i];
      h += '<button class="tile wide c4" data-act="go" data-to="#/story/' + st.id + '"><span class="ic">' + st.emoji + '</span><span><span class="tt">' + esc(st.title) + '</span><span class="ss">' + ar(st.pages.length) + " صفحات</span></span></button>";
    }
    return h + "</div>";
  }
  var ST = { id: null, i: 0 };
  function vStory(id, page) {
    var st = null, i;
    for (i = 0; i < D.stories.length; i++) if (D.stories[i].id === id) st = D.stories[i];
    if (!st) return head("حكايات", "#/stories") + '<p class="empty">الحكاية مش موجودة.</p>';
    if (ST.id !== id) { ST.id = id; ST.i = 0; }
    var p = Math.max(0, Math.min(st.pages.length - 1, +(page || 0)));
    ST.i = p;
    var h = head(st.title, "#/stories");
    h += '<div class="story"><span class="em">' + st.emoji + '</span><span class="tx">' + esc(st.pages[p]) + "</span></div>";
    var dots = "";
    for (i = 0; i < st.pages.length; i++) dots += '<i class="' + (i === p ? "on" : "") + '"></i>';
    h += '<div class="dots">' + dots + "</div>";
    h += '<div class="row" style="margin-top:14px">' +
      '<button class="btn" data-act="play" data-slug="p-' + st.id + "-" + (p + 1) + '">🔊 اسمع الصفحة</button>' +
      (p > 0 ? '<button class="btn soft" data-act="go" data-to="#/story/' + st.id + "/" + (p - 1) + '">‹ قبل</button>' : "") +
      (p < st.pages.length - 1 ? '<button class="btn soft" data-act="go" data-to="#/story/' + st.id + "/" + (p + 1) + '">بعد ›</button>' : '<button class="btn alt" data-act="go" data-to="#/stories">خلصت ✓</button>') +
      "</div>";
    return h;
  }

  /* ---------- البطاقات ---------- */
  function vCards() {
    var h = head("بطاقات", "#/"), i;
    h += '<div class="tiles">';
    for (i = 0; i < D.decks.length; i++) {
      var d = D.decks[i];
      h += '<button class="tile wide c6" data-act="go" data-to="#/cards/' + d.id + '"><span class="ic">' + d.emoji + '</span><span><span class="tt">' + esc(d.title) + '</span><span class="ss">' + ar(d.items.length) + " بطاقة</span></span></button>";
    }
    return h + "</div>";
  }
  function vDeck(id) {
    var d = null, i;
    for (i = 0; i < D.decks.length; i++) if (D.decks[i].id === id) d = D.decks[i];
    if (!d) return head("بطاقات", "#/cards") + '<p class="empty">مش موجود.</p>';
    var h = head(d.title, "#/cards");
    h += '<div class="cards">';
    for (i = 0; i < d.items.length; i++) {
      h += '<button class="card" data-act="play" data-slug="d-' + d.items[i].slug + '"><span class="em">' + d.items[i].e + '</span><span class="tx">' + esc(d.items[i].w) + "</span></button>";
    }
    return h + "</div>";
  }

  /* ---------- الأشكال ---------- */
  function vShapes() {
    var h = head("الأشكال", "#/");
    var sh = [
      ["دائرة", '<circle class="rg" cx="150" cy="150" r="90"/>'],
      ["مربع", '<rect class="rg" x="60" y="60" width="180" height="180"/>'],
      ["مثلث", '<polygon class="rg" points="150,50 260,240 40,240"/>'],
      ["مستطيل", '<rect class="rg" x="40" y="100" width="220" height="110"/>'],
      ["نجمة", '<polygon class="rg" points="150,45 178,118 256,122 196,172 216,248 150,205 84,248 104,172 44,122 122,118"/>'],
      ["قلب", '<path class="rg" d="M150 250 C60 190 45 130 70 100 C95 70 135 80 150 110 C165 80 205 70 230 100 C255 130 240 190 150 250 Z"/>'],
      ["بيضاوي", '<ellipse class="rg" cx="150" cy="150" rx="110" ry="65"/>'],
      ["معيّن", '<polygon class="rg" points="150,40 255,150 150,260 45,150"/>']
    ];
    h += '<div class="cards">';
    for (var i = 0; i < sh.length; i++) {
      h += '<div class="card"><svg viewBox="0 0 300 300" class="colour" style="max-height:90px"><g>' + sh[i][1] + '</g></svg><span class="tx">' + sh[i][0] + "</span></div>";
    }
    return h + "</div>";
  }

  /* ---------- ألعاب ---------- */
  function vGames() {
    var h = head("ألعاب ونجوم", "#/");
    h += '<div class="tiles">' +
      '<button class="tile c5" data-act="go" data-to="#/memory/1"><span class="ic">🃏</span><span class="tt">لعبة الذاكرة</span><span class="ss">٣ مستويات</span></button>' +
      '<button class="tile c3" data-act="go" data-to="#/listen/1"><span class="ic">👂</span><span class="tt">استمع واختر</span><span class="ss">٣ مستويات</span></button>' +
      '<button class="tile c2" data-act="go" data-to="#/missing/1"><span class="ic">❓</span><span class="tt">ما الناقص</span><span class="ss">٣ مستويات</span></button>' +
      '<button class="tile c1" data-act="go" data-to="#/math/1"><span class="ic">➕</span><span class="tt">جمع وطرح</span><span class="ss">٣ مستويات</span></button>' +
      '<button class="tile wide c4" data-act="go" data-to="#/tables"><span class="ic">✖️</span><span class="tt">جدول الضرب</span><span class="ss">اختار الجدول وابدأ</span></button>' +
      '<button class="tile c6" data-act="go" data-to="#/match/1"><span class="ic">🧩</span><span class="tt">المطابقة</span><span class="ss">٣ مستويات</span></button>' +
      '<button class="tile c1" data-act="go" data-to="#/sort/1"><span class="ic">🗂️</span><span class="tt">التصنيف</span><span class="ss">٣ مستويات</span></button>' +
      '<button class="tile wide c2" data-act="go" data-to="#/sayword"><span class="ic">🎤</span><span class="tt">قول الكلمة</span><span class="ss">سجّل واسمع نفسك</span></button>' +
      "</div>";
    return h;
  }

  /* --- ذاكرة --- */
  var MEM = { cards: [], open: [], lock: false, left: 0 };
  function startMemory(level) {
    var pool = [], i;
    level = +level || 1;
    var pairs = level === 1 ? 4 : level === 2 ? 6 : 8;
    var animals = D.decks[1].items;
    var chosen = shuffle(animals).slice(0, pairs);
    for (i = 0; i < chosen.length; i++) {
      pool.push({ e: chosen[i].e, id: i });
      pool.push({ e: chosen[i].e, id: i });
    }
    MEM = { cards: shuffle(pool), open: [], lock: false, left: pairs, level: level };
  }
  function vMemory(lvl) {
    lvl = +lvl || 1;
    if (!MEM.cards.length || MEM.level !== lvl) startMemory(lvl);
    var h = head("لعبة الذاكرة — مستوى " + ar(lvl), "#/games");
    h += '<p class="note" style="margin:0 0 10px">اقلع كارتيت متشابهين.</p><div class="mem">';
    for (var i = 0; i < MEM.cards.length; i++) {
      var c = MEM.cards[i];
      h += '<button class="mcard hidden" data-act="mem" data-i="' + i + '"><span class="in">' + c.e + "</span></button>";
    }
    h += "</div>";
    return h;
  }
  function memClick(i, btn) {
    if (MEM.lock) return;
    if (btn.className.indexOf("matched") >= 0) return;
    if (MEM.open.indexOf(i) >= 0) return;
    btn.className = "mcard";
    play(null);
    MEM.open.push(i);
    if (MEM.open.length === 2) {
      var a = MEM.open[0], b = MEM.open[1];
      if (MEM.cards[a].id === MEM.cards[b].id) {
        var btns = document.querySelectorAll(".mcard");
        btns[a].className = "mcard matched"; btns[b].className = "mcard matched";
        MEM.open = []; MEM.left--;
        if (MEM.left === 0) {
          addStars(3, "memory");
          APP.innerHTML = head("لعبة الذاكرة", "#/games") +
            '<div class="q"><div class="qt">🎉 خلصت! خدت ٣ نجوم</div><div class="row"><button class="btn" data-act="again" data-game="memory">العب تاني</button><button class="btn soft" data-act="go" data-to="#/memory/2">مستوى أصعب ›</button><button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        }
      } else {
        MEM.lock = true;
        setTimeout(function () {
          var bs = document.querySelectorAll(".mcard");
          if (bs[a]) bs[a].className = "mcard hidden";
          if (bs[b]) bs[b].className = "mcard hidden";
          MEM.open = []; MEM.lock = false;
        }, 700);
      }
    }
  }

  /* --- استمع واختر --- */
  var LIS = { i: 0, score: 0, cur: null, opts: [], done: false };
  function allCards() {
    var out = [], i, j, d;
    for (i = 0; i < D.decks.length; i++) {
      d = D.decks[i];
      for (j = 0; j < d.items.length; j++) out.push(d.items[j]);
    }
    return out;
  }
  function startListen(level) {
    var lvl = +level || 1;
    LIS = { i: 0, score: 0, cur: null, opts: [], done: false, level: lvl, total: lvl === 1 ? 8 : lvl === 2 ? 12 : 16 };
    nextListen();
  }
  function nextListen() {
    var all = allCards();
    var cur = pick(all);
    var opts = [cur];
    /* المستوى ٣: الاختيارات من نفس المجموعة، فبيبقى أصعب */
    var sameDeck = [], i, j;
    if (LIS.level >= 3) {
      for (i = 0; i < D.decks.length; i++) {
        for (j = 0; j < D.decks[i].items.length; j++) {
          if (D.decks[i].items[j].slug === cur.slug) sameDeck = D.decks[i].items;
        }
      }
    }
    var guard = 0;
    while (opts.length < 4 && guard++ < 300) {
      var c = pick(sameDeck.length > 4 ? sameDeck : all);
      var dup = false;
      for (var k = 0; k < opts.length; k++) if (opts[k].slug === c.slug) dup = true;
      if (!dup) opts.push(c);
    }
    LIS.cur = cur; LIS.opts = shuffle(opts);
  }
  function vListen(lvl) {
    lvl = +lvl || 1;
    if (!LIS.cur || LIS.level !== lvl) startListen(lvl);
    var h = head("استمع واختر — مستوى " + ar(LIS.level), "#/games");
    h += '<div class="q"><div class="qt">اسمع الكلمة واختار صورتها</div>' +
      '<div class="row"><button class="btn" data-act="play" data-slug="d-' + LIS.cur.slug + '">🔊 اسمع تاني</button></div>' +
      '<div class="opts" style="margin-top:14px">';
    for (var i = 0; i < LIS.opts.length; i++) {
      h += '<button class="opt" data-act="lis" data-i="' + i + '">' + LIS.opts[i].e + "</button>";
    }
    h += '</div><div class="fb" id="fb">سؤال ' + ar(LIS.i + 1) + " من " + ar(LIS.total) + " · نجومك " + ar(LIS.score) + "</div></div>";
    setTimeout(function () { play("d-" + LIS.cur.slug); }, 250);
    return h;
  }
  function lisClick(i, btn) {
    if (LIS.done) return;
    var fb = document.getElementById("fb");
    if (LIS.opts[i].slug === LIS.cur.slug) {
      btn.className = "opt good";
      addStars(1, "listen");
      LIS.score++; LIS.i++;
      LIS.done = true;
      fb.className = "fb g"; fb.innerHTML = "صح! ⭐";
      setTimeout(function () {
        LIS.done = false;
        if (LIS.i >= LIS.total) {
          APP.innerHTML = head("استمع واختر", "#/games") + '<div class="q"><div class="qt">🎉 خلصت! خدت ' + ar(LIS.score) + ' نجوم</div><div class="row"><button class="btn" data-act="again" data-game="listen">العب تاني</button><button class="btn soft" data-act="go" data-to="#/listen/' + (LIS.level < 3 ? (LIS.level + 1) : 1) + '">مستوى تاني ›</button><button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        } else { nextListen(); render(); }
      }, 900);
    } else {
      btn.className = "opt bad";
      fb.className = "fb b"; fb.innerHTML = "جرّب تاني";
    }
  }

  /* --- ما الناقص --- */
  var MIS = { i: 0, score: 0, seq: [], miss: 0, opts: [], done: false };
  function startMissing(level) {
    var lvl = +level || 1;
    MIS = { i: 0, score: 0, seq: [], miss: 0, opts: [], done: false, level: lvl, letters: lvl === 3 };
    nextMissing();
  }
  function nextMissing() {
    var seq = [], k, val, opts, mi;
    if (MIS.letters) {
      var st = Math.floor(Math.random() * (D.letters.length - 4));
      for (k = 0; k < 5; k++) seq.push(D.letters[st + k].l);
      mi = 1 + Math.floor(Math.random() * 3);
      val = seq[mi];
      seq[mi] = null;
      opts = [val];
      while (opts.length < 4) {
        var L = pick(D.letters);
        if (opts.indexOf(L.l) < 0 && L.l !== val) opts.push(L.l);
      }
    } else {
      var top = MIS.level === 1 ? 12 : 40;
      var start = Math.floor(Math.random() * top);
      for (k = 0; k < 5; k++) seq.push(start + k);
      mi = 1 + Math.floor(Math.random() * 3);
      val = seq[mi];
      seq[mi] = null;
      opts = [val];
      while (opts.length < 4) {
        var c = val + (Math.floor(Math.random() * 7) - 3);
        if (c >= 0 && c !== val && opts.indexOf(c) < 0) opts.push(c);
      }
    }
    MIS.seq = seq; MIS.miss = val; MIS.opts = shuffle(opts);
  }
  function vMissing(lvl) {
    lvl = +lvl || 1;
    if (!MIS.seq.length || MIS.level !== lvl) startMissing(lvl);
    var h = head(MIS.letters ? "ما الناقص — حروف" : "ما الناقص — مستوى " + ar(MIS.level), "#/games"), i;
    function show(v) { return MIS.letters ? v : ar(v); }
    h += '<div class="q"><div class="qt">' + (MIS.letters ? "إيه الحرف الناقص؟" : "إيه الرقم الناقص؟") + '</div><div style="font-size:30px;font-weight:800;letter-spacing:4px;margin:10px 0">';
    for (i = 0; i < MIS.seq.length; i++) h += (MIS.seq[i] === null ? " ❓ " : " " + show(MIS.seq[i]) + " ");
    h += '</div><div class="opts">';
    for (i = 0; i < MIS.opts.length; i++) h += '<button class="opt" data-act="mis" data-i="' + i + '">' + show(MIS.opts[i]) + "</button>";
    h += '</div><div class="fb" id="fb">سؤال ' + ar(MIS.i + 1) + " من " + ar(8) + "</div></div>";
    return h;
  }
  function misClick(i, btn) {
    if (MIS.done) return;
    var fb = document.getElementById("fb");
    if (MIS.opts[i] === MIS.miss) {
      btn.className = "opt good"; addStars(1, "missing"); MIS.score++; MIS.i++; MIS.done = true;
      fb.className = "fb g"; fb.innerHTML = "صح! ⭐";
      setTimeout(function () {
        MIS.done = false;
        if (MIS.i >= 8) {
          APP.innerHTML = head("ما الناقص", "#/games") + '<div class="q"><div class="qt">🎉 خلصت! خدت ' + ar(MIS.score) + ' نجوم</div><div class="row"><button class="btn" data-act="again" data-game="missing">العب تاني</button><button class="btn soft" data-act="go" data-to="#/missing/' + (MIS.level < 3 ? (MIS.level + 1) : 1) + '">مستوى تاني ›</button><button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        } else { nextMissing(); render(); }
      }, 900);
    } else {
      btn.className = "opt bad"; fb.className = "fb b"; fb.innerHTML = "جرّب تاني";
    }
  }

  /* --- جمع وطرح --- */
  var MAT = { i: 0, score: 0, a: 0, b: 0, op: "+", ans: 0, opts: [], done: false };
  function startMath(level) {
    MAT = { i: 0, score: 0, a: 0, b: 0, op: "+", ans: 0, opts: [], done: false, level: +level || 1 };
    nextMath();
  }
  function nextMath() {
    var lvl = MAT.level || 1;
    var op = lvl === 3 ? "×" : (Math.random() < 0.55 ? "+" : "-");
    var a, b, ans, top = lvl === 1 ? 10 : 20;
    if (lvl === 3) { a = 2 + Math.floor(Math.random() * 8); b = 2 + Math.floor(Math.random() * 8); ans = a * b; }
    else if (op === "+") { a = 1 + Math.floor(Math.random() * (top - 1)); b = 1 + Math.floor(Math.random() * (top - a)); ans = a + b; }
    else { a = 3 + Math.floor(Math.random() * (top - 3)); b = 1 + Math.floor(Math.random() * (a - 1)); ans = a - b; }
    var opts = [ans];
    while (opts.length < 4) {
      var c = ans + (Math.floor(Math.random() * 7) - 3);
      if (c >= 0 && c !== ans && opts.indexOf(c) < 0) opts.push(c);
    }
    MAT.a = a; MAT.b = b; MAT.op = op; MAT.ans = ans; MAT.opts = shuffle(opts);
  }
  function vMath(lvl) {
    lvl = +lvl || 1;
    if (!MAT.opts.length || MAT.level !== lvl) startMath(lvl);
    var h = head(MAT.level === 3 ? "ضرب — مستوى ٣" : "جمع وطرح — مستوى " + ar(MAT.level), "#/games"), i;
    h += '<div class="q"><div class="qt">' + ar(MAT.a) + " " + MAT.op + " " + ar(MAT.b) + " = ؟</div><div class=\"opts\">";
    for (i = 0; i < MAT.opts.length; i++) h += '<button class="opt" data-act="mat" data-i="' + i + '">' + ar(MAT.opts[i]) + "</button>";
    h += '</div><div class="fb" id="fb">سؤال ' + ar(MAT.i + 1) + " من " + ar(10) + "</div></div>";
    return h;
  }
  function matClick(i, btn) {
    if (MAT.done) return;
    var fb = document.getElementById("fb");
    if (MAT.opts[i] === MAT.ans) {
      btn.className = "opt good"; addStars(1, "math"); MAT.score++; MAT.i++; MAT.done = true;
      fb.className = "fb g"; fb.innerHTML = "صح! ⭐";
      setTimeout(function () {
        MAT.done = false;
        if (MAT.i >= 10) {
          APP.innerHTML = head("جمع وطرح", "#/games") + '<div class="q"><div class="qt">🎉 خلصت! خدت ' + ar(MAT.score) + ' نجوم</div><div class="row"><button class="btn" data-act="again" data-game="math">العب تاني</button><button class="btn soft" data-act="go" data-to="#/math/' + (MAT.level < 3 ? (MAT.level + 1) : 1) + '">مستوى تاني ›</button><button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        } else { nextMath(); render(); }
      }, 900);
    } else {
      btn.className = "opt bad"; fb.className = "fb b"; fb.innerHTML = "جرّب تاني";
    }
  }

  /* --- جدول الضرب --- */
  var TAB = { t: null, i: 0, score: 0, q: "", ans: 0, opts: [], done: false };
  function vTables() {
    var h = head("جدول الضرب", "#/games"), i;
    h += '<p class="note" style="margin:0 0 10px">اختار الجدول اللي عايز تتدرّب عليه.</p><div class="grid n5">';
    for (i = 1; i <= 10; i++) h += '<button class="chip" data-act="tab" data-t="' + i + '"><span class="g">' + ar(i) + "</span></button>";
    return h + "</div>";
  }
  function startTable(t) {
    TAB = { t: t, i: 0, score: 0, q: "", ans: 0, opts: [], done: false };
    nextTable();
  }
  function nextTable() {
    var b = 1 + Math.floor(Math.random() * 10);
    var ans = TAB.t * b;
    var opts = [ans];
    while (opts.length < 4) {
      var c = TAB.t * (1 + Math.floor(Math.random() * 10));
      if (opts.indexOf(c) < 0) opts.push(c);
    }
    if (opts.length < 4) { while (opts.length < 4) { var d = ans + Math.floor(Math.random() * 9) - 4; if (d > 0 && opts.indexOf(d) < 0) opts.push(d); } }
    TAB.q = ar(TAB.t) + " × " + ar(b); TAB.ans = ans; TAB.opts = shuffle(opts);
  }
  function vTable() {
    if (!TAB.opts.length) nextTable();
    var h = head("جدول " + ar(TAB.t), "#/tables"), i;
    h += '<div class="q"><div class="qt">' + TAB.q + " = ؟</div><div class=\"opts\">";
    for (i = 0; i < TAB.opts.length; i++) h += '<button class="opt" data-act="tabq" data-i="' + i + '">' + ar(TAB.opts[i]) + "</button>";
    h += '</div><div class="fb" id="fb">سؤال ' + ar(TAB.i + 1) + " من " + ar(10) + "</div></div>";
    return h;
  }
  function tabqClick(i, btn) {
    if (TAB.done) return;
    var fb = document.getElementById("fb");
    if (TAB.opts[i] === TAB.ans) {
      btn.className = "opt good"; addStars(1, "tables"); TAB.score++; TAB.i++; TAB.done = true;
      fb.className = "fb g"; fb.innerHTML = "صح! ⭐";
      setTimeout(function () {
        TAB.done = false;
        if (TAB.i >= 10) {
          APP.innerHTML = head("جدول " + ar(TAB.t), "#/tables") + '<div class="q"><div class="qt">🎉 خلصت! خدت ' + ar(TAB.score) + ' نجوم</div><div class="row"><button class="btn" data-act="tabstart" data-t="' + TAB.t + '">العب تاني</button><button class="btn soft" data-act="go" data-to="#/tables">جدول تاني</button></div></div>';
        } else { nextTable(); render(); }
      }, 900);
    } else {
      btn.className = "opt bad"; fb.className = "fb b"; fb.innerHTML = "جرّب تاني";
    }
  }

  /* ---------- التلوين والرسم ---------- */
  var COL = { colour: "#ef4444", page: 0, mode: "colour", brush: 12 };
  var PAGES = [
    ["بيت", '<rect class="rg" x="20" y="272" width="260" height="16"/><circle class="rg" cx="252" cy="46" r="24"/><polygon class="rg" points="150,28 28,132 272,132"/><rect class="rg" x="58" y="132" width="184" height="140"/><rect class="rg" x="124" y="192" width="52" height="80"/><rect class="rg" x="76" y="152" width="40" height="34"/><rect class="rg" x="184" y="152" width="40" height="34"/>'],
    ["سمكة", '<circle class="rg" cx="248" cy="52" r="12"/><circle class="rg" cx="272" cy="86" r="8"/><ellipse class="rg" cx="140" cy="160" rx="86" ry="54"/><polygon class="rg" points="222,160 286,116 286,204"/><polygon class="rg" points="110,112 142,80 168,114"/><circle class="rg" cx="96" cy="146" r="10"/>'],
    ["نجمة", '<polygon class="rg" points="150,45 178,118 256,122 196,172 216,248 150,205 84,248 104,172 44,122 122,118"/>'],
    ["وردة", '<circle class="rg" cx="150" cy="86" r="32"/><circle class="rg" cx="206" cy="118" r="32"/><circle class="rg" cx="206" cy="180" r="32"/><circle class="rg" cx="150" cy="212" r="32"/><circle class="rg" cx="94" cy="180" r="32"/><circle class="rg" cx="94" cy="118" r="32"/><circle class="rg" cx="150" cy="150" r="26"/><rect class="rg" x="145" y="212" width="12" height="70"/><ellipse class="rg" cx="118" cy="248" rx="28" ry="13"/><ellipse class="rg" cx="182" cy="268" rx="28" ry="13"/>'],
    ["عربية", '<rect class="rg" x="20" y="278" width="260" height="14"/><rect class="rg" x="34" y="152" width="232" height="66" rx="18"/><polygon class="rg" points="92,152 122,104 196,104 226,152"/><rect class="rg" x="126" y="114" width="40" height="30"/><rect class="rg" x="172" y="114" width="40" height="30"/><circle class="rg" cx="98" cy="220" r="28"/><circle class="rg" cx="208" cy="220" r="28"/>'],
    ["وش قطة", '<circle class="rg" cx="150" cy="158" r="92"/><polygon class="rg" points="74,96 76,28 128,74"/><polygon class="rg" points="226,96 224,28 172,74"/><circle class="rg" cx="116" cy="140" r="12"/><circle class="rg" cx="184" cy="140" r="12"/><polygon class="rg" points="150,172 138,156 162,156"/>'],
    ["بطة", '<rect class="rg" x="0" y="236" width="300" height="52"/><ellipse class="rg" cx="150" cy="170" rx="85" ry="55"/><polygon class="rg" points="232,150 288,118 286,180"/><circle class="rg" cx="92" cy="108" r="42"/><polygon class="rg" points="52,108 16,120 52,134"/><circle class="rg" cx="78" cy="96" r="8"/>'],
    ["صاروخ", '<rect class="rg" x="0" y="278" width="300" height="22"/><polygon class="rg" points="150,20 196,150 104,150"/><polygon class="rg" points="104,150 62,230 104,206"/><polygon class="rg" points="196,150 238,230 196,206"/><circle class="rg" cx="150" cy="110" r="20"/><polygon class="rg" points="128,206 150,272 172,206"/>'],
    ["حديقة", '<rect class="rg" x="0" y="250" width="300" height="50"/><circle class="rg" cx="250" cy="50" r="26"/><rect class="rg" x="140" y="170" width="20" height="90"/><circle class="rg" cx="150" cy="140" r="62"/><circle class="rg" cx="60" cy="228" r="12"/><circle class="rg" cx="84" cy="236" r="12"/><circle class="rg" cx="72" cy="214" r="12"/><rect class="rg" x="68" y="236" width="8" height="26"/>']
  ];
  function vDraw() {
    var h = head("لوّن وارسم", "#/");
    var pal = ["#ef4444", "#f97316", "#fbbf24", "#22c55e", "#14b8a6", "#3b82f6", "#8b5cf6", "#ec4899", "#78350f", "#111827", "#ffffff"];
    h += '<div class="row" style="margin-bottom:8px">' +
      '<button class="btn small ' + (COL.mode === "colour" ? "" : "soft") + '" data-act="mode" data-m="colour">🖍️ لوّن</button>' +
      '<button class="btn small ' + (COL.mode === "free" ? "" : "soft") + '" data-act="mode" data-m="free">✏️ ارسم</button>' +
      "</div>";
    h += '<div class="palette">';
    for (var i = 0; i < pal.length; i++) {
      h += '<button class="sw' + (pal[i] === COL.colour ? " on" : "") + '" data-act="col" data-c="' + pal[i] + '" style="background:' + pal[i] + '"></button>';
    }
    h += "</div>";
    if (COL.mode === "colour") {
      h += '<div class="picks" style="margin-bottom:10px">';
      for (var j = 0; j < PAGES.length; j++) {
        h += '<button class="pick' + (j === COL.page ? " on" : "") + '" data-act="page" data-p="' + j + '" style="' + (j === COL.page ? "outline:3px solid #7c3aed" : "") + '">' + PAGES[j][0] + "</button>";
      }
      h += "</div>";
      h += '<div class="cvwrap"><svg class="colour" viewBox="0 0 300 300" id="colsvg"><g>' + PAGES[COL.page][1] + "</g></svg></div>";
      h += '<div class="row" style="margin-top:12px"><button class="btn soft small" data-act="undo">↩️ تراجع</button><button class="btn soft small" data-act="clear">🧽 صفحة جديدة</button><button class="btn alt small" data-act="save">⬇️ احفظ الصورة</button></div>';
    } else {
      h += '<div class="cvwrap"><canvas class="draw" id="dcan" width="600" height="800"></canvas></div>';
      h += '<div class="row" style="margin-top:12px"><button class="btn soft small" data-act="clear">🧽 صفحة جديدة</button><button class="btn alt small" data-act="save">⬇️ احفظ الصورة</button></div>';
    }
    return h;
  }
  var COLHIST = [];
  function bindDraw() {
    var svg = document.getElementById("colsvg");
    if (svg) {
      svg.addEventListener("click", function (ev) {
        var t = ev.target;
        if (!t || !t.getAttribute) return;
        var cls = t.getAttribute("class") || "";
        if (cls.indexOf("rg") < 0) return;
        COLHIST.push([t, t.getAttribute("fill")]);
        t.setAttribute("fill", COL.colour);
      });
    }
    var can = document.getElementById("dcan");
    if (can) {
      var ctx = can.getContext("2d"), down = false, last = null;
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      function pos(ev) {
        var r = can.getBoundingClientRect();
        var x = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
        var y = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
        return [x * can.width / r.width, y * can.height / r.height];
      }
      function start(ev) {
        ev.preventDefault(); down = true; last = pos(ev);
        ctx.beginPath(); ctx.fillStyle = COL.colour;
        ctx.arc(last[0], last[1], COL.brush / 2, 0, Math.PI * 2); ctx.fill();
      }
      function move(ev) {
        if (!down) return;
        ev.preventDefault();
        var p = pos(ev);
        ctx.strokeStyle = COL.colour; ctx.lineWidth = COL.brush;
        ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke();
        last = p;
      }
      function end() { down = false; }
      can.addEventListener("mousedown", start); can.addEventListener("mousemove", move);
      window.addEventListener("mouseup", end);
      can.addEventListener("touchstart", start); can.addEventListener("touchmove", move); can.addEventListener("touchend", end);
    }
  }
  function saveArt() {
    var svg = document.getElementById("colsvg");
    var can = document.getElementById("dcan");
    var url = null;
    if (can) url = can.toDataURL("image/png");
    else if (svg) {
      var clone = svg.cloneNode(true);
      clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
      clone.setAttribute("width", "600"); clone.setAttribute("height", "600");
      var bg = document.createElementNS("http://www.w3.org/2000/svg", "rect");
      bg.setAttribute("width", "300"); bg.setAttribute("height", "300"); bg.setAttribute("fill", "#ffffff");
      clone.insertBefore(bg, clone.firstChild);
      var str = new XMLSerializer().serializeToString(clone);
      var img = new Image();
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = 600; c.height = 600;
        var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, 600, 600);
        x.drawImage(img, 0, 0, 600, 600);
        dl(c.toDataURL("image/png"));
      };
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(str);
      return;
    }
    if (url) dl(url);
  }
  function dl(url) {
    var a = document.createElement("a");
    a.href = url; a.download = "bostan.png"; document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); }, 500);
  }

  /* ---------- نجومي ---------- */
  function vStars() {
    var h = head("نجومي", "#/");
    h += '<div class="stat" style="text-align:center"><div style="font-size:52px">⭐</div><b>' + ar(S.total) + " نجمة</b><div class=\"note\" style=\"margin-top:4px\">بتزيد كل ما تحلّ صح أو تخلّص لعبة.</div></div>";
    var names = { listen: "استمع واختر", missing: "ما الناقص", math: "جمع وطرح", tables: "جدول الضرب", memory: "لعبة الذاكرة" };
    var any = false;
    for (var k in S.by) {
      if (!S.by.hasOwnProperty(k)) continue;
      any = true;
      h += '<div class="stat">' + esc(names[k] || k) + " — <b>" + ar(S.by[k]) + "</b> نجمة</div>";
    }
    if (!any) h += '<p class="empty">لسه مفيش نجوم. العب لعبة وابدأ تجمع.</p>';
    h += '<div class="row" style="margin-top:10px"><button class="btn soft small" data-act="resetstars">ابدأ من الأول</button></div>';
    h += '<p class="note">النجوم محفوظة على الجهاز ده بس، ومش محتاجة حساب ولا نت.</p>';
    return h;
  }

  /* ---------- الراوتر ---------- */
  function render() {
    var h = (location.hash || "#/").replace(/^#\/?/, "");
    var p = h.split("/");
    var out = "";
    if (h === "" || p[0] === "") out = vHome();
    else if (p[0] === "letters") out = vLetters();
    else if (p[0] === "letter") out = vLetter(p[1]);
    else if (p[0] === "english") out = vEnglish();
    else if (p[0] === "en") out = vEnLetter(p[1]);
    else if (p[0] === "numbers") out = vNumbers();
    else if (p[0] === "number") out = vNumber(p[1]);
    else if (p[0] === "stories") out = vStories();
    else if (p[0] === "story") out = vStory(p[1], p[2]);
    else if (p[0] === "cards") out = p[1] ? vDeck(p[1]) : vCards();
    else if (p[0] === "shapes") out = vShapes();
    else if (p[0] === "draw") out = vDraw();
    else if (p[0] === "games") out = vGames();
    else if (p[0] === "memory") out = vMemory(p[1]);
    else if (p[0] === "listen") out = vListen(p[1]);
    else if (p[0] === "missing") out = vMissing(p[1]);
    else if (p[0] === "math") out = vMath(p[1]);
    else if (p[0] === "tables") out = vTables();
    else if (p[0] === "table") out = vTable();
    else if (p[0] === "stars") out = vStars();
    else if (window.BK_EXTRA && window.BK_EXTRA[p[0]]) out = window.BK_EXTRA[p[0]](p);
    else out = vHome();
    APP.innerHTML = out;
    if (p[0] === "draw") bindDraw();
    if (window.BK_AFTER) window.BK_AFTER(p);
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "go") { location.hash = t.getAttribute("data-to"); }
    else if (act === "play") { play(t.getAttribute("data-slug")); }
    else if (act === "mem") { memClick(+t.getAttribute("data-i"), t); }
    else if (act === "lis") { lisClick(+t.getAttribute("data-i"), t); }
    else if (act === "mis") { misClick(+t.getAttribute("data-i"), t); }
    else if (act === "mat") { matClick(+t.getAttribute("data-i"), t); }
    else if (act === "tab") { startTable(+t.getAttribute("data-t")); location.hash = "#/table"; }
    else if (act === "tabq") { tabqClick(+t.getAttribute("data-i"), t); }
    else if (act === "tabstart") { startTable(+t.getAttribute("data-t")); render(); }
    else if (act === "again") {
      var g = t.getAttribute("data-game");
      if (g === "memory") { startMemory(MEM.level || 1); }
      else if (g === "listen") { startListen(); }
      else if (g === "missing") { startMissing(); }
      else if (g === "math") { startMath(); }
      render();
    }
    else if (act === "col") { COL.colour = t.getAttribute("data-c"); render(); }
    else if (act === "page") { COL.page = +t.getAttribute("data-p"); COLHIST = []; render(); }
    else if (act === "mode") { COL.mode = t.getAttribute("data-m"); render(); }
    else if (act === "undo") {
      var last = COLHIST.pop();
      if (last) { if (last[1]) last[0].setAttribute("fill", last[1]); else last[0].removeAttribute("fill"); }
    }
    else if (act === "clear") { COLHIST = []; render(); }
    else if (act === "save") { saveArt(); }
    else if (act === "resetstars") { S = { total: 0, by: {} }; saveStars(); render(); }
  });

  window.BK = {
    play: play, ar: ar, esc: esc, shuffle: shuffle, pick: pick,
    addStars: addStars, stars: function () { return S; }, render: render,
    head: head, app: APP, D: D, saveStars: saveStars
  };
  window.addEventListener("hashchange", function () { render(); if (window.scrollTo) window.scrollTo(0, 0); });
  render();
})();
