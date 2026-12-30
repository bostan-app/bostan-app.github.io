/* بستان — إضافات: تتبّع الحروف، أرقام إنجليزي، بطاقات تواصل، قرآن، قصص أنبياء، وألعاب جديدة. ES5 */
(function () {
  var BK = window.BK, D = BK.D;
  var EXTRA = {}, AFTER = {};
  var S = BK.stars();

  /* ---------- أدوات ---------- */
  function el(id) { return document.getElementById(id); }
  function go(to) { location.hash = to; }

  /* ---------- تتبّع الحروف ---------- */
  var TR = { slug: null, letter: null, mask: null, w: 320, h: 320, cells: {}, inkCells: 0, done: false, last: null, drawn: 0 };

  function letterBySlug(slug) {
    for (var i = 0; i < D.letters.length; i++) if (D.letters[i].slug === slug) return D.letters[i];
    return null;
  }
  function tracePage(kind, title, letter, slug, back, audioSlug) {
    TR.slug = slug; TR.letter = letter; TR.kind = kind;
    var out = BK.head(title, back);
    out += '<div class="cvwrap"><canvas id="tcan" width="320" height="320" style="width:100%;max-width:340px;display:block;margin:0 auto;touch-action:none;border-radius:14px"></canvas></div>';
    out += '<div class="fb" id="tfb" style="text-align:center">امشي بإيدك على الشكل بالرمادي…</div>';
    out += '<div class="row" style="margin-top:8px">' +
      '<button class="btn soft small" data-act="tclear">🧽 امسح</button>' +
      (audioSlug ? '<button class="btn small" data-act="play" data-slug="' + audioSlug + '">🔊 اسمعه</button>' : "") +
      '<button class="btn alt small" data-act="tnext">اللي بعده ‹</button></div>';
    return out;
  }

  function vTraceEn(p) {
    if (!p[1]) {
      var h = BK.head("Trace letters", "#/"), i;
      h += '<div class="grid n5">';
      for (i = 0; i < D.english.length; i++) {
        h += '<button class="chip ltr" data-act="go" data-to="#/traceen/' + D.english[i].l.toLowerCase() + '"><span class="g">' + D.english[i].l + "</span></button>";
      }
      return h + "</div>";
    }
    var L = null, i2;
    for (i2 = 0; i2 < D.english.length; i2++) if (D.english[i2].l.toLowerCase() === p[1]) L = D.english[i2];
    if (!L) return BK.head("Trace letters", "#/traceen") + '<p class="empty">Not found.</p>';
    return tracePage("en", "Trace " + L.l, L.l, L.l.toLowerCase(), "#/traceen", "e-" + L.l.toLowerCase());
  }

  function vTraceNum(p) {
    if (!p[1]) {
      var h = BK.head("اكتب الأرقام", "#/"), i;
      h += '<div class="grid n5">';
      for (i = 0; i <= 9; i++) h += '<button class="chip" data-act="go" data-to="#/tracenum/' + i + '"><span class="g">' + BK.ar(i) + "</span></button>";
      return h + "</div>";
    }
    var n = +p[1];
    if (isNaN(n) || n < 0 || n > 9) return BK.head("اكتب الأرقام", "#/tracenum") + '<p class="empty">مش موجود.</p>';
    return tracePage("num", "اكتب الرقم " + BK.ar(n), BK.ar(n), "n" + n, "#/tracenum", "n-" + n);
  }

  function vTrace(p) {
    if (!p[1]) {
      var h = BK.head("اكتب الحرف بإيدك", "#/"), i;
      h += '<div class="grid">';
      for (i = 0; i < D.letters.length; i++) {
        h += '<button class="chip ltr" data-act="go" data-to="#/trace/' + D.letters[i].slug + '"><span class="g">' + D.letters[i].l + '</span><span class="s">' + BK.esc(D.letters[i].name) + "</span></button>";
      }
      return h + "</div>";
    }
    var L = letterBySlug(p[1]);
    if (!L) return BK.head("الحروف", "#/trace") + '<p class="empty">مش موجود.</p>';
    TR.slug = L.slug; TR.letter = L.l;
    var out = BK.head("اكتب حرف " + L.name, "#/trace");
    out += '<div class="cvwrap"><canvas id="tcan" width="320" height="320" style="width:100%;max-width:340px;display:block;margin:0 auto;touch-action:none;border-radius:14px"></canvas></div>';
    out += '<div class="fb" id="tfb" style="text-align:center">امشي بإيدك على الحرف بالرمادي…</div>';
    out += '<div class="row" style="margin-top:8px">' +
      '<button class="btn soft small" data-act="tclear">🧽 امسح</button>' +
      '<button class="btn small" data-act="play" data-slug="l-' + L.slug + '-name">🔊 اسمع الحرف</button>' +
      '<button class="btn alt small" data-act="tnext">الحرف اللي بعده ‹</button></div>';
    return out;
  }
  function buildTrace() {
    var can = el("tcan");
    if (!can) return;
    var ctx = can.getContext("2d");
    var W = can.width, H = can.height;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#fff"; ctx.fillRect(0, 0, W, H);

    // نقيس الحرف الأول عشان نكبّره ونوسّطه
    var probe = document.createElement("canvas");
    probe.width = W; probe.height = H;
    var pc = probe.getContext("2d");
    pc.textAlign = "center"; pc.textBaseline = "middle";
    pc.font = "bold 230px 'Segoe UI',Tahoma,Arial,sans-serif";
    pc.fillStyle = "#000";
    pc.fillText(TR.letter, W / 2, H / 2);
    var pd = pc.getImageData(0, 0, W, H).data;
    var bx0 = W, bx1 = 0, by0 = H, by1 = 0, xi, yi;
    for (yi = 0; yi < H; yi++) {
      for (xi = 0; xi < W; xi++) {
        if (pd[(yi * W + xi) * 4 + 3] > 40) {
          if (xi < bx0) bx0 = xi; if (xi > bx1) bx1 = xi;
          if (yi < by0) by0 = yi; if (yi > by1) by1 = yi;
        }
      }
    }
    var bw = Math.max(1, bx1 - bx0), bh = Math.max(1, by1 - by0);
    var k = Math.min((W * 0.62) / bw, (H * 0.62) / bh);
    if (!isFinite(k) || k <= 0) k = 1;
    if (k > 1.6) k = 1.6;
    var dx = W / 2 - k * (bx0 + bw / 2);
    var dy = H / 2 - k * (by0 + bh / 2);

    function glyph(c2, colour) {
      c2.save();
      c2.setTransform(1, 0, 0, 1, 0, 0);
      c2.translate(dx, dy);
      c2.scale(k, k);
      c2.fillStyle = colour;
      c2.textAlign = "center"; c2.textBaseline = "middle";
      c2.font = "bold 230px 'Segoe UI',Tahoma,Arial,sans-serif";
      c2.fillText(TR.letter, W / 2, H / 2);
      c2.restore();
    }

    glyph(ctx, "#e9d5ff");

    // قناع الحبر بنفس التحويل
    var off = document.createElement("canvas");
    off.width = W; off.height = H;
    var oc = off.getContext("2d");
    glyph(oc, "#000");
    var img = oc.getImageData(0, 0, W, H).data;

    var minx = W, maxx = 0, miny = H, maxy = 0, x, y, a;
    for (y = 0; y < H; y++) {
      for (x = 0; x < W; x++) {
        a = img[(y * W + x) * 4 + 3];
        if (a > 40) {
          if (x < minx) minx = x; if (x > maxx) maxx = x;
          if (y < miny) miny = y; if (y > maxy) maxy = y;
        }
      }
    }
    if (maxx <= minx) { minx = 60; maxx = 260; miny = 60; maxy = 260; }
    TR.mask = img; TR.box = [minx, miny, maxx, maxy];
    TR.cells = {}; TR.inkCells = 0; TR.done = false; TR.drawn = 0;

    // خلايا ٣×٣ على مساحة الحبر
    var gx, gy, cw = (maxx - minx) / 3, ch = (maxy - miny) / 3;
    for (gy = 0; gy < 3; gy++) {
      for (gx = 0; gx < 3; gx++) {
        var cx0 = minx + gx * cw, cy0 = miny + gy * ch, found = false;
        for (y = cy0; y < cy0 + ch && !found; y += 3) {
          for (x = cx0; x < cx0 + cw && !found; x += 3) {
            if (TR.mask[((y | 0) * W + (x | 0)) * 4 + 3] > 40) found = true;
          }
        }
        if (found) TR.inkCells++;
      }
    }
    TR.cellW = cw; TR.cellH = ch;

    function pos(ev) {
      var r = can.getBoundingClientRect();
      var cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - r.left;
      var cy = (ev.touches ? ev.touches[0].clientY : ev.clientY) - r.top;
      return [cx * can.width / r.width, cy * can.height / r.height];
    }
    function mark(pt) {
      var px = pt[0] | 0, py = pt[1] | 0, hit = false, dx, dy;
      for (dy = -7; dy <= 7; dy += 3) {
        for (dx = -7; dx <= 7; dx += 3) {
          var xx = px + dx, yy = py + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          if (TR.mask[(yy * W + xx) * 4 + 3] > 40) hit = true;
        }
      }
      if (hit) {
        var gx = Math.floor((px - TR.box[0]) / TR.cellW);
        var gy = Math.floor((py - TR.box[1]) / TR.cellH);
        if (gx >= 0 && gx < 3 && gy >= 0 && gy < 3) TR.cells[gx + "," + gy] = 1;
      }
      return hit;
    }
    function stroke(from, to) {
      ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.lineWidth = 16;
      ctx.strokeStyle = "rgba(124,58,237,.55)";
      ctx.beginPath(); ctx.moveTo(from[0], from[1]); ctx.lineTo(to[0], to[1]); ctx.stroke();
    }
    function progress() {
      var n = 0, k;
      for (k in TR.cells) if (TR.cells.hasOwnProperty(k)) n++;
      var fb = el("tfb");
      if (!fb) return;
      if (TR.done) return;
      fb.innerHTML = "مشيت على " + BK.ar(n) + " من " + BK.ar(TR.inkCells) + " أجزاء";
      if (TR.inkCells > 0 && n >= Math.max(3, Math.ceil(TR.inkCells * 0.7))) {
        TR.done = true;
        BK.addStars(2, "trace");
        fb.className = "fb g";
        fb.innerHTML = "🎉 كتبت الحرف! خدت ⭐⭐";
      }
    }
    function down(ev) {
      ev.preventDefault();
      TR.last = pos(ev);
      if (mark(TR.last)) stroke(TR.last, TR.last);
    }
    function move(ev) {
      if (!TR.last) return;
      ev.preventDefault();
      var p = pos(ev);
      if (mark(p)) stroke(TR.last, p);
      TR.last = p;
      progress();
    }
    function up() { TR.last = null; }
    can.addEventListener("mousedown", down); can.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    can.addEventListener("touchstart", down); can.addEventListener("touchmove", move);
    can.addEventListener("touchend", up);
  }
  EXTRA.trace = vTrace;
  EXTRA.traceen = vTraceEn;
  EXTRA.tracenum = vTraceNum;
  AFTER.trace = buildTrace;
  AFTER.traceen = buildTrace;
  AFTER.tracenum = buildTrace;

  /* ---------- أرقام إنجليزي ---------- */
  function vEnNum(p) {
    if (!p[1]) {
      var h = BK.head("Numbers", "#/"), i;
      h += '<div class="grid n5">';
      for (i = 0; i < D.enNumbers.length; i++) h += '<button class="chip" data-act="go" data-to="#/ennum/' + i + '"><span class="g">' + i + "</span></button>";
      return h + "</div>";
    }
    var N = D.enNumbers[+p[1]];
    if (!N) return BK.head("Numbers", "#/ennum") + '<p class="empty">مش موجود.</p>';
    var out = BK.head("Number " + N.n, "#/ennum");
    out += '<div class="big"><div class="glyph" style="color:#0f766e;font-size:110px">' + N.n + '</div><div class="nm" style="direction:ltr">' + BK.esc(N.w) + "</div>" +
      '<div class="row"><button class="btn alt" data-act="play" data-slug="en-' + N.n + '">🔊 Listen</button></div>';
    var dots = "", k;
    for (k = 0; k < N.n && k < 20; k++) dots += "🟠";
    if (N.n) out += '<div style="font-size:24px;line-height:1.6;margin-top:8px">' + dots + "</div>";
    out += "</div>";
    var prev = Math.max(0, N.n - 1), next = Math.min(D.enNumbers.length - 1, N.n + 1);
    out += '<div class="row" style="margin-top:14px"><button class="btn soft" data-act="go" data-to="#/ennum/' + prev + '">‹</button>' +
      '<button class="btn soft" data-act="go" data-to="#/ennum/' + next + '">›</button></div>';
    return out;
  }
  EXTRA.ennum = vEnNum;

  /* ---------- بطاقات التواصل + مُنشئ الجمل ---------- */
  var SENT = [];
  function vAac(p) {
    if (!p[1]) {
      var h = BK.head("أقول إيه", "#/"), i;
      h += '<p class="note" style="margin:0 0 10px">بطاقات بالصور: الطفل يدوس على اللي عايزه، وبيقوله بصوت.</p><div class="tiles">';
      for (i = 0; i < D.aac.length; i++) {
        h += '<button class="tile wide c3" data-act="go" data-to="#/aac/' + D.aac[i].id + '"><span class="ic">' + D.aac[i].emoji + '</span><span><span class="tt">' + BK.esc(D.aac[i].title) + '</span><span class="ss">' + BK.ar(D.aac[i].items.length) + " بطاقة</span></span></button>";
      }
      h += "</div>";
      h += '<div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-to="#/say">🗣️ ركّب جملة</button></div>';
      return h;
    }
    var d = null, j;
    for (j = 0; j < D.aac.length; j++) if (D.aac[j].id === p[1]) d = D.aac[j];
    if (!d) return BK.head("أقول إيه", "#/aac") + '<p class="empty">مش موجود.</p>';
    var out = BK.head(d.title, "#/aac");
    out += '<div class="cards">';
    for (j = 0; j < d.items.length; j++) {
      out += '<button class="card" data-act="aac" data-slug="w-' + d.items[j].slug + '" data-w="' + BK.esc(d.items[j].w) + '"><span class="em">' + d.items[j].e + '</span><span class="tx">' + BK.esc(d.items[j].w) + "</span></button>";
    }
    out += "</div>";
    out += '<div class="row" style="margin-top:14px"><button class="btn" data-act="go" data-to="#/say">🗣️ ركّب جملة من اللي دوست عليه</button></div>';
    return out;
  }
  function vSay() {
    var h = BK.head("ركّب جملة", "#/aac");
    h += '<div class="story" style="min-height:120px;padding:14px">';
    if (!SENT.length) h += '<span class="tx" style="font-size:18px;color:#7b8794">دوس على أي كلمة من تحت، وهتتجمّع هنا.</span>';
    else {
      h += '<span class="tx" style="font-size:24px">';
      for (var i = 0; i < SENT.length; i++) h += '<span style="display:inline-block;background:#f3e8ff;border-radius:12px;padding:4px 10px;margin:3px">' + BK.esc(SENT[i].w) + "</span>";
      h += "</span>";
    }
    h += "</div>";
    h += '<div class="row" style="margin-top:10px">' +
      '<button class="btn" data-act="sayspeak">🔊 اسمع الجملة</button>' +
      '<button class="btn soft small" data-act="sayback">↩️ شيل آخر كلمة</button>' +
      '<button class="btn soft small" data-act="sayclear">🧽 امسح</button></div>';
    var j, k;
    for (j = 0; j < D.aac.length; j++) {
      h += '<h3 style="margin:16px 4px 6px;font-size:16px;color:#6d28d9">' + BK.esc(D.aac[j].title) + "</h3>";
      h += '<div class="cards">';
      for (k = 0; k < D.aac[j].items.length; k++) {
        var it = D.aac[j].items[k];
        h += '<button class="card" data-act="sayadd" data-slug="w-' + it.slug + '" data-w="' + BK.esc(it.w) + '"><span class="em">' + it.e + '</span><span class="tx">' + BK.esc(it.w) + "</span></button>";
      }
      h += "</div>";
    }
    return h;
  }
  EXTRA.aac = vAac;
  EXTRA.say = vSay;

  /* ---------- القرآن ---------- */
  function vQuran(p) {
    var h = BK.head("قرآن أسمعه", "#/"), i;
    if (!p[1]) {
      h += '<div class="tiles">';
      for (i = 0; i < D.quran.length; i++) {
        h += '<button class="tile wide c2" data-act="go" data-to="#/quran/' + D.quran[i].id + '"><span class="ic">📖</span><span><span class="tt">سورة ' + BK.esc(D.quran[i].title) + '</span><span class="ss">تلاوة</span></span></button>';
      }
      h += "</div>";
      h += '<p class="note">التلاوة: مشاري راشد العفاسي.</p>';
      return h;
    }
    var q = null;
    for (i = 0; i < D.quran.length; i++) if (D.quran[i].id === p[1]) q = D.quran[i];
    if (!q) return BK.head("قرآن", "#/quran") + '<p class="empty">مش موجود.</p>';
    h += '<div class="big"><div class="nm" style="font-size:26px">سورة ' + BK.esc(q.title) + "</div>" +
      '<audio controls preload="none" style="width:100%;margin-top:10px" src="audio/sura-' + q.id + '.mp3"></audio>' +
      '<p class="note" style="margin-top:8px">تلاوة مشاري راشد العفاسي</p></div>';
    h += '<div class="row" style="margin-top:14px"><button class="btn soft" data-act="go" data-to="#/quran">‹ كل السور</button></div>';
    return h;
  }
  EXTRA.quran = vQuran;

  /* ---------- قصص الأنبياء ---------- */
  function vProphets(p) {
    var h = BK.head("حكايات الأنبياء", "#/"), i;
    if (!p[1]) {
      h += '<div class="tiles">';
      for (i = 0; i < D.prophets.length; i++) {
        h += '<button class="tile wide c5" data-act="go" data-to="#/prophet/' + D.prophets[i].id + '/0"><span class="ic">' + D.prophets[i].emoji + '</span><span><span class="tt">' + BK.esc(D.prophets[i].title) + '</span><span class="ss">' + BK.ar(D.prophets[i].pages.length) + " صفحات</span></span></button>";
      }
      return h + "</div>";
    }
    var st = null;
    for (i = 0; i < D.prophets.length; i++) if (D.prophets[i].id === p[1]) st = D.prophets[i];
    if (!st) return BK.head("حكايات الأنبياء", "#/prophets") + '<p class="empty">مش موجودة.</p>';
    var pg = Math.max(0, Math.min(st.pages.length - 1, +(p[2] || 0)));
    h += '<div class="story"><span class="em">' + st.emoji + '</span><span class="tx">' + BK.esc(st.pages[pg]) + "</span></div>";
    var dots = "";
    for (i = 0; i < st.pages.length; i++) dots += '<i class="' + (i === pg ? "on" : "") + '"></i>';
    h += '<div class="dots">' + dots + "</div>";
    h += '<div class="row" style="margin-top:14px">' +
      '<button class="btn" data-act="play" data-slug="q-' + st.id + "-" + (pg + 1) + '">🔊 اسمع الصفحة</button>' +
      (pg > 0 ? '<button class="btn soft" data-act="go" data-to="#/prophet/' + st.id + "/" + (pg - 1) + '">‹ قبل</button>' : "") +
      (pg < st.pages.length - 1 ? '<button class="btn soft" data-act="go" data-to="#/prophet/' + st.id + "/" + (pg + 1) + '">بعد ›</button>' : '<button class="btn alt" data-act="go" data-to="#/prophets">خلصت ✓</button>') +
      "</div>";
    return h;
  }
  EXTRA.prophet = vProphets;
  EXTRA.prophets = vProphets;

  /* ---------- لعبة المطابقة ---------- */
  var MA = { level: 1, cards: [], sel: null, done: 0, total: 0 };
  function allItems() {
    var out = [], i, j;
    for (i = 0; i < D.decks.length; i++) for (j = 0; j < D.decks[i].items.length; j++) out.push(D.decks[i].items[j]);
    return out;
  }
  function startMatch(level) {
    var pairs = level === 1 ? 4 : level === 2 ? 6 : 8;
    var items = BK.shuffle(allItems()).slice(0, pairs);
    var cards = [], i;
    for (i = 0; i < items.length; i++) {
      cards.push({ id: items[i].slug, kind: "e", face: items[i].e, w: items[i].w });
      cards.push({ id: items[i].slug, kind: "w", face: items[i].w, w: items[i].w });
    }
    MA = { level: level, cards: BK.shuffle(cards), sel: null, done: 0, total: pairs };
  }
  function vMatch(p) {
    var lvl = +(p[1] || 1);
    if (!MA.cards.length || MA.level !== lvl) startMatch(lvl);
    var h = BK.head("المطابقة — مستوى " + BK.ar(lvl), "#/games"), i;
    h += '<p class="note" style="margin:0 0 10px">دوس على الصورة وبعدها على كلمتها.</p><div class="cards">';
    for (i = 0; i < MA.cards.length; i++) {
      var c = MA.cards[i];
      var sel = MA.sel === i ? "outline:3px solid #7c3aed;" : "";
      h += '<button class="card" data-act="mam" data-i="' + i + '" style="' + sel + (c.kind === "w" ? "font-size:16px;font-weight:800" : "") + '">' +
        '<span class="em" style="' + (c.kind === "w" ? "font-size:22px" : "") + '">' + BK.esc(c.face) + "</span></button>";
    }
    h += '</div><div class="fb" id="fb" style="text-align:center">' + BK.ar(MA.done) + " من " + BK.ar(MA.total) + "</div>";
    return h;
  }
  function mamClick(i) {
    var fb = el("fb");
    if (MA.sel === null) { MA.sel = i; BK.render(); return; }
    if (MA.sel === i) { MA.sel = null; BK.render(); return; }
    var a = MA.cards[MA.sel], b = MA.cards[i];
    if (a.id === b.id && a.kind !== b.kind) {
      MA.done++;
      BK.addStars(1, "match");
      var keep = MA.cards.filter(function (c, idx) { return idx !== MA.sel && idx !== i; });
      MA.cards = keep; MA.sel = null;
      if (MA.done >= MA.total) {
        BK.app.innerHTML = BK.head("المطابقة", "#/games") + '<div class="q"><div class="qt">🎉 خلصت المستوى! خدت ' + BK.ar(MA.total) + ' نجوم</div><div class="row"><button class="btn" data-act="magain">العب تاني</button><button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        return;
      }
      BK.render();
    } else {
      MA.sel = null;
      BK.render();
      var f2 = el("fb");
      if (f2) { f2.className = "fb b"; f2.innerHTML = "مش زوج — جرّب تاني"; }
    }
  }
  EXTRA.match = vMatch;

  /* ---------- لعبة التصنيف ---------- */
  var SO = { level: 1, buckets: [], pool: [], sel: null, left: 0 };
  function startSort(level) {
    var buckets = [
      { id: "fruit", title: "فواكه", emoji: "🍎", items: ["🍎", "🍌", "🍇", "🍓", "🍊", "🍋"] },
      { id: "animal", title: "حيوانات", emoji: "🐱", items: ["🐱", "🐶", "🐮", "🦁", "🐘", "🐟"] },
      { id: "color", title: "ألوان", emoji: "🎨", items: ["🔴", "🔵", "🟢", "🟡", "🟣", "🟠"] }
    ];
    var n = level === 1 ? 2 : 3;
    var per = level === 1 ? 2 : level === 2 ? 3 : 4;
    var b = buckets.slice(0, n), pool = [], i, j;
    for (i = 0; i < b.length; i++) {
      var picks = BK.shuffle(b[i].items).slice(0, per);
      for (j = 0; j < picks.length; j++) pool.push({ e: picks[j], bucket: b[i].id });
    }
    SO = { level: level, buckets: b, pool: BK.shuffle(pool), sel: null, left: pool.length };
  }
  function vSort(p) {
    var lvl = +(p[1] || 1);
    if (!SO.pool.length || SO.level !== lvl) startSort(lvl);
    var h = BK.head("التصنيف — مستوى " + BK.ar(lvl), "#/games"), i;
    h += '<p class="note" style="margin:0 0 8px">دوس على الصورة، وبعدها دوس على الصندوق اللي تخصه.</p>';
    h += '<div class="row" style="margin-bottom:10px">';
    for (i = 0; i < SO.buckets.length; i++) {
      h += '<button class="btn ' + (SO.sel !== null ? "" : "soft") + '" data-act="sob" data-id="' + SO.buckets[i].id + '" style="min-width:96px">' + SO.buckets[i].emoji + " " + BK.esc(SO.buckets[i].title) + "</button>";
    }
    h += "</div>";
    h += '<div class="cards">';
    for (i = 0; i < SO.pool.length; i++) {
      var it = SO.pool[i];
      if (!it) continue;
      h += '<button class="card" data-act="sosel" data-i="' + i + '" style="' + (SO.sel === i ? "outline:3px solid #7c3aed;" : "") + '"><span class="em">' + it.e + "</span></button>";
    }
    h += '</div><div class="fb" id="fb" style="text-align:center">فاضل ' + BK.ar(SO.left) + "</div>";
    return h;
  }
  function soSel(i) { SO.sel = i; BK.render(); }
  function soBucket(id) {
    if (SO.sel === null) return;
    var it = SO.pool[SO.sel], fb = el("fb");
    if (!it) return;
    if (it.bucket === id) {
      SO.pool[SO.sel] = null; SO.left--; SO.sel = null;
      BK.addStars(1, "sort");
      if (SO.left <= 0) {
        BK.app.innerHTML = BK.head("التصنيف", "#/games") + '<div class="q"><div class="qt">🎉 رتّبت كله! خدت نجوم</div><div class="row"><button class="btn" data-act="soagain">العب تاني</button><button class="btn soft" data-act="go" data-to="#/games">ألعاب تانية</button></div></div>';
        return;
      }
      BK.render();
    } else {
      SO.sel = null; BK.render();
      var f = el("fb");
      if (f) { f.className = "fb b"; f.innerHTML = "ده مش في الصندوق ده"; }
    }
  }
  EXTRA.sort = vSort;

  /* ---------- قول الكلمة ---------- */
  var SW = { cur: null, rec: null, chunks: [], url: null };
  function vSayWord() {
    if (!SW.cur) SW.cur = BK.pick(allItems());
    var h = BK.head("قول الكلمة", "#/games");
    h += '<div class="big"><div style="font-size:76px">' + SW.cur.e + '</div><div class="nm">' + BK.esc(SW.cur.w) + "</div>" +
      '<div class="row"><button class="btn" data-act="play" data-slug="d-' + SW.cur.slug + '">🔊 اسمعها الأول</button></div>' +
      '<div class="row" style="margin-top:12px">' +
      '<button class="btn alt" data-act="swrec">🎤 سجّل صوتك</button>' +
      '<button class="btn soft" data-act="swplay">▶️ اسمع نفسك</button></div>' +
      '<div class="fb" id="fb">دوس سجّل، قول الكلمة، وبعدها اسمع نفسك.</div>' +
      '<div class="row" style="margin-top:10px"><button class="btn soft small" data-act="swnext">كلمة تانية ›</button></div>' +
      "</div>";
    h += '<p class="note">التسجيل على جهازك بس، ومش بيطلع على أي سيرفر.</p>';
    return h;
  }
  function swRec() {
    var fb = el("fb");
    if (!navigator.mediaDevices || !window.MediaRecorder) {
      if (fb) { fb.className = "fb b"; fb.innerHTML = "المتصفح ده مش بيسجّل صوت."; }
      return;
    }
    navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
      SW.chunks = [];
      var rec = new MediaRecorder(stream);
      SW.rec = rec;
      rec.ondataavailable = function (e) { if (e.data && e.data.size) SW.chunks.push(e.data); };
      rec.onstop = function () {
        var blob = new Blob(SW.chunks, { type: "audio/webm" });
        if (SW.url) URL.revokeObjectURL(SW.url);
        SW.url = URL.createObjectURL(blob);
        stream.getTracks().forEach(function (t) { t.stop(); });
        BK.addStars(1, "sayword");
        if (fb) { fb.className = "fb g"; fb.innerHTML = "تسجيل تمام ⭐ — دوس «اسمع نفسك»"; }
      };
      rec.start();
      if (fb) { fb.className = "fb"; fb.innerHTML = "بيسجّل… قول الكلمة (٣ ثواني)"; }
      setTimeout(function () { if (rec.state === "recording") rec.stop(); }, 3000);
    })["catch"](function () {
      if (fb) { fb.className = "fb b"; fb.innerHTML = "مفيش إذن للميكروفون."; }
    });
  }
  function swPlay() {
    if (!SW.url) { var fb = el("fb"); if (fb) { fb.className = "fb b"; fb.innerHTML = "لسه مفيش تسجيل."; } return; }
    var a = new Audio(SW.url); a.play();
  }
  EXTRA.sayword = vSayWord;

  /* ---------- ربط الأحداث ---------- */
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "tclear") { AFTER.trace(["trace", TR.slug]); }
    else if (act === "tnext") {
      var idx = -1, i;
      if (TR.kind === "en") {
        for (i = 0; i < D.english.length; i++) if (D.english[i].l.toLowerCase() === TR.slug) idx = i;
        go("#/traceen/" + D.english[(idx + 1) % D.english.length].l.toLowerCase());
      } else if (TR.kind === "num") {
        var cur = +String(TR.slug).replace("n", "");
        go("#/tracenum/" + ((cur + 1) % 10));
      } else {
        for (i = 0; i < D.letters.length; i++) if (D.letters[i].slug === TR.slug) idx = i;
        go("#/trace/" + D.letters[(idx + 1) % D.letters.length].slug);
      }
    }
    else if (act === "aac") {
      var w = t.getAttribute("data-w");
      BK.play(t.getAttribute("data-slug"));
      SENT.push({ w: w, slug: t.getAttribute("data-slug") });
    }
    else if (act === "sayadd") {
      SENT.push({ w: t.getAttribute("data-w"), slug: t.getAttribute("data-slug") });
      BK.play(t.getAttribute("data-slug"));
      BK.render();
    }
    else if (act === "sayspeak") {
      (function seq(k) {
        if (k >= SENT.length) return;
        var a = new Audio("audio/" + SENT[k].slug + ".mp3");
        a.onended = function () { seq(k + 1); };
        a.play()["catch"] && a.play()["catch"](function () { seq(k + 1); });
      })(0);
    }
    else if (act === "sayback") { SENT.pop(); BK.render(); }
    else if (act === "sayclear") { SENT = []; BK.render(); }
    else if (act === "mam") { mamClick(+t.getAttribute("data-i")); }
    else if (act === "magain") { startMatch(MA.level); BK.render(); }
    else if (act === "sosel") { soSel(+t.getAttribute("data-i")); }
    else if (act === "sob") { soBucket(t.getAttribute("data-id")); }
    else if (act === "soagain") { startSort(SO.level); BK.render(); }
    else if (act === "swrec") { swRec(); }
    else if (act === "swplay") { swPlay(); }
    else if (act === "swnext") { SW.cur = BK.pick(allItems()); BK.render(); }
  });

  window.BK_EXTRA = EXTRA;
  window.BK_AFTER = function (p) { if (AFTER[p[0]]) AFTER[p[0]](p); };
  // أول تحميل على رابط جوه التطبيق: لازم نعيد الرسم بعد ما سجّلنا الصفحات
  if (location.hash && location.hash.indexOf("#/") === 0) BK.render();
})();

/* ---------- تلوين بالأرقام ---------- */
(function () {
  var BK = window.BK;
  var PAL = ["#ef4444", "#3b82f6", "#22c55e", "#fbbf24", "#8b5cf6", "#f97316"];
  var ST = { page: 0, num: 1, filled: {} };
  var PICS = [
    { title: "بطة في الماية", regions: [
      ["1", '<ellipse cx="140" cy="150" rx="80" ry="52"/>'],
      ["2", '<circle cx="86" cy="92" r="38"/>'],
      ["3", '<polygon points="50,92 16,104 50,116"/>'],
      ["4", '<circle cx="72" cy="80" r="7"/>'],
      ["5", '<polygon points="216,140 268,108 266,172"/>'],
      ["6", '<rect x="0" y="228" width="300" height="60"/>']
    ]},
    { title: "شجرة وفواكه", regions: [
      ["1", '<rect x="136" y="170" width="28" height="96"/>'],
      ["2", '<circle cx="150" cy="130" r="66"/>'],
      ["3", '<circle cx="112" cy="118" r="12"/>'],
      ["4", '<circle cx="176" cy="104" r="12"/>'],
      ['' + '"5", ' + '<circle cx="160" cy="152" r="12"/>'],
      ["6", '<rect x="0" y="266" width="300" height="34"/>']
    ]},

    { title: "شمس وبيت", regions: [
      ["1", '<circle cx="248" cy="52" r="30"/>'],
      ["2", '<rect x="0" y="0" width="300" height="150"/>'],
      ["3", '<rect x="60" y="150" width="180" height="110"/>'],
      ["4", '<polygon points="150,86 40,160 260,160"/>'],
      ["5", '<rect x="128" y="196" width="44" height="64"/>'],
      ["6", '<rect x="76" y="168" width="38" height="30"/>'],
      ["6", '<rect x="186" y="168" width="38" height="30"/>'],
      ["3", '<rect x="0" y="260" width="300" height="40"/>']
    ]},
    { title: "سمكة", regions: [
      ["1", '<ellipse cx="140" cy="150" rx="86" ry="52"/>'],
      ["2", '<polygon points="222,150 286,108 286,192"/>'],
      ["3", '<polygon points="110,104 142,72 168,106"/>'],
      ["4", '<circle cx="96" cy="138" r="12"/>'],
      ["5", '<circle cx="248" cy="46" r="14"/>'],
      ["6", '<circle cx="276" cy="86" r="9"/>']
    ]},
    { title: "وردة", regions: [
      ["1", '<circle cx="150" cy="86" r="32"/>'],
      ["2", '<circle cx="206" cy="118" r="32"/>'],
      ["3", '<circle cx="206" cy="180" r="32"/>'],
      ["4", '<circle cx="150" cy="212" r="32"/>'],
      ["5", '<circle cx="94" cy="180" r="32"/>'],
      ["6", '<circle cx="94" cy="118" r="32"/>'],
      ["2", '<circle cx="150" cy="150" r="26"/>'],
      ["3", '<rect x="145" y="212" width="12" height="70"/>'],
      ["1", '<ellipse cx="118" cy="248" rx="28" ry="13"/>']
    ]}
  ];
  function view(p) {
    var h = BK.head("لوّن بالأرقام", "#/");
    var pic = PICS[ST.page];
    h += '<div class="picks" style="margin-bottom:10px">';
    for (var i = 0; i < PICS.length; i++) {
      h += '<button class="pick" data-act="cbnpic" data-p="' + i + '" style="' + (i === ST.page ? "outline:3px solid #7c3aed" : "") + '">' + BK.esc(PICS[i].title) + "</button>";
    }
    h += "</div>";
    h += '<div class="palette">';
    for (var k = 0; k < PAL.length; k++) {
      h += '<button class="sw' + (ST.num === k + 1 ? " on" : "") + '" data-act="cbncol" data-n="' + (k + 1) + '" style="background:' + PAL[k] + ';display:flex;align-items:center;justify-content:center;font-weight:800;color:#fff;font-size:15px">' + BK.ar(k + 1) + "</button>";
    }
    h += "</div>";
    h += '<div class="cvwrap"><svg class="colour" viewBox="0 0 300 300" id="cbnsvg">';
    for (var j = 0; j < pic.regions.length; j++) {
      var n = pic.regions[j][0];
      var key = ST.page + "-" + j;
      var fill = ST.filled[key] ? PAL[(+n) - 1] : "#ffffff";
      h += '<g class="cbnr" data-act="cbnr" data-i="' + j + '" data-n="' + n + '">' + pic.regions[j][1].replace("/>", ' fill="' + fill + '" stroke="#243043" stroke-width="3" />') + "</g>";
    }
    h += "</svg></div>";
    h += '<div class="fb" id="fb" style="text-align:center">اختار رقم من فوق، وبعدها دوس على الجزء اللي عليه نفس الرقم.</div>';
    return h;
  }
  window.BK_EXTRA.cbn = view;
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "cbnpic") { ST.page = +t.getAttribute("data-p"); ST.filled = {}; BK.render(); }
    else if (act === "cbncol") { ST.num = +t.getAttribute("data-n"); BK.render(); }
    else if (act === "cbnr") {
      var n = t.getAttribute("data-n"), i = t.getAttribute("data-i"), fb = document.getElementById("fb");
      if (+n === ST.num) {
        ST.filled[ST.page + "-" + i] = 1;
        BK.addStars(1, "cbn");
        BK.render();
        var f2 = document.getElementById("fb");
        if (f2) { f2.className = "fb g"; f2.innerHTML = "صح ⭐"; }
      } else {
        if (fb) { fb.className = "fb b"; fb.innerHTML = "الجزء ده رقم " + BK.ar(n) + "، مش " + BK.ar(ST.num); }
      }
    }
  });
})();

/* ---------- أقسام المنصة ---------- */
(function () {
  var BK = window.BK, D = BK.D, E = window.BK_EXTRA;

  function secList(items) {
    var h = '<div class="secs">';
    for (var i = 0; i < items.length; i++) {
      h += '<button class="sec ' + items[i][0] + '" data-act="go" data-to="' + items[i][4] + '">' +
        '<span class="ic">' + items[i][1] + '</span><span class="tx"><b>' + BK.esc(items[i][2]) + '</b><i>' + BK.esc(items[i][3]) + '</i></span><span class="ch">‹</span></button>';
    }
    return h + "</div>";
  }

  E.basics = function () {
    return BK.head("الأساسيات", "#/") + secList([
      ["c1", "أ ب ت", "حروفي العربية", "٢٨ حرف بالصوت والكلمات", "#/letters"],
      ["c3", "ABC", "الحروف الإنجليزية", "٢٦ حرف بالصوت", "#/english"],
      ["c2", "١٢٣", "الأرقام والحساب", "من صفر لعشرين وجمع وطرح", "#/numbers"],
      ["c1", "123", "Numbers", "أرقام إنجليزي", "#/ennum"],
      ["c4", "✍️", "اكتب بإيدك", "تتبّع الحروف العربية", "#/trace"],
      ["c5", "✍️", "Trace letters", "تتبّع الحروف الإنجليزية", "#/traceen"],
      ["c6", "✍️", "اكتب الأرقام", "من ٠ لـ ٩", "#/tracenum"],
      ["c2", "✖️", "جدول الضرب", "من ١ لـ ١٠", "#/tables"]
    ]);
  };

  E.storyhub = function () {
    return BK.head("القصص التفاعلية", "#/") + secList([
      ["c4", "📖", "حكايات مسموعة", "٧ حكايات من تأليفنا", "#/stories"],
      ["c5", "🕌", "حكايات الأنبياء", "نوح ويونس وإبراهيم", "#/prophets"]
    ]);
  };

  E.studio = function () {
    return BK.head("استوديو الفنون", "#/") + secList([
      ["c3", "🖍️", "لوّن وارسم", "٩ صفحات تلوين ورسم حر", "#/draw"],
      ["c6", "🖌️", "لوّن بالأرقام", "كل رقم بلونه", "#/cbn"],
      ["c1", "🔷", "الأشكال", "٨ أشكال", "#/shapes"]
    ]);
  };

  E.islam = function () {
    return BK.head("إسلامياتي", "#/") + secList([
      ["c2", "📖", "قرآن أسمعه", "١٠ سور بصوت العفاسي", "#/quran"],
      ["c5", "🕌", "حكايات الأنبياء", "٣ حكايات بصوت", "#/prophets"]
    ]);
  };

  /* ---------- مستكشف بستان: خمّن من الوصف ---------- */
  var RID = [
    ["بحب الجزر وبقفز، ووداني طويلة", "🐰"], ["بزغرت وأطير، وبعمل عسل", "🐝"],
    ["ملك الغابة، وشعره كله", "🦁"], ["عندي خرطوم طويل، وأنا أكبر حيوان في البر", "🐘"],
    ["بعيش في الماية، وبزعانف", "🐟"], ["بطير في السما، وبعمل عش", "🐦"],
    ["بشرب اللبن، وبقول مووو", "🐮"], ["راكب على ضهري سنام، وبمشي في الصحراء", "🐪"],
    ["بيتي صدفة، وبمشي ببطء", "🐢"], ["بستنى البيت، وبحرسه", "🐶"],
    ["بحب الموز، وبطلع الشجر", "🐵"], ["رقبتي طويلة، وباكل ورق الشجر", "🦒"]
  ];
  if (D.riddles && D.riddles.length) RID = RID.concat(D.riddles);
  var EX = { i: 0, score: 0, cur: null, opts: [], done: false };
  function nextEx() {
    var pick = RID[Math.floor(Math.random() * RID.length)];
    var opts = [pick[1]];
    while (opts.length < 4) {
      var c = RID[Math.floor(Math.random() * RID.length)][1];
      if (opts.indexOf(c) < 0) opts.push(c);
    }
    EX.cur = pick; EX.opts = BK.shuffle(opts);
  }
  E.explore = function () {
    if (!EX.cur) nextEx();
    var h = BK.head("مستكشف بستان", "#/");
    h += '<div class="q"><div class="qt">مين ده؟</div><div style="font-size:19px;font-weight:700;margin:8px 0 14px">' + BK.esc(EX.cur[0]) + '</div><div class="opts">';
    for (var i = 0; i < EX.opts.length; i++) {
      h += '<button class="opt" data-act="exg" data-i="' + i + '">' + EX.opts[i] + "</button>";
    }
    h += '</div><div class="fb" id="fb">' + BK.ar(EX.score) + " صح من " + BK.ar(EX.i) + "</div></div>";
    return h;
  };
  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    if (t.getAttribute("data-act") !== "exg") return;
    var i = +t.getAttribute("data-i"), fb = document.getElementById("fb");
    if (EX.opts[i] === EX.cur[1]) {
      t.className = "opt good";
      EX.score++; EX.i++; BK.addStars(1, "explore");
      if (fb) { fb.className = "fb g"; fb.innerHTML = "صح ⭐"; }
      setTimeout(function () { nextEx(); BK.render(); }, 700);
    } else {
      t.className = "opt bad";
      if (fb) { fb.className = "fb b"; fb.innerHTML = "مش ده، جرّب تاني"; }
    }
  });
})();


/* إعادة الرسم بعد تسجيل كل الصفحات (بما فيها اللي بتتسجل في آخر الملف) */
if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
