/* OpenBoards - anonymous usage stats. Random anonymous ID, no name/email/IP. Honors Do Not Track.
   Public pages only (never loaded on /admin). window.OBT.ev(kind, paper/page, extra, number) */
(function () {
  "use strict";
  var C = window.OB && OB.firebase, ua = navigator.userAgent, off = !C;
  try { if (localStorage.getItem("ob-notrack") === "1") off = true; } catch (e) {}
  if (navigator.doNotTrack === "1" || window.doNotTrack === "1" || navigator.webdriver ||
      /bot|crawl|spider|headless|lighthouse|preview|facebookexternalhit/i.test(ua)) off = true;
  var Q = [], uid = null, db, ref, TS, INC, tm = 0, day, dev, MAP = { pv: "pv", open: "opens", dl: "dls", zip: "zips", share: "shares", srch: "srch", err: "errs", read: "reads" };
  var cut = function (s, n) { return String(s).slice(0, n); };
  window.OBT = { ev: function (k, p, x, n) {
    if (off || Q.length > 150) return;
    Q.push({ k: k, p: p, x: x, n: n });
    if (uid && !tm) tm = setTimeout(function () { tm = 0; flush(); }, 4000);
  } };
  if (off) return;

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[data-share]");
    if (a) OBT.ev("share", a.dataset.share, location.pathname);
  });

  function load(src) { return new Promise(function (ok, bad) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = bad; document.head.appendChild(s); }); }
  function flush() {
    if (!uid || !Q.length) return;
    var u = {}, b = "v/" + uid + "/", c = {};
    Q.splice(0).forEach(function (e) {
      var o = { u: uid, t: TS, k: cut(e.k, 6) };
      if (e.p) o.p = cut(e.p, 80);
      if (e.x) o.x = cut(e.x, 100);
      if (typeof e.n === "number" && isFinite(e.n)) o.n = Math.round(e.n);
      u["log/" + ref.child("log").push().key] = o;
      if (MAP[e.k]) c[MAP[e.k]] = (c[MAP[e.k]] || 0) + 1;
      if (e.k === "read" && o.n) c.secs = (c.secs || 0) + Math.min(o.n, 3600);
      if (e.k === "srch" && o.n === 0) c.nores = (c.nores || 0) + 1;
    });
    for (var f in c) u[b + f] = INC(c[f]);
    u[b + "last"] = TS; u[b + "days/" + day] = 1;
    ref.update(u).catch(function () {});
  }
  function begin() {
    ref = db.ref("ob"); TS = firebase.database.ServerValue.TIMESTAMP; INC = firebase.database.ServerValue.increment;
    var d = new Date(); day = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var newSess = true, seen = false;
    try { newSess = !sessionStorage.getItem("ob-s"); sessionStorage.setItem("ob-s", "1"); seen = !!localStorage.getItem("ob-seen"); localStorage.setItem("ob-seen", "1"); } catch (e) {}
    var b = "v/" + uid + "/", u = {};
    u[b + "last"] = TS; u[b + "days/" + day] = 1; u[b + "dev"] = dev;
    u[b + "os"] = /Windows/.test(ua) ? "Windows" : /Android/.test(ua) ? "Android" : /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) ? "iOS" : /Mac OS X/.test(ua) ? "macOS" : /CrOS/.test(ua) ? "ChromeOS" : /Linux/.test(ua) ? "Linux" : "Other";
    u[b + "br"] = /Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /SamsungBrowser/.test(ua) ? "Samsung" : /Firefox|FxiOS/.test(ua) ? "Firefox" : /Chrome|CriOS/.test(ua) ? "Chrome" : /Safari/.test(ua) ? "Safari" : "Other";
    u[b + "sw"] = Math.min(screen.width || 0, 20000); u[b + "sh"] = Math.min(screen.height || 0, 20000);
    u[b + "lang"] = cut(navigator.language || "", 12);
    try { u[b + "tz"] = cut(Intl.DateTimeFormat().resolvedOptions().timeZone || "", 40); } catch (e) {}
    u[b + "th"] = document.documentElement.classList.contains("dark") ? "dark" : "light";
    if (newSess || !seen) u[b + "vis"] = INC(1);
    var first = Object.assign({}, u);
    if (!seen) {
      var h = ""; try { h = new URL(document.referrer).hostname; } catch (e) {}
      first[b + "ref"] = h && h !== location.hostname ? cut(h.replace(/^www\./, ""), 40) : "direct";
      var r = (new URLSearchParams(location.search).get("ref") || "").toLowerCase();
      if (/^[a-z0-9]{1,12}$/.test(r)) first[b + "src"] = r;
      first[b + "first"] = TS;
    }
    ref.update(first).catch(function () { return ref.update(u); }).catch(function () {});
    if (!seen) fetch("/api/geo").then(function (r) { return r.json(); }).then(function (g) {
      var x = {}; if (/^[A-Z]{2}$/.test(g.c)) x[b + "cc"] = g.c; if (/^[A-Z0-9]{1,8}$/.test(g.r)) x[b + "rg"] = g.r;
      if (Object.keys(x).length) ref.update(x).catch(function () {});
    }).catch(function () {});
    var on = db.ref("ob/online/" + uid);
    function beat() { if (!document.hidden) on.set({ t: TS, p: cut(location.pathname, 60), d: dev }).catch(function () {}); }
    beat(); on.onDisconnect().remove(); setInterval(beat, 45000);
    document.addEventListener("visibilitychange", function () { if (document.hidden) flush(); else beat(); });
    window.addEventListener("pagehide", flush);
    OBT.ev("pv", location.pathname);
    flush();
  }
  function start() {
    var G = "https://www.gstatic.com/firebasejs/10.12.2/";
    dev = /iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "tablet" : /Mobi|iPhone|iPod|Android/i.test(ua) ? "phone" : "desktop";
    load(G + "firebase-app-compat.js").then(function () { return load(G + "firebase-auth-compat.js"); })
      .then(function () { return load(G + "firebase-database-compat.js"); })
      .then(function () {
        var app = firebase.initializeApp(C, "ob-track"); db = app.database();
        return app.auth().signInAnonymously();
      }).then(function (r) { uid = r.user.uid; begin(); }).catch(function () {});
  }
  window.addEventListener("load", function () { setTimeout(start, 600); });
})();
