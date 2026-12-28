/* بستان — «أنا أبرمج»: لعب برمجة بالعربي بخمس أوامر. ES5 */
(function () {
  var BK = window.BK, D = BK.D;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};

  var KEY = "bostan.prog.v1", BKEY = "bostan.prog.backup";
  var PG = { running: false, timer: null, ops: [], k: 0, picker: "", saved: "" };

  var WORDS = ["أهلاً", "أنا بطل", "أنا مبسوط", "أنا جعان", "أحبك يا ماما", "أحبك يا بابا",
    "عايز ألعب", "خلّصت!", "شكراً", "صباح الخير", "تصبح على خير", "أنا في البيت"];

  var EXAMPLES = [
    { id: "hello", name: "سلّم عليّا", code: 'اكتب "أهلاً يا صاحبي!"\nاكتب السطر\nاكتب "أنا بستان، وبتعلّم معاك"\nصوت "قطة"' },
    { id: "count", name: "عدّ من ١ لـ١٠", code: 'اكتب "١"\nانتظر ١\nاكتب "٢"\nانتظر ١\nاكتب "٣"\nانتظر ١\nاكتب "٤"\nانتظر ١\nاكتب "٥"\nانتظر ١\nاكتب "٦"\nانتظر ١\nاكتب "٧"\nانتظر ١\nاكتب "٨"\nانتظر ١\nاكتب "٩"\nانتظر ١\nاكتب "١٠"\nاكتب السطر\nاكتب "خلصنا! ⭐"' },
    { id: "story", name: "حكايتي", code: 'صورة "قطة"\nاكتب السطر\nاكتب "القطة قاعدة في البيت"\nصوت "قطة"\nانتظر ١\nاكتب السطر\nاكتب "وبتشرب اللبن"\nصوت "لبن"' }
  ];

  /* ---------- الصور والأصوات من محتوى بستان نفسه ---------- */
  function pictures() {
    var out = [], i, j;
    for (i = 0; i < D.decks.length; i++) {
      for (j = 0; j < D.decks[i].items.length; j++) {
        out.push({ name: D.decks[i].items[j].w, emoji: D.decks[i].items[j].e });
      }
    }
    return out;
  }
  function sounds() {
    var out = [], i, j;
    for (i = 0; i < D.decks.length; i++) {
      for (j = 0; j < D.decks[i].items.length; j++) {
        out.push({ name: D.decks[i].items[j].w, slug: "d-" + D.decks[i].items[j].slug });
      }
    }
    for (i = 0; i < 10 && i < D.numbers.length; i++) out.push({ name: D.numbers[i].w, slug: "n-" + i });
    var aac = D.aac || [];
    for (i = 0; i < aac.length; i++) {
      for (j = 0; j < aac[i].items.length; j++) {
        out.push({ name: aac[i].items[j].w, slug: "w-" + aac[i].items[j].slug });
      }
    }
    return out;
  }
  function norm(s) {
    s = String(s || "").replace(/[\u0610-\u061A\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, "");
    s = s.replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/[ىي]/g, "ي");
    return s.replace(/\s+/g, " ").replace(/^\s+|\s+$/g, "");
  }
  function findPic(name) {
    var p = pictures(), i, n = norm(name);
    for (i = 0; i < p.length; i++) if (norm(p[i].name) === n) return p[i];
    return null;
  }
  function findSound(name) {
    var p = sounds(), i, n = norm(name);
    for (i = 0; i < p.length; i++) if (norm(p[i].name) === n) return p[i];
    return null;
  }

  /* ---------- قراءة البرنامج ---------- */
  function digits(s) {
    var map = "٠١٢٣٤٥٦٧٨٩", out = "", i, c;
    for (i = 0; i < s.length; i++) {
      c = s.charAt(i);
      var k = map.indexOf(c);
      out += k >= 0 ? String(k) : c;
    }
    return out;
  }
  function parse(code) {
    var lines = String(code || "").split("\n"), ops = [], i, t;
    for (i = 0; i < lines.length; i++) {
      t = lines[i].replace(/^\s+|\s+$/g, "");
      if (!t) continue;
      var m;
      if ((m = t.match(/^اكتب\s+"(.+)"$/))) { ops.push({ type: "text", v: m[1] }); continue; }
      if (/^اكتب\s+السطر$/.test(t)) { ops.push({ type: "line" }); continue; }
      if ((m = t.match(/^صورة\s+"(.+)"$/))) { ops.push({ type: "pic", v: m[1] }); continue; }
      if ((m = t.match(/^صوت\s+"(.+)"$/))) { ops.push({ type: "sound", v: m[1] }); continue; }
      if ((m = t.match(/^انتظر\s+([٠-٩0-9]+)$/))) { ops.push({ type: "wait", v: +digits(m[1]) }); continue; }
      return { err: "السطر " + BK.ar(i + 1) + ": مش فاهم الجملة دي. دوس على زرار من فوق واكتبها بيه، وبرنامجك زي ما هو." };
    }
    return { ops: ops };
  }

  /* ---------- الشاشة ---------- */
  EXTRA.code = function () {
    var h = BK.head("أنا أبرمج", "#/");
    h += '<p class="note" style="margin:0 0 10px;text-align:right">اكتب برنامجك بخمس أوامر بس، ودوس «شغّل». مش لازم تكتب بإيدك — دوس على الأزرار.</p>';
    h += '<div class="pgbar">' +
      '<button class="pgb" data-act="pgins" data-ins="text">✏️ اكتب "نص"</button>' +
      '<button class="pgb" data-act="pgins" data-ins="line">↵ اكتب السطر</button>' +
      '<button class="pgb" data-act="pgpick" data-ins="pic">🖼️ صورة "..."</button>' +
      '<button class="pgb" data-act="pgpick" data-ins="sound">🔊 صوت "..."</button>' +
      '<button class="pgb" data-act="pgins" data-ins="wait">⏳ انتظر ٢</button>' +
      "</div>";
    h += '<textarea id="pgcode" class="pgcode" spellcheck="false" dir="rtl"></textarea>';
    h += '<div class="row" style="margin-top:10px">' +
      '<button class="btn pgrun" data-act="pgrun">▶️ شغّل</button>' +
      '<button class="btn soft" data-act="pgclear">🧽 امسح الشغل</button>' +
      '<button class="btn soft" data-act="pgreset">↩️ ابدأ برنامج جديد</button>' +
      "</div>";
    h += '<div class="pgex" id="pgex">' +
      '<div class="note" style="text-align:right;margin:0 0 6px">جرّب مثال جاهز:</div>' +
      '<div class="row">';
    for (var i = 0; i < EXAMPLES.length; i++) {
      h += '<button class="btn soft small" data-act="pgex" data-i="' + i + '">' + BK.esc(EXAMPLES[i].name) + "</button>";
    }
    h += "</div></div>";
    h += '<div class="pgout" id="pgout"><div class="note">مكان النتيجة… هتلاقي اللي كتبته بيظهر هنا لما تدوس شغّل.</div></div>';
    h += '<div class="fb" id="pgfb"></div>';
    h += '<div id="pgpickbox"></div>';
    return h;
  };

  function el(id) { return document.getElementById(id); }
  function save() {
    var t = el("pgcode");
    if (!t) return;
    try { localStorage.setItem(KEY, t.value); } catch (e) {}
  }
  function load() {
    var t = el("pgcode");
    if (!t) return;
    var v = "";
    try { v = localStorage.getItem(KEY) || ""; } catch (e) {}
    if (!v) v = EXAMPLES[0].code;
    t.value = v;
  }

  /* ---------- الأزرار ---------- */
  function insert(kind) {
    var t = el("pgcode");
    if (!t) return;
    var txt = "";
    if (kind === "text") txt = 'اكتب ""';
    else if (kind === "line") txt = "اكتب السطر";
    else if (kind === "wait") txt = "انتظر ٢";
    var v = t.value;
    if (v && v.charAt(v.length - 1) !== "\n") v += "\n";
    t.value = v + txt;
    t.focus();
    if (kind === "text") {
      var pos = t.value.length - 1;
      try { t.setSelectionRange(pos, pos); } catch (e) {}
    }
    save();
  }
  function insertNamed(kind, name) {
    var t = el("pgcode");
    if (!t) return;
    var v = t.value;
    if (v && v.charAt(v.length - 1) !== "\n") v += "\n";
    var pre = kind === "pic" ? 'صورة "' : kind === "sound" ? 'صوت "' : 'اكتب "';
    t.value = v + pre + name + '"';
    save();
    closePicker();
  }

  function picker(kind) {
    var box = el("pgpickbox");
    if (!box) return;
    if (PG.picker === kind) { closePicker(); return; }
    PG.picker = kind;
    var list = kind === "pic" ? pictures() : kind === "text" ? WORDS : sounds();
    var head2 = kind === "pic" ? "اختار الصورة:" : kind === "text" ? "اختار الكلام:" : "اختار الصوت:";
    var h = '<div class="pgpick"><div class="note" style="text-align:right;margin:0 0 6px">' + head2 + '</div><div class="pggrid">';
    for (var i = 0; i < list.length; i++) {
      var nm = kind === "text" ? list[i] : list[i].name;
      h += '<button class="pgitem" data-act="pgnamed" data-kind="' + kind + '" data-name="' + BK.esc(nm) + '">' +
        (kind === "pic" ? '<span class="e">' + list[i].emoji + "</span>" : kind === "text" ? "" : "🔊") +
        '<span class="t">' + BK.esc(nm) + "</span></button>";
    }
    h += "</div></div>";
    box.innerHTML = h;
  }
  function closePicker() { var box = el("pgpickbox"); if (box) box.innerHTML = ""; PG.picker = ""; }

  /* ---------- التشغيل ---------- */
  function out() { return el("pgout"); }
  function append(html) {
    var o = out();
    if (!o) return;
    if (!o.getAttribute("data-on")) { o.innerHTML = ""; o.setAttribute("data-on", "1"); }
    var d = document.createElement("div");
    d.className = "pgline";
    d.innerHTML = html;
    o.appendChild(d);
    o.scrollTop = o.scrollHeight;
  }
  function newline() {
    var o = out();
    if (!o) return;
    var d = document.createElement("div");
    d.className = "pgbr";
    o.appendChild(d);
  }
  function fb(msg, cls) {
    var f = el("pgfb");
    if (!f) return;
    f.className = "fb" + (cls ? " " + cls : "");
    f.innerHTML = msg || "";
  }

  function stop() {
    if (PG.timer) { clearTimeout(PG.timer); PG.timer = null; }
    PG.running = false;
    var b = document.querySelector("[data-act=pgrun]");
    if (b) b.innerHTML = "▶️ شغّل";
  }

  function run() {
    var t = el("pgcode");
    if (!t) return;
    if (PG.running) { stop(); fb("وقفت التشغيل. برنامجك زي ما هو.", ""); return; }
    save();
    var p = parse(t.value);
    if (p.err) { fb(p.err, "b"); return; }
    if (!p.ops.length) { fb("لسه مفيش أوامر. دوس على زرار من فوق.", "b"); return; }
    var o = out();
    if (o) { o.innerHTML = ""; o.setAttribute("data-on", "1"); }
    fb("");
    PG.ops = p.ops; PG.k = 0; PG.running = true;
    var b = document.querySelector("[data-act=pgrun]");
    if (b) b.innerHTML = "⏹️ وقّف";
    step();
  }

  function step() {
    if (!PG.running) return;
    if (PG.k >= PG.ops.length) { stop(); fb("خلص البرنامج ⭐", "g"); return; }
    var op = PG.ops[PG.k++], wait = 320;
    if (op.type === "text") { append('<span class="pgt">' + BK.esc(op.v) + "</span>"); }
    else if (op.type === "line") { newline(); wait = 120; }
    else if (op.type === "pic") {
      var pic = findPic(op.v);
      if (!pic) { stop(); fb("مفيش صورة اسمها «" + BK.esc(op.v) + "». دوس على زرار «صورة» واختار واحدة.", "b"); return; }
      append('<span class="pgp">' + pic.emoji + "</span>");
    }
    else if (op.type === "sound") {
      var s = findSound(op.v);
      if (!s) { stop(); fb("مفيش صوت اسمه «" + BK.esc(op.v) + "». دوس على زرار «صوت» واختار واحد.", "b"); return; }
      BK.play(s.slug);
    }
    else if (op.type === "wait") { wait = Math.max(0, Math.min(10, op.v)) * 1000; }
    PG.timer = setTimeout(step, wait);
  }

  /* ---------- الأحداث ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "pgins") {
      if (t.getAttribute("data-ins") === "text") picker("text");
      else insert(t.getAttribute("data-ins"));
    }
    else if (act === "pgpick") { picker(t.getAttribute("data-ins")); }
    else if (act === "pgnamed") { insertNamed(t.getAttribute("data-kind"), t.getAttribute("data-name")); }
    else if (act === "pgrun") { run(); }
    else if (act === "pgclear") {
      var o = out(); if (o) { o.innerHTML = '<div class="note">امسحنا النتيجة. برنامجك زي ما هو.</div>'; }
      fb("");
    }
    else if (act === "pgreset") {
      var c = el("pgcode");
      if (c) { try { localStorage.setItem(BKEY, c.value); } catch (e) {} c.value = ""; save(); }
      fb("برنامج جديد. برنامجك القديم محفوظ، وتقدر ترجّعه من «رجّع اللي كتبته».", "");
      showRestore();
    }
    else if (act === "pgex") {
      var c2 = el("pgcode"), i = +t.getAttribute("data-i");
      if (c2) {
        if (c2.value) { try { localStorage.setItem(BKEY, c2.value); } catch (e) {} }
        c2.value = EXAMPLES[i].code; save();
      }
      fb("فتحنا مثال «" + BK.esc(EXAMPLES[i].name) + "». تقدر تغيّره زي ما تحب.", "g");
      showRestore();
    }
    else if (act === "pgrestore") {
      var c3 = el("pgcode"), b = "";
      try { b = localStorage.getItem(BKEY) || ""; } catch (e) {}
      if (c3 && b) { c3.value = b; save(); fb("رجّعنا اللي كنت كتبته.", "g"); }
      else fb("مفيش حاجة محفوظة ترجّعها.", "b");
    }
  });

  function showRestore() {
    var box = el("pgex");
    if (!box || box.getAttribute("data-r")) return;
    box.setAttribute("data-r", "1");
    box.innerHTML += '<div class="row" style="margin-top:8px"><button class="btn soft small" data-act="pgrestore">↩️ رجّع اللي كتبته</button></div>';
  }

  AFTER.code = function () {
    load();
    var t = el("pgcode");
    if (t) {
      t.addEventListener("input", save);
      t.addEventListener("change", save);
    }
  };

  AFTER[""] = function () {
    var box = BK.app.querySelector(".secs");
    if (!box || box.getAttribute("data-code")) return;
    box.setAttribute("data-code", "1");
    box.innerHTML += '<button class="sec c5" data-act="go" data-to="#/code"><span class="ic">⌨️</span><span class="tx"><b>أنا أبرمج</b><i>اكتب برنامجك بخمس أوامر</i></span><span class="ch">‹</span></button>';
  };

  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
})();

if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
