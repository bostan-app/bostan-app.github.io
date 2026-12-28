/* بستان — لعبة «أول الحرف»: أي كلمة تبدأ بالحرف ده؟ ES5 */
(function () {
  var BK = window.BK, D = BK.D;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};

  var LG = { i: 0, score: 0, letter: null, opts: [], done: false, total: 10 };

  function base(ch) {
    ch = String(ch || "").charAt(0);
    ch = ch.replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
    if ("أإآٱ".indexOf(ch) >= 0) return "ا";
    if (ch === "ة") return "ه";
    if (ch === "ى") return "ي";
    return ch;
  }
  function clean(w) {
    return String(w || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED]/g, "");
  }
  function lettersWithWords() {
    var out = [], i;
    for (i = 0; i < D.letters.length; i++) {
      if (D.letters[i].words && D.letters[i].words.length) out.push(D.letters[i]);
    }
    return out;
  }
  function next() {
    var pool = lettersWithWords();
    var L = BK.pick(pool), tries = 0;
    while (LG.letter && L.slug === LG.letter.slug && tries++ < 6) L = BK.pick(pool);
    var correct = BK.pick(L.words);
    var opts = [{ w: correct[0], e: correct[1], ok: true }];
    var guard = 0;
    while (opts.length < 4 && guard++ < 200) {
      var other = BK.pick(pool);
      if (base(other.l) === base(L.l)) continue;
      var w = BK.pick(other.words);
      if (base(w[0]) === base(L.l)) continue;
      var dup = false, k;
      for (k = 0; k < opts.length; k++) if (opts[k].w === w[0]) dup = true;
      if (dup) continue;
      opts.push({ w: w[0], e: w[1], ok: false });
    }
    LG.letter = L;
    LG.opts = BK.shuffle(opts);
  }

  EXTRA["letter-game"] = function () {
    if (!LG.opts.length) next();
    var h = BK.head("أول الحرف", "#/games");
    h += '<div class="q"><div class="qt">أي كلمة تبدأ بحرف «' + LG.letter.l + '»؟</div>' +
      '<div style="font-size:64px;font-weight:800;color:#6d28d9;line-height:1.1">' + LG.letter.l + '</div>' +
      '<div class="row" style="margin-top:8px"><button class="btn soft small" data-act="play" data-slug="l-' + LG.letter.slug + '-name">🔊 اسمع الحرف</button></div>' +
      '<div class="cards" style="margin-top:12px;grid-template-columns:1fr 1fr">';
    for (var i = 0; i < LG.opts.length; i++) {
      h += '<button class="card" data-act="lg" data-i="' + i + '"><span class="em">' + LG.opts[i].e + '</span><span class="tx">' + BK.esc(clean(LG.opts[i].w)) + '</span></button>';
    }
    h += '</div><div class="fb" id="fb">سؤال ' + BK.ar(LG.i + 1) + " من " + BK.ar(LG.total) + " · نجومك " + BK.ar(LG.score) + '</div></div>';
    return h;
  };

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    if (t.getAttribute("data-act") !== "lg") return;
    if (LG.done) return;
    var i = +t.getAttribute("data-i"), fb = document.getElementById("fb");
    if (LG.opts[i].ok) {
      t.className = "card good";
      LG.done = true; LG.score++; LG.i++;
      BK.addStars(1, "letters");
      if (fb) { fb.className = "fb g"; fb.innerHTML = "صح! ⭐"; }
      setTimeout(function () {
        LG.done = false;
        if (LG.i >= LG.total) {
          BK.app.innerHTML = BK.head("أول الحرف", "#/games") +
            '<div class="q"><div class="qt">🎉 خلصت! خدت ' + BK.ar(LG.score) + ' نجوم</div><div class="row">' +
            '<button class="btn" data-act="lgagain">العب تاني</button>' +
            '<button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        } else { next(); BK.render(); }
      }, 800);
    } else {
      t.className = "card bad";
      if (fb) { fb.className = "fb b"; fb.innerHTML = "الكلمة دي بتبدأ بحرف تاني، جرّب تاني"; }
    }
  });
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    if (t.getAttribute("data-act") !== "lgagain") return;
    LG.i = 0; LG.score = 0; LG.opts = []; LG.done = false;
    next(); BK.render();
  });

  AFTER.games = function () {
    var box = BK.app.querySelector(".tiles");
    if (!box || box.getAttribute("data-lg")) return;
    box.setAttribute("data-lg", "1");
    box.innerHTML += '<button class="tile wide c3" data-act="go" data-to="#/letter-game"><span class="ic">🔤</span><span><span class="tt">أول الحرف</span><span class="ss">أي كلمة تبدأ بالحرف؟</span></span></button>';
  };

  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
})();

if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
