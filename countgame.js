/* بستان — لعبة «عُدّ معايا»: عدّ الصور واختار الرقم. ES5 */
(function () {
  var BK = window.BK;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};

  var CG = { i: 0, score: 0, n: 0, emoji: "", opts: [], done: false, total: 8, level: 1 };
  var EMO = ["🍎", "🐟", "⭐", "🌻", "🎈", "🍌", "🐤", "🚗", "🧸", "🍓"];

  function start(level) {
    CG = { i: 0, score: 0, n: 0, emoji: "", opts: [], done: false, total: 8, level: +level || 1 };
    next();
  }
  function next() {
    var lo = CG.level === 1 ? 1 : CG.level === 2 ? 6 : 11;
    var hi = CG.level === 1 ? 5 : CG.level === 2 ? 10 : 20;
    var n = lo + Math.floor(Math.random() * (hi - lo + 1));
    var opts = [n], guard = 0;
    while (opts.length < 4 && guard++ < 200) {
      var c = lo + Math.floor(Math.random() * (hi - lo + 1));
      if (opts.indexOf(c) < 0) opts.push(c);
    }
    CG.n = n; CG.emoji = BK.pick(EMO); CG.opts = BK.shuffle(opts);
  }

  EXTRA.count = function (p) {
    var lvl = +(p && p[1]) || 1;
    if (!CG.opts.length || CG.level !== lvl) start(lvl);
    var h = BK.head("عُدّ معايا — مستوى " + BK.ar(CG.level), "#/games"), i, row = "";
    h += '<div class="q"><div class="qt">كام واحد؟</div><div class="cnt">';
    for (i = 0; i < CG.n; i++) row += CG.emoji;
    h += '<div style="font-size:38px;line-height:1.45;word-break:break-all;letter-spacing:2px">' + row + '</div></div><div class="opts">';
    for (i = 0; i < CG.opts.length; i++) h += '<button class="opt" data-act="cg" data-i="' + i + '">' + BK.ar(CG.opts[i]) + "</button>";
    h += '</div><div class="fb" id="fb">سؤال ' + BK.ar(CG.i + 1) + " من " + BK.ar(CG.total) + " · نجومك " + BK.ar(CG.score) + "</div></div>";
    return h;
  };

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "cg") {
      if (CG.done) return;
      var i = +t.getAttribute("data-i"), fb = document.getElementById("fb");
      if (CG.opts[i] === CG.n) {
        t.className = "opt good";
        CG.done = true; CG.score++; CG.i++;
        BK.addStars(1, "count");
        if (fb) { fb.className = "fb g"; fb.innerHTML = "صح! ⭐"; }
        setTimeout(function () {
          CG.done = false;
          if (CG.i >= CG.total) {
            BK.app.innerHTML = BK.head("عُدّ معايا", "#/games") +
              '<div class="q"><div class="qt">🎉 خلصت! خدت ' + BK.ar(CG.score) + ' نجوم</div><div class="row">' +
              '<button class="btn" data-act="cgagain">العب تاني</button>' +
              '<button class="btn soft" data-act="go" data-to="#/count/' + (CG.level < 3 ? (CG.level + 1) : 1) + '">مستوى تاني ›</button></div></div>';
          } else { next(); BK.render(); }
        }, 800);
      } else {
        t.className = "opt bad";
        if (fb) { fb.className = "fb b"; fb.innerHTML = "عدّهم تاني، وجرّب"; }
      }
    } else if (act === "cgagain") {
      start(CG.level); BK.render();
    }
  });

  AFTER.games = function () {
    var box = BK.app.querySelector(".tiles");
    if (!box || box.getAttribute("data-cg")) return;
    box.setAttribute("data-cg", "1");
    box.innerHTML += '<button class="tile wide c2" data-act="go" data-to="#/count/1"><span class="ic">🔢</span><span><span class="tt">عُدّ معايا</span><span class="ss">٣ مستويات</span></span></button>';
  };

  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
})();

if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
