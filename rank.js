/* بستان — الصدارة الأسبوعية: أسماء مستعارة بس، اختيارية، والتطبيق شغال من غيرها. ES5 */
(function () {
  var BK = window.BK;
  var EXTRA = window.BK_EXTRA || (window.BK_EXTRA = {});
  var AFTER = {};

  var API = "https://thsgkxetpbqlokmgwncs.supabase.co/rest/v1/lb";
  var KEY = "sb_publishable_vzsGb_E8B7_uOvKOAMlZ6A_pYotcEr1";
  var DK = "bostan.device.v1", NK = "bostan.lb.nick.v1", OK = "bostan.lb.on.v1";
  var RK = { state: "idle", rows: [], mine: null, rank: 0, err: "" };

  function ls(k, v) {
    try {
      if (v === undefined) return localStorage.getItem(k);
      localStorage.setItem(k, v);
    } catch (e) {}
    return null;
  }
  function deviceId() {
    var d = ls(DK);
    if (!d) {
      d = "d" + Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      ls(DK, d);
    }
    return d;
  }
  function weekKey() {
    var d = new Date();
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    var y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    var wk = Math.ceil(((t - y0) / 86400000 + 1) / 7);
    return t.getUTCFullYear() + "-W" + (wk < 10 ? "0" + wk : wk);
  }

  function req(method, path, body, prefer) {
    var h = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
    if (prefer) h.Prefer = prefer;
    var ctl = null, to = null;
    if (window.AbortController) { ctl = new AbortController(); to = setTimeout(function () { ctl.abort(); }, 6000); }
    return fetch(API + path, {
      method: method, headers: h, signal: ctl ? ctl.signal : undefined,
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) {
      if (to) clearTimeout(to);
      if (!r.ok) throw new Error("http " + r.status);
      return r.headers.get("content-type") && r.headers.get("content-type").indexOf("json") >= 0 ? r.json() : null;
    });
  }

  function refresh() {
    RK.state = "loading";
    BK.render();
    var me = deviceId(), wk = weekKey();
    req("GET", "?week=eq." + wk + "&order=score.desc&limit=5&select=nick,score,device_id")
      .then(function (top) {
        RK.rows = top || [];
        return req("GET", "?week=eq." + wk + "&device_id=eq." + me + "&select=score");
      })
      .then(function (mine) {
        var sc = mine && mine.length ? mine[0].score : null;
        RK.mine = sc;
        if (sc === null) { RK.rank = 0; RK.state = "ready"; BK.render(); return; }
        return rankOf(sc).then(function (r) { RK.rank = r; RK.state = "ready"; BK.render(); });
      })
      ["catch"](function () { RK.state = "down"; BK.render(); });
  }

  function rankOf(score) {
    /* عدد اللي فوقي + ١، بيتحسب بنداء خفيف بيرجّع صفوف بس */
    var wk = weekKey();
    return req("GET", "?week=eq." + wk + "&score=gt." + score + "&select=score")
      .then(function (rows) { return (rows ? rows.length : 0) + 1; });
  }

  EXTRA.rank = function () {
    var on = ls(OK) === "1", nick = ls(NK) || "";
    var h = BK.head("الصدارة", "#/stars");
    h += '<p class="note" style="margin:0 0 12px;text-align:right">ترتيب أسبوعي بين الأطفال اللي حبوا يشاركوا. بأسماء مستعارة بس — مفيش أسماء حقيقية. اللي مش عايز يشارك بيلعب كل حاجة عادي.</p>';
    if (RK.state === "down") {
      h += '<div class="stat"><b>الصدارة مش متاحة دلوقتي</b><p class="note" style="text-align:right;margin:6px 0 0">يمكن النت مقطوع أو الخدمة واقفة. كل حاجة تانية في التطبيق شغالة عادي.</p></div>';
      h += '<div class="row"><button class="btn soft" data-act="rkload">جرّب تاني</button></div>';
      return h;
    }
    if (!on) {
      h += '<div class="stat"><b>تحب تشارك؟</b>' +
        '<p class="note" style="text-align:right;margin:6px 0 10px">اكتب اسم مستعار (مش اسمك الحقيقي) ونجومك هتظهر لأسبوع واحد بس، وبعدها بتتصفّر.</p>' +
        '<input id="rknick" class="inp" maxlength="12" type="text" value="' + BK.esc(nick) + '" placeholder="مثال: النجمة">' +
        '<div class="row" style="margin-top:10px"><button class="btn" data-act="rkjoin">انضم للصدارة</button></div></div>';
      return h;
    }
    if (RK.state === "loading") return h + '<div class="stat">بنجيب الترتيب…</div>';
    h += '<div class="stat"><b>أنا: ' + BK.esc(nick) + '</b><div class="kpi" style="margin-top:8px"><div><b>' + (RK.mine === null ? "—" : BK.ar(RK.mine)) + '</b><span>نجمة</span></div><div><b>' + (RK.rank ? BK.ar(RK.rank) : "—") + '</b><span>ترتيبي</span></div></div>' +
      '<div class="row" style="margin-top:10px"><button class="btn small" data-act="rksend">حدّث نجومي</button><button class="btn soft small" data-act="rkout">شيلني</button></div></div>';
    h += '<div class="stat"><b>أول ' + BK.ar(RK.rows.length) + ' في الأسبوع ده</b>';
    if (!RK.rows.length) h += '<p class="empty" style="margin:6px 0">لسه محدش شارك الأسبوع ده.</p>';
    for (var i = 0; i < RK.rows.length; i++) {
      var r = RK.rows[i], mine = r.device_id === deviceId();
      h += '<div class="prow"' + (mine ? ' style="font-weight:800;color:#6d28d9"' : "") + '><span>' + BK.ar(i + 1) + '. ' + BK.esc(r.nick) + '</span><b>⭐ ' + BK.ar(r.score) + '</b></div>';
    }
    h += '</div><p class="note">الترتيب بيبدأ من الأول كل أسبوع. بنوريك مركزك وأول كام واحد بس.</p>';
    return h;
  };

  function join() {
    var el = document.getElementById("rknick");
    var n = el ? String(el.value || "").replace(/^\s+|\s+$/g, "") : "";
    if (n.length < 1) { alert("اكتب اسم مستعار."); return; }
    if (n.length > 12) n = n.slice(0, 12);
    ls(NK, n); ls(OK, "1");
    send();
  }
  function send() {
    var me = deviceId(), nick = ls(NK) || "", wk = weekKey();
    var score = (BK.stars().total || 0);
    RK.state = "loading"; BK.render();
    req("POST", "?on_conflict=device_id", [{ device_id: me, nick: nick, score: score, week: wk }], "resolution=merge-duplicates,return=minimal")
      .then(function () { return rankOf(score); })
      .then(function (r) { RK.mine = score; RK.rank = r; refresh(); })
      ["catch"](function () { RK.state = "down"; BK.render(); });
  }
  function leave() {
    if (!confirm("هتشيل اسمك من الصدارة؟ نجومك هتفضل على الجهاز.")) return;
    var me = deviceId();
    ls(OK, "0");
    req("DELETE", "?device_id=eq." + me)["catch"](function () {});
    RK.rows = []; RK.mine = null; RK.rank = 0; RK.state = "idle";
    BK.render();
  }

  document.addEventListener("click", function (ev) {
    var t = ev.target;
    while (t && t !== document.body && !(t.getAttribute && t.getAttribute("data-act"))) t = t.parentNode;
    if (!t || t === document.body || !t.getAttribute) return;
    var act = t.getAttribute("data-act");
    if (act === "rkjoin") join();
    else if (act === "rksend") send();
    else if (act === "rkout") leave();
    else if (act === "rkload") refresh();
  });

  AFTER.rank = function () { if (RK.state === "idle") refresh(); };
  AFTER.stars = function () {
    BK.app.innerHTML += '<div class="row" style="margin-top:10px"><button class="btn soft" data-act="go" data-to="#/rank">🏆 الصدارة</button></div>';
  };

  var prevAfter = window.BK_AFTER;
  window.BK_AFTER = function (p) {
    if (prevAfter) prevAfter(p);
    if (AFTER[p[0]]) AFTER[p[0]](p);
  };
  window.BK_RANK = { weekKey: weekKey, deviceId: deviceId, state: function () { return RK; } };
})();

if (location.hash && location.hash.indexOf("#/") === 0 && window.BK) window.BK.render();
