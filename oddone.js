/* بستان — لعبة «إيه اللي مش زي التاني»: ٣ من نفس النوع وواحد مختلف. ES5 */
(function () {
  var BK = window.BK, D = BK.D;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};

  var OG = { i: 0, score: 0, opts: [], done: false, total: 8, hint: "" };

  function start() {
    OG = { i: 0, score: 0, opts: [], done: false, total: 8, hint: "" };
    next();
  }
  function next() {
    var decks = D.decks, a = BK.pick(decks), b = BK.pick(decks), guard = 0;
    while (b.id === a.id && guard++ < 20) b = BK.pick(decks);
    var same = BK.shuffle(a.items).slice(0, 3);
    var odd = BK.pick(b.items);
    var opts = [], i;
    for (i = 0; i < same.length; i++) opts.push({ e: same[i].e, w: same[i].w, odd: false });
    opts.push({ e: odd.e, w: odd.w, odd: true });
    OG.opts = BK.shuffle(opts);
    OG.hint = a.title;
  }

  EXTRA.odd = function () {
    if (!OG.opts.length) start();
    var h = BK.head("إيه اللي مش زي التاني", "#/games"), i;
    h += '<div class="q"><div class="qt">مين مش زي الباقي؟</div>' +
      '<div class="note" style="margin:0 0 10px">التلاتة التانيين كلهم ' + BK.esc(OG.hint) + '</div>' +
      '<div class="cards" style="grid-template-columns:1fr 1fr">';
    for (i = 0; i < OG.opts.length; i++) {
      h += '<button class="card" data-act="og" data-i="' + i + '"><span class="em">' + OG.opts[i].e + '</span><span class="tx">' + BK.esc(OG.opts[i].w) + '</span></button>';
    }
    h += '</div><div class="fb" id="fb">سؤال ' + BK.ar(OG.i + 1) + " من " + BK.ar(OG.total) + " · نجومك " + BK.ar(OG.score) + "</div></div>";
    return h;
  };

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    if (t.getAttribute("data-act") !== "og" || OG.done) return;
    var i = +t.getAttribute("data-i"), fb = document.getElementById("fb");
    if (OG.opts[i].odd) {
      t.className = "card good";
      OG.done = true; OG.score++; OG.i++;
      BK.addStars(1, "odd");
      if (fb) { fb.className = "fb g"; fb.innerHTML = "صح! ⭐"; }
      setTimeout(function () {
        OG.done = false;
        if (OG.i >= OG.total) {
          BK.app.innerHTML = BK.head("إيه اللي مش زي التاني", "#/games") +
            '<div class="q"><div class="qt">🎉 خلصت! خدت ' + BK.ar(OG.score) + ' نجوم</div><div class="row">' +
            '<button class="btn" data-act="ogagain">العب تاني</button>' +
            '<button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        } else { next(); BK.render(); }
      }, 800);
    } else {
      t.className = "card bad";
      if (fb) { fb.className = "fb b"; fb.innerHTML = "ده من نفس النوع. دور على اللي مختلف"; }
    }
  });
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    if (t.getAttribute("data-act") !== "ogagain") return;
    start(); BK.render();
  });

  AFTER.games = function () {
    var box = BK.app.querySelector(".tiles");
    if (!box || box.getAttribute("data-og")) return;
    box.setAttribute("data-og", "1");
    box.innerHTML += '<button class="tile wide c4" data-act="go" data-to="#/odd"><span class="ic">🧠</span><span><span class="tt">مين مش زي الباقي</span><span class="ss">٨ أسئلة</span></span></button>';
  };

  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
})();

if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
