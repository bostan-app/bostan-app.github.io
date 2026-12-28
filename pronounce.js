/* بستان — تقييم النطق في المتصفح: بيسمع باللي في الموبايل ويقارن بالكلمة. ES5 */
(function () {
  var BK = window.BK, D = BK.D;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;

  var PR = { cur: null, busy: false, last: "", tries: 0, done: 0, rec: null };

  /* ---------- أدوات النطق ---------- */
  function norm(s) {
    s = String(s || "");
    s = s.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "");
    s = s.replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/[ىي]/g, "ي")
         .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "");
    s = s.replace(/[^\u0600-\u06FF\s]/g, " ");
    s = s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
    return s;
  }
  function lev(a, b) {
    var m = a.length, n = b.length, i, j, prev = [], cur = [], t;
    if (!m) return n;
    if (!n) return m;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        t = prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1);
        if (prev[j] + 1 < t) t = prev[j] + 1;
        if (cur[j - 1] + 1 < t) t = cur[j - 1] + 1;
        cur[j] = t;
      }
      for (j = 0; j <= n; j++) prev[j] = cur[j];
    }
    return prev[n];
  }
  function sim(a, b) {
    a = norm(a); b = norm(b);
    if (!a || !b) return 0;
    var d = lev(a, b), L = Math.max(a.length, b.length);
    return 1 - d / L;
  }
  function judge(r, word) {
    var L = norm(word || "").replace(/\s/g, "").length;
    var full = L <= 4 ? 0.96 : 0.85;   /* الكلمة القصيرة لازم تتقال بالظبط */
    var near = L <= 4 ? 0.82 : 0.62;
    if (r >= full) return { stars: 2, cls: "g", msg: "نطقك تمام! ⭐⭐" };
    if (r >= near) return { stars: 1, cls: "g", msg: "قريب جدًا ⭐ — جرّب تاني وخليها أوضح" };
    if (r >= 0.35) return { stars: 0, cls: "b", msg: "لسه محتاجة شغل. اسمعها الأول وبعدين قولها" };
    return { stars: 0, cls: "b", msg: "مسِعتش الكلمة صح. قرّب الموبايل وجرّب تاني" };
  }

  /* ---------- الكلمات ---------- */
  function pool() {
    var out = [], i, j;
    for (i = 0; i < D.decks.length; i++) {
      for (j = 0; j < D.decks[i].items.length; j++) {
        var it = D.decks[i].items[j];
        if (it && it.w && it.slug) out.push(it);
      }
    }
    return out;
  }
  function nextWord() {
    var p = pool(), c = null;
    for (var k = 0; k < 8; k++) {
      c = BK.pick(p);
      if (!PR.cur || c.slug !== PR.cur.slug) break;
    }
    PR.cur = c;
    PR.last = "";
    PR.tries = 0;
  }

  /* ---------- الصفحة ---------- */
  EXTRA.pronounce = function () {
    if (!PR.cur) nextWord();
    var h = BK.head("النطق", "#/games");
    if (!SR) {
      h += '<div class="big"><div style="font-size:72px">' + PR.cur.e + '</div><div class="nm">' + BK.esc(PR.cur.w) + '</div>' +
        '<div class="row"><button class="btn" data-act="play" data-slug="d-' + PR.cur.slug + '">🔊 اسمعها</button></div>' +
        '<div class="fb b" id="fb">المتصفح اللي معاك مش بيعرف يسمع الكلام، فمش هنقدر نقيّم النطق هنا.</div>' +
        '<p class="note">ده بيشتغل على كروم في أندرويد وسفاري في الآيفون. جرّب من متصفح تاني، أو استخدم «قول الكلمة» اللي بيسجّل صوتك وتسمعه.</p>' +
        '<div class="row" style="margin-top:10px"><button class="btn soft small" data-act="go" data-to="#/sayword">🎤 قول الكلمة (تسجيل)</button></div></div>';
      return h;
    }
    h += '<div class="big"><div style="font-size:72px">' + PR.cur.e + '</div><div class="nm">' + BK.esc(PR.cur.w) + "</div>" +
      '<div class="row"><button class="btn" data-act="play" data-slug="d-' + PR.cur.slug + '">🔊 اسمعها الأول</button>' +
      '<button class="btn alt" data-act="prsay">🎤 اتكلم</button></div>' +
      '<div class="fb" id="fb">' + (PR.last ? BK.esc(PR.last) : "دوس «اتكلم» وقول الكلمة.") + "</div>" +
      '<div class="row" style="margin-top:12px"><button class="btn soft small" data-act="prnext">كلمة تانية ›</button></div></div>';
    h += '<p class="note">السمع بيستخدم خدمة المتصفح نفسه، فممكن يحتاج نت. مفيش صوت بيتسجل عندنا ولا بيتبعت لسيرفر بتاعنا.</p>';
    return h;
  };

  function fb(text, cls) {
    var el = document.getElementById("fb");
    if (!el) return;
    el.className = "fb" + (cls ? " " + cls : "");
    el.innerHTML = text;
  }

  function score(alts) {
    var best = 0, bestTxt = "", i, r;
    for (i = 0; i < alts.length; i++) {
      r = sim(alts[i], PR.cur.w);
      if (r > best) { best = r; bestTxt = alts[i]; }
    }
    var j = judge(best, PR.cur.w);
    PR.last = "سمعت: " + bestTxt + " — " + j.msg;
    if (j.stars > 0) { BK.addStars(j.stars, "pronounce"); PR.done++; }
    fb(BK.esc("سمعت: " + bestTxt) + "<br>" + j.msg, j.cls);
    if (j.stars === 2) setTimeout(function () { nextWord(); BK.render(); }, 1600);
  }

  function say() {
    if (!SR || PR.busy) return;
    PR.busy = true;
    var rec;
    try { rec = new SR(); } catch (e) { PR.busy = false; fb("المتصفح مش عارف يشغّل السمع.", "b"); return; }
    PR.rec = rec;
    rec.lang = "ar-EG";
    rec.interimResults = false;
    rec.maxAlternatives = 4;
    rec.continuous = false;
    var finished = false;
    rec.onresult = function (e) {
      finished = true;
      var alts = [], i, j;
      for (i = 0; i < e.results.length; i++) {
        for (j = 0; j < e.results[i].length; j++) alts.push(e.results[i][j].transcript);
      }
      score(alts);
    };
    rec.onerror = function (e) {
      finished = true;
      var c = e && e.error;
      if (c === "not-allowed" || c === "service-not-allowed") fb("محتاجين إذن الميكروفون عشان نسمعك.", "b");
      else if (c === "no-speech") fb("مسِعتش حاجة. دوس تاني واتكلم.", "b");
      else if (c === "network") fb("السمع محتاج نت من المتصفح، والنت مش واصل.", "b");
      else fb("حصلت مشكلة في السمع. جرّب تاني.", "b");
    };
    rec.onend = function () {
      PR.busy = false;
      if (!finished) fb("مسِعتش حاجة. دوس تاني واتكلم قريب من الموبايل.", "b");
    };
    try { rec.start(); } catch (e) { PR.busy = false; fb("السمع مشتغلش. جرّب تاني.", "b"); return; }
    fb("بيسمع… قول «" + BK.esc(PR.cur.w) + "»");
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "prsay") say();
    else if (act === "prnext") { nextWord(); BK.render(); }
  });

  AFTER.games = function () {
    var box = BK.app.querySelector(".tiles");
    if (!box || box.getAttribute("data-pron")) return;
    box.setAttribute("data-pron", "1");
    box.innerHTML += '<button class="tile wide c5" data-act="go" data-to="#/pronounce"><span class="ic">🗣️</span><span><span class="tt">النطق</span><span class="ss">قول الكلمة ونقيس نطقك</span></span></button>';
  };

  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
  window.BK_PRON = { norm: norm, sim: sim, judge: judge, hasSR: !!SR, setWord: function (w, e, slug) { PR.cur = { w: w, e: e || "", slug: slug || "cat" }; } };
})();

if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
