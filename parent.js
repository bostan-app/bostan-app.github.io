/* بستان — لوحة ولي الأمر بدون سيرفر: كود ولينك فيه صورة التقدم + ملف للتصدير والاستيراد. ES5 */
(function () {
  var BK = window.BK, D = BK.D;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};

  /* ---------- تخزين النشاط على الجهاز ---------- */
  var SK = "bostan.seen.v1";
  var SEEN = {};
  try {
    var raw = localStorage.getItem(SK);
    if (raw) { var q = JSON.parse(raw); if (q && typeof q === "object") SEEN = q; }
  } catch (e) {}
  function saveSeen() { try { localStorage.setItem(SK, JSON.stringify(SEEN)); } catch (e) {} }

  var NK = "bostan.name.v1";
  var KID = "";
  try { KID = localStorage.getItem(NK) || ""; } catch (e) {}
  function saveKid() { try { localStorage.setItem(NK, KID); } catch (e) {} }

  var SECTIONS = ["letters", "english", "numbers", "ennum", "stories", "prophets", "games", "art", "islam", "talk", "explore"];
  var SECNAME = {
    letters: "حروفي العربية", english: "الحروف الإنجليزية", numbers: "الأرقام والحساب",
    ennum: "أرقام إنجليزي", stories: "حكايات مسموعة", prophets: "حكايات الأنبياء",
    games: "الألعاب", art: "استوديو الفنون", islam: "إسلامياتي", talk: "التواصل والتعبير",
    explore: "مستكشف بستان"
  };
  var GAMES = ["memory", "listen", "missing", "math", "tables", "match", "sort", "sayword", "pronounce", "trace", "cbn", "explore"];
  var GNAME = {
    memory: "لعبة الذاكرة", listen: "استمع واختر", missing: "ما الناقص", math: "جمع وطرح",
    tables: "جدول الضرب", match: "المطابقة", sort: "التصنيف", sayword: "قول الكلمة",
    pronounce: "النطق", trace: "تتبّع الحروف", cbn: "لوّن بالأرقام", explore: "مستكشف بستان"
  };

  function mark(sec, key) {
    var m = SEEN[sec] || (SEEN[sec] = {});
    if (m[key]) return;
    var n = 0, k;
    for (k in m) if (m.hasOwnProperty(k)) n++;
    if (n >= 400) return;
    m[key] = 1;
    saveSeen();
  }
  function record(p) {
    var a = p[0], id = p[1] || "";
    if (a === "letter" && id) mark("letters", id);
    else if (a === "en" && id) mark("english", id);
    else if (a === "number" && id) mark("numbers", id);
    else if (a === "ennum" && id) mark("ennum", id);
    else if (a === "story" && id) mark("stories", id);
    else if (a === "prophet" && id) mark("prophets", id);
    else if (a === "quran" && id) mark("islam", id);
    else if (a === "aac" && id) mark("talk", id);
    else if (a === "memory" || a === "listen" || a === "missing" || a === "math" || a === "tables" ||
             a === "match" || a === "sort" || a === "sayword" || a === "pronounce") mark("games", a);
    else if (a === "draw" || a === "cbn" || a === "shapes") mark("art", a);
    else if (a === "explore") mark("explore", "explore");
  }

  /* ---------- صورة التقدم ---------- */
  function pad2(n) { return n < 10 ? "0" + n : "" + n; }
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }
  function secCounts() {
    var out = {}, i, k, n;
    for (i = 0; i < SECTIONS.length; i++) {
      var m = SEEN[SECTIONS[i]] || {};
      n = 0;
      for (k in m) if (m.hasOwnProperty(k)) n++;
      out[SECTIONS[i]] = n;
    }
    return out;
  }
  function totalActivities(c) {
    var n = 0, i;
    for (i = 0; i < SECTIONS.length; i++) n += (c[SECTIONS[i]] || 0);
    return n;
  }
  function snapshot() {
    var S = BK.stars(), by = S.by || {}, gs = {}, i, det = {}, k;
    for (i = 0; i < GAMES.length; i++) gs[GAMES[i]] = by[GAMES[i]] || 0;
    var keep = ["letters", "english", "numbers", "stories", "prophets", "islam"];
    for (i = 0; i < keep.length; i++) {
      var m = SEEN[keep[i]] || {}, arr = [];
      for (k in m) if (m.hasOwnProperty(k)) { arr.push(k); if (arr.length >= 40) break; }
      if (arr.length) det[keep[i]] = arr;
    }
    return { v: 1, n: KID, t: S.total || 0, d: todayStr(), sec: secCounts(), gs: gs, det: det };
  }

  /* ---------- الترميز ---------- */
  function b36(n) { return (n || 0).toString(36); }
  function un36(s) { var n = parseInt(s, 36); return isNaN(n) ? 0 : n; }
  function makeCode(s) {
    var out = ["BST1", b36(s.t)], i;
    for (i = 0; i < SECTIONS.length; i++) out.push(b36(s.sec[SECTIONS[i]]));
    for (i = 0; i < GAMES.length; i++) out.push(b36(s.gs[GAMES[i]]));
    return out.join(".");
  }
  function parseCode(txt) {
    txt = String(txt || "").replace(/\s+/g, "");
    if (txt.indexOf("BST1.") !== 0) return null;
    var a = txt.split("."), s = { v: 1, n: "", t: un36(a[1]), d: "", sec: {}, gs: {}, det: {} }, i;
    for (i = 0; i < SECTIONS.length; i++) s.sec[SECTIONS[i]] = un36(a[2 + i]);
    for (i = 0; i < GAMES.length; i++) s.gs[GAMES[i]] = un36(a[2 + SECTIONS.length + i]);
    return s;
  }
  function b64e(str) {
    try {
      return btoa(unescape(encodeURIComponent(str))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    } catch (e) { return ""; }
  }
  function b64d(str) {
    var s = String(str).replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    return decodeURIComponent(escape(atob(s)));
  }
  function linkFor(s) {
    var base = location.href.split("#")[0];
    return base + "#/report/" + b64e(JSON.stringify(s));
  }

  /* ---------- أسماء العناصر ---------- */
  function label(sec, key) {
    var i;
    if (sec === "letters") {
      for (i = 0; i < D.letters.length; i++) if (D.letters[i].slug === key) return "حرف " + D.letters[i].name;
    } else if (sec === "english") {
      return "حرف " + String(key).toUpperCase();
    } else if (sec === "numbers") {
      return "رقم " + BK.ar(key);
    } else if (sec === "stories") {
      for (i = 0; i < D.stories.length; i++) if (String(D.stories[i].id) === String(key)) return D.stories[i].title;
    } else if (sec === "prophets") {
      for (i = 0; i < D.prophets.length; i++) if (String(D.prophets[i].id) === String(key)) return D.prophets[i].title;
    } else if (sec === "islam") {
      for (i = 0; i < D.quran.length; i++) if (String(D.quran[i].id) === String(key)) return "سورة " + D.quran[i].title;
    }
    return key;
  }

  /* ---------- صفحة ولي الأمر ---------- */
  EXTRA.parent = function () {
    var s = snapshot(), c = s.sec, n = totalActivities(c);
    var h = BK.head("لوحة ولي الأمر", "#/stars");
    h += '<p class="note" style="margin:0 0 12px;text-align:right">التقدم محفوظ على الجهاز ده لوحده. مفيش سيرفر ومفيش حساب: بنعمل كود أو لينك فيه صورة التقدم، وتفتحه على أي متصفح وتشوف اللي الطفل عمله.</p>';
    h += '<div class="stat"><div class="kpi"><div><b>' + BK.ar(s.t) + '</b><span>نجمة</span></div><div><b>' + BK.ar(n) + '</b><span>نشاط اتفتح</span></div></div></div>';
    h += '<div class="stat"><label style="font-weight:800;display:block;margin-bottom:6px">اسم الطفل (اختياري)</label>' +
      '<div class="row" style="justify-content:stretch"><input id="kidname" class="inp" type="text" value="' + BK.esc(KID) + '" placeholder="مثال: يوسف"><button class="btn small" data-act="psave">حفظ</button></div></div>';
    h += '<div class="row" style="margin-top:14px"><button class="btn" data-act="pmake" style="width:100%">📋 اعمل كود ولينك</button></div>';
    h += '<div id="pout"></div>';
    h += '<div class="row" style="margin-top:14px"><button class="btn soft" data-act="pexport">💾 نزّل ملف التقدم</button><button class="btn soft" data-act="pimport">📂 افتح ملف تقدم</button></div>';
    h += '<input id="pfile" type="file" accept=".json,application/json" style="display:none">';
    h += '<p class="note">الكود قصير وممكن تكتبه بإيدك. اللينك فيه تفاصيل أكتر. الملف عشان تحتفظ بنسخة أو تنقل التقدم لجهاز تاني.</p>';
    return h;
  };

  function showOut() {
    var s = snapshot(), code = makeCode(s), link = linkFor(s), box = document.getElementById("pout");
    if (!box) return;
    box.innerHTML =
      '<div class="stat" style="margin-top:12px"><b>الكود</b><div class="codebox" id="pcode">' + BK.esc(code) + '</div>' +
      '<div class="row"><button class="btn small" data-act="pcopycode">📋 انسخ الكود</button></div>' +
      '<b style="display:block;margin-top:12px">اللينك</b><div class="codebox" id="plink">' + BK.esc(link) + '</div>' +
      '<div class="row"><button class="btn small" data-act="pcopylink">📋 انسخ اللينك</button>' +
      '<button class="btn soft small" data-act="popen">👀 افتحه</button></div>' +
      '<p class="note" style="margin-top:8px">ابعت الكود أو اللينك لولي الأمر. أي حد عنده اللينك بيشوف التقدم، فخليه في العيلة.</p></div>';
    var p = document.getElementById("pout");
    if (p && p.scrollIntoView) p.scrollIntoView({ block: "nearest" });
  }

  function copyText(id, btn) {
    var el = document.getElementById(id);
    if (!el) return;
    var txt = el.innerText || el.textContent || "";
    function ok() { if (btn) { var o = btn.innerHTML; btn.innerHTML = "✓ اتنسخ"; setTimeout(function () { btn.innerHTML = o; }, 1200); } }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(ok)["catch"](function () { legacy(txt, ok); });
    } else legacy(txt, ok);
  }
  function legacy(txt, ok) {
    var t = document.createElement("textarea");
    t.value = txt; t.style.position = "fixed"; t.style.opacity = "0";
    document.body.appendChild(t); t.select();
    try { document.execCommand("copy"); ok(); } catch (e) {}
    document.body.removeChild(t);
  }

  function exportFile() {
    var s = snapshot(), seen = SEEN;
    var data = { app: "bostan", kind: "progress", at: new Date().toISOString(), snap: s, seen: seen };
    var blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "bostan-progress-" + todayStr() + ".json";
    document.body.appendChild(a); a.click();
    setTimeout(function () { document.body.removeChild(a); URL.revokeObjectURL(url); }, 800);
  }

  function importFile(file) {
    var fr = new FileReader();
    fr.onload = function () {
      var data = null;
      try { data = JSON.parse(String(fr.result)); } catch (e) {}
      if (!data || !data.snap) { alert("الملف ده مش ملف تقدم بستان."); return; }
      if (!confirm("هنستبدل النجوم والنشاط اللي على الجهاز باللي في الملف. تمام؟")) return;
      var S = BK.stars();
      S.total = data.snap.t || 0;
      S.by = data.snap.gs ? mapBack(data.snap.gs) : {};
      BK.saveStars();
      SEEN = data.seen || {};
      saveSeen();
      if (data.snap.n) { KID = data.snap.n; saveKid(); }
      BK.render();
      alert("اتفتح الملف. النجوم: " + S.total);
    };
    fr.readAsText(file);
  }
  function mapBack(gs) {
    var out = {}, k;
    for (k in gs) if (gs.hasOwnProperty(k)) out[k] = gs[k];
    return out;
  }

  /* ---------- صفحة التقرير لولي الأمر ---------- */
  EXTRA.report = function (p) {
    var arg = "";
    try { arg = decodeURIComponent(p[1] || ""); } catch (e) { arg = p[1] || ""; }
    var s = null;
    if (arg.indexOf("BST1.") === 0) s = parseCode(arg);
    else if (arg) { try { s = JSON.parse(b64d(arg)); } catch (e) { s = null; } }
    var title = s && s.n ? "تقدم " + s.n : "تقدم الطفل";
    var h = BK.head(title, "#/parent");
    if (!s) return h + '<p class="empty">الكود مش مفهوم. اتأكد إنك نسخت اللينك كله.</p>';
    var c = s.sec || {}, i, n = totalActivities(c);
    h += '<div class="stat"><div class="kpi"><div><b>' + BK.ar(s.t || 0) + '</b><span>نجمة</span></div><div><b>' + BK.ar(n) + '</b><span>نشاط اتفتح</span></div></div>' +
      (s.d ? '<div class="note" style="margin:6px 0 0">صورة من يوم ' + BK.esc(s.d) + '</div>' : "") + '</div>';

    var any = false;
    h += '<div class="stat"><b>اللي اتفتح في كل قسم</b>';
    for (i = 0; i < SECTIONS.length; i++) {
      var key = SECTIONS[i], cnt = c[key] || 0;
      if (!cnt) continue;
      any = true;
      h += '<div class="prow"><span>' + BK.esc(SECNAME[key]) + '</span><b>' + BK.ar(cnt) + '</b></div>';
    }
    if (!any) h += '<p class="empty" style="margin:6px 0">لسه مفيش نشاط.</p>';
    h += '</div>';

    var gs = s.gs || {}, gany = false;
    h += '<div class="stat"><b>النجوم في كل لعبة</b>';
    for (i = 0; i < GAMES.length; i++) {
      var g = GAMES[i], v = gs[g] || 0;
      if (!v) continue;
      gany = true;
      h += '<div class="prow"><span>' + BK.esc(GNAME[g]) + '</span><b>⭐ ' + BK.ar(v) + '</b></div>';
    }
    if (!gany) h += '<p class="empty" style="margin:6px 0">لسه مفيش نجوم.</p>';
    h += '</div>';

    var det = s.det || {}, dany = false;
    for (i = 0; i < SECTIONS.length; i++) {
      var dk = SECTIONS[i], arr = det[dk];
      if (!arr || !arr.length) continue;
      if (!dany) { h += '<div class="stat"><b>بالتفصيل</b>'; dany = true; }
      var names = [];
      for (var j = 0; j < arr.length; j++) names.push(BK.esc(label(dk, arr[j])));
      h += '<div style="margin:8px 0"><b style="font-size:16px">' + BK.esc(SECNAME[dk]) + '</b><div class="note" style="text-align:right;margin-top:2px">' + names.join("، ") + '</div></div>';
    }
    if (dany) h += '</div>';

    h += '<p class="note">دي صورة وقت ما الطفل عمل الكود، مش بتتحدّث لوحدها. لو كمّل بعد كده، اعمل كود جديد. ومفيش أي حاجة بتتبعت لأي مكان.</p>';
    return h;
  };

  /* ---------- الأزرار ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "psave") {
      var inp = document.getElementById("kidname");
      KID = inp ? String(inp.value || "").replace(/^\s+|\s+$/g, "") : "";
      saveKid(); BK.render();
    }
    else if (act === "pmake") { showOut(); }
    else if (act === "pcopycode") { copyText("pcode", t); }
    else if (act === "pcopylink") { copyText("plink", t); }
    else if (act === "popen") {
      var el = document.getElementById("plink");
      if (el) location.hash = "#/report/" + (el.innerText || el.textContent).split("#/report/")[1];
    }
    else if (act === "pexport") { exportFile(); }
    else if (act === "pimport") {
      var f = document.getElementById("pfile");
      if (f) f.click();
    }
  });

  AFTER.parent = function () {
    var f = document.getElementById("pfile");
    if (f) f.onchange = function () { if (f.files && f.files[0]) importFile(f.files[0]); };
  };
  /* ---------- علامة ✓ على اللي الطفل فتحه ---------- */
  function tick(sel, section) {
    var items = BK.app.querySelectorAll(sel), i, to, key;
    for (i = 0; i < items.length; i++) {
      to = items[i].getAttribute("data-to") || "";
      key = to.split("/")[2] || "";
      if (!key) continue;
      var m = SEEN[section] || {};
      if (!m[key]) continue;
      if (items[i].querySelector(".tick")) continue;
      var sp = document.createElement("span");
      sp.className = "tick";
      sp.innerHTML = "✓";
      items[i].appendChild(sp);
      if (items[i].className.indexOf("done") < 0) items[i].className += " done";
    }
  }
  AFTER.letters = function () { tick('.chip[data-to^="#/letter/"]', "letters"); };
  AFTER.numbers = function () { tick('.chip[data-to^="#/number/"]', "numbers"); };
  AFTER.stories = function () { tick('.tile[data-to^="#/story/"]', "stories"); };
  AFTER.english = function () { tick('.chip[data-to^="#/en/"]', "english"); };
  AFTER.ennum = function () { tick('.chip[data-to^="#/ennum/"]', "ennum"); };

  AFTER[""] = function () {
    var box = BK.app.querySelector(".secs");
    if (!box || box.getAttribute("data-install")) return;
    box.setAttribute("data-install", "1");
    box.insertAdjacentHTML("beforeend",
      '<a class="sec c2" href="../install/" style="text-decoration:none;display:flex">' +
      '<span class="ic">📲</span><span class="tx"><b>ثبّت على موبايلك</b><i>أيقونة على الشاشة الرئيسية</i></span><span class="ch">‹</span></a>');
  };

  AFTER.stars = function () {
    BK.app.innerHTML += '<div class="row" style="margin-top:14px"><button class="btn alt" data-act="go" data-to="#/parent">👨‍👩‍👦 لوحة ولي الأمر</button></div>';
  };

  /* ---------- ربط ---------- */
  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    record(p);
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
  window.BK_PARENT = { snapshot: snapshot, makeCode: makeCode, parseCode: parseCode, linkFor: linkFor, label: label };
})();

if (window.BK && (!location.hash || location.hash.indexOf("#/") === 0)) window.BK.render();
