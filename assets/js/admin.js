/* OpenBoards - /admin. Access is enforced by the Firebase database rules, not by this file:
   anyone else who signs in simply gets "permission denied" and is signed out. */
(function () {
  "use strict";
  var app = firebase.initializeApp(OB.firebase, "ob-admin"), auth = app.auth(), db = app.database();
  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };
  var NAMES = { math: "Mathematics", science: "Science", social: "Social Science", english: "English", hindi_a: "Hindi Course A", hindi_b: "Hindi Course B", ait: "AI / IT" };
  var KIND = { pv: "Viewed", open: "Opened paper", read: "Read", dl: "Downloaded", zip: "ZIP download", flt: "Filter", srch: "Searched", share: "Shared via", theme: "Theme", err: "Error" };
  var V = {}, L = [], ONL = {}, users = [], OPEN = {}, F = { d: "", o: false, q: "" }, timer;
  try { if (localStorage.getItem("ob-notrack") === null) localStorage.setItem("ob-notrack", "1"); } catch (e) {}

  function gate(msg) { $("app").hidden = true; $("gate").hidden = false; $("gmsg").textContent = msg || "Admin"; }
  $("go").onclick = function () {
    var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
    auth.signInWithPopup(p).catch(function (e) {
      if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) auth.signInWithRedirect(p);
      else gate("Sign-in failed.");
    });
  };
  $("out").onclick = function () { auth.signOut(); };
  function paintNT() { var on = localStorage.getItem("ob-notrack") === "1"; $("notrack").textContent = on ? "Not counting me" : "Counting me"; }
  $("notrack").onclick = function () { try { localStorage.setItem("ob-notrack", localStorage.getItem("ob-notrack") === "1" ? "0" : "1"); } catch (e) {} paintNT(); };
  $("refresh").onclick = function () { build(); render(); };
  auth.onAuthStateChanged(function (u) {
    clearInterval(timer);
    if (!u) { db.ref("ob").off(); listening = false; V = {}; L = []; users = []; return gate("Admin"); }
    db.ref("ob/v").limitToFirst(1).once("value").then(function () {
      $("gate").hidden = true; $("app").hidden = false; paintNT();
      db.ref("ob/online").on("value", function (s) { ONL = s.val() || {}; if (users.length) renderLive(); });
      listen(); timer = setInterval(function () { if (users.length) renderLive(); }, 20000);
    }).catch(function () { auth.signOut(); gate("Access denied."); });
  });

  /* ---------- helpers ---------- */
  var dk = function (d) { return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); };
  function ago(ms) { var s = Math.max(0, ms / 1000); if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + "m ago"; if (s < 86400) return Math.floor(s / 3600) + "h ago"; return Math.floor(s / 86400) + "d ago"; }
  function dt(t) { return t ? new Date(t).toLocaleString([], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "-"; }
  function ptitle(id) {
    var m = /^([a-z_]+)-(\d+)$/.exec(id || ""); if (!m || typeof DATA === "undefined" || !DATA[m[1]]) return id || "";
    var p = DATA[m[1]].filter(function (x) { return x.n === +m[2]; })[0];
    return p ? NAMES[m[1]] + " " + p.year + (p.exam ? " \u2013 " + p.exam : "") + (p.set ? " \u2013 Set " + p.set : "") + " \u2013 Paper " + p.yn : id;
  }
  function tally(list, fn) { var o = {}; list.forEach(function (x) { var k = fn(x); if (k == null || k === "") return; o[k] = (o[k] || 0) + 1; }); return Object.keys(o).map(function (k) { return [k, o[k]]; }).sort(function (a, b) { return b[1] - a[1]; }); }
  function kpi(l, v, s, live) { return '<div class="kpi' + (live ? " live" : "") + '"><b>' + esc(v) + "</b><span>" + esc(l) + "</span>" + (s ? "<i>" + esc(s) + "</i>" : "") + "</div>"; }
  function rows(a, max) { if (!a.length) return '<p class="mut">No data yet</p>'; var m = a[0][1] || 1; return '<ul class="rows">' + a.slice(0, max || 8).map(function (r) { return '<li><span class="lb" title="' + esc(r[0]) + '">' + esc(r[0]) + '</span><span class="bar"><i style="width:' + Math.max(3, r[1] / m * 100) + '%"></i></span><b>' + r[1] + "</b></li>"; }).join("") + "</ul>"; }
  function card(t, h) { return '<section class="card"><h3>' + esc(t) + "</h3>" + h + "</section>"; }
  function bars(v, lb) { var W = 600, H = 110, m = Math.max.apply(null, v.concat([1])), w = W / v.length; return '<svg class="chart" viewBox="0 0 ' + W + " " + (H + 16) + '">' + v.map(function (x, i) { var h = x / m * H; return '<rect x="' + (i * w + 1) + '" y="' + (H - h) + '" width="' + (w - 2) + '" height="' + (x ? Math.max(h, 1.5) : 0) + '" rx="2"><title>' + esc(lb[i]) + ": " + x + "</title></rect>"; }).join("") + '<text x="0" y="' + (H + 13) + '">' + esc(lb[0]) + '</text><text x="' + W + '" y="' + (H + 13) + '" text-anchor="end">' + esc(lb[lb.length - 1]) + "</text></svg>"; }
  function line(v, lb) { var W = 600, H = 110, m = Math.max.apply(null, v.concat([1])), n = Math.max(v.length - 1, 1); return '<svg class="chart" viewBox="0 0 ' + W + " " + (H + 16) + '"><polyline points="' + v.map(function (x, i) { return (i / n * W).toFixed(1) + "," + (H - x / m * H).toFixed(1); }).join(" ") + '"/><text x="0" y="' + (H + 13) + '">' + esc(lb[0]) + '</text><text x="' + W + '" y="' + (H + 13) + '" text-anchor="end">' + esc(lb[lb.length - 1]) + "</text></svg>"; }
  var isOn = function (id) { return ONL[id] && Date.now() - ONL[id].t < 100000; };

  /* ---------- data ---------- */
  var listening = false, rd = 0;
  function build() { users = Object.keys(V).map(function (id) { var u = V[id]; u.id = id; return u; }); }
  function sched() { if (rd) return; rd = setTimeout(function () { rd = 0; build(); render(); }, 1200); }
  function listen() {
    if (listening) return; listening = true;
    var v = db.ref("ob/v"), lg = db.ref("ob/log").limitToLast(5000);
    v.on("child_added", function (s) { V[s.key] = s.val(); sched(); });
    v.on("child_changed", function (s) { V[s.key] = s.val(); sched(); });
    v.on("child_removed", function (s) { delete V[s.key]; sched(); });
    lg.on("child_added", function (s) { L.push(s.val()); if (L.length > 5000) L.shift(); sched(); });
  }
  function sum(f) { return users.reduce(function (a, u) { return a + (u[f] || 0); }, 0); }
  function render() {
    var today = new Date(); today.setHours(0, 0, 0, 0);
    var days = [], lab = [], i, d;
    for (i = 29; i >= 0; i--) { d = new Date(today); d.setDate(d.getDate() - i); days.push(d); lab.push(d.toLocaleDateString([], { day: "numeric", month: "short" })); }
    var newPer = days.map(function (x) { var a = x.getTime(); return users.filter(function (u) { return u.first >= a && u.first < a + 864e5; }).length; });
    var actPer = days.map(function (x) { var k = dk(x); return users.filter(function (u) { return u.days && u.days[k]; }).length; });
    var cum = [], run = users.filter(function (u) { return u.first < days[0].getTime(); }).length;
    newPer.forEach(function (n) { run += n; cum.push(run); });
    function act(n) { var s = new Date(today); s.setDate(s.getDate() - n + 1); var ks = []; for (var j = 0; j < n; j++) { var q = new Date(s); q.setDate(q.getDate() + j); ks.push(dk(q)); } return users.filter(function (u) { return u.days && ks.some(function (k) { return u.days[k]; }); }).length; }
    function ret(n) { var el = 0, ok = 0; users.forEach(function (u) { if (!u.first) return; var f = new Date(u.first); f.setHours(0, 0, 0, 0); f.setDate(f.getDate() + n); if (f > today) return; el++; if (u.days && u.days[dk(f)]) ok++; }); return el ? Math.round(ok / el * 100) + "%" : "-"; }
    var dls = sum("dls") + sum("zips"), reads = sum("reads"), retPct = users.length ? Math.round(users.filter(function (u) { return u.vis > 1; }).length / users.length * 100) : 0;
    $("kpis").innerHTML =
      kpi("Online now", users.filter(function (u) { return isOn(u.id); }).length, "", true) + kpi("Total visitors", users.length) +
      kpi("New today", newPer[29]) + kpi("Active today", act(1)) + kpi("Active 7 days", act(7)) + kpi("Active 30 days", act(30)) +
      kpi("Papers opened", sum("opens")) + kpi("Downloads", dls, sum("dls") + " PDF / " + sum("zips") + " ZIP") + kpi("Shares", sum("shares")) +
      kpi("Searches", sum("srch"), sum("nores") + " found nothing") + kpi("Avg read time", reads ? Math.round(sum("secs") / reads) + "s" : "-") +
      kpi("Returning visitors", retPct + "%", "D1 " + ret(1) + " \u00b7 D7 " + ret(7) + " \u00b7 D30 " + ret(30));
    var hours = []; for (i = 0; i < 24; i++) hours.push(0);
    L.forEach(function (e) { if (e.k === "pv") hours[new Date(e.t).getHours()]++; });
    $("charts").innerHTML = card("New visitors per day (30 days)", bars(newPer, lab)) + card("Active visitors per day", bars(actPer, lab)) +
      card("Total visitors growth", line(cum, lab)) + card("Busy hours (page views, your local time)", bars(hours, ["12am", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "", "11pm"]));
    var by = function (k) { return L.filter(function (e) { return e.k === k; }); };
    var set = function (list) { var o = {}; list.forEach(function (e) { o[e.u] = 1; }); return Object.keys(o).length; };
    var fv = set(L.filter(function (e) { return e.k === "pv" && e.p === "/"; })), fp = set(L.filter(function (e) { return e.k === "pv" && e.p === "/papers"; })), fo = set(by("open")), fd = set(by("dl").concat(by("zip")));
    var shares = tally(by("share"), function (e) { return e.p; }), cnt = function (f) { return tally(users, function (u) { return u[f]; }); };
    var searches = tally(by("srch"), function (e) { return (e.x || "").toLowerCase(); });
    var fails = tally(by("srch").filter(function (e) { return e.n === 0; }), function (e) { return (e.x || "").toLowerCase(); });
    $("lists").innerHTML =
      card("Funnel (who got how far)", rows([["Visited home", fv], ["Opened /papers", fp], ["Opened a paper", fo], ["Downloaded", fd]], 4)) +
      card("Devices", rows(cnt("dev"))) + card("Operating systems", rows(cnt("os"))) + card("Browsers", rows(cnt("br"))) +
      card("Where visitors came from", rows(cnt("ref"))) + card("Share links that brought visitors", rows(cnt("src"))) +
      card("Share buttons used", rows(shares)) + card("Countries", rows(cnt("cc"))) + card("Theme", rows(cnt("th"))) +
      card("Top papers opened", rows(tally(by("open"), function (e) { return ptitle(e.p); }), 10)) +
      card("Top papers downloaded", rows(tally(by("dl"), function (e) { return ptitle(e.p); }), 10)) +
      card("ZIPs downloaded", rows(tally(by("zip"), function (e) { return e.p; }))) +
      card("Subjects looked at", rows(tally(by("flt").filter(function (e) { return e.p === "subject"; }), function (e) { return NAMES[e.x] || e.x; }))) +
      card("Years filtered", rows(tally(by("flt").filter(function (e) { return e.p === "year"; }), function (e) { return e.x; }))) +
      card("Top searches", rows(searches)) + card("Searches with no result (papers to add)", rows(fails)) +
      card("Recent errors", by("err").slice(-8).reverse().map(function (e) { return '<p class="mut">' + esc(dt(e.t)) + " \u00b7 " + esc(e.p) + " \u00b7 " + esc(e.x) + "</p>"; }).join("") || '<p class="mut">None</p>');
    $("note").textContent = "Lists and funnel use the latest " + L.length + " events. Counts on each visitor are all-time.";
    renderUsers();
  }
  function renderLive() { var n = users.filter(function (u) { return isOn(u.id); }).length, k = $("kpis").firstChild; if (k) k.querySelector("b").textContent = n; renderUsers(); }

  /* ---------- visitors ---------- */
  function row(u) {
    var on = isOn(u.id), dls = (u.dls || 0) + (u.zips || 0), now = Date.now();
    var h = '<details data-id="' + esc(u.id) + '"' + (OPEN[u.id] ? " open" : "") + "><summary>" +
      '<span class="st' + (on ? " on" : "") + '"><i></i>' + (on ? "Online" : "Seen " + ago(now - u.last)) + "</span>" +
      '<span class="tag">' + esc(u.dev || "?") + "</span><code>" + esc(u.id.slice(0, 6)) + "</code>" +
      '<span class="num"><b>' + (u.vis || 0) + "</b> visits</span><span class=\"num\"><b>" + dls + "</b> downloads</span><span class=\"num\"><b>" + (u.shares || 0) + "</b> shares</span></summary>";
    if (!OPEN[u.id]) return h + "</details>";
    var f = function (l, v) { return "<div><span>" + esc(l) + "</span>" + esc(v == null || v === "" ? "-" : v) + "</div>"; };
    var ev = L.filter(function (e) { return e.u === u.id; }).slice(-15).reverse().map(function (e) {
      var w = e.k === "read" ? "Read " + ptitle(e.p) + " for " + e.n + "s" : e.k === "srch" ? 'Searched "' + (e.x || "") + '" (' + e.n + " results)" : e.k === "share" ? "Shared via " + e.p : e.k === "flt" ? "Filter " + e.p + ": " + e.x : e.k === "pv" ? "Viewed " + e.p : e.k === "err" ? "Error " + e.p + " " + (e.x || "") : (KIND[e.k] || e.k) + " " + ptitle(e.p);
      return "<li><time>" + esc(dt(e.t)) + "</time><span>" + esc(w) + "</span></li>";
    }).join("");
    return h + '<div class="ud"><div class="dg">' +
      f("Device", u.dev) + f("System", u.os) + f("Browser", u.br) + f("Screen", u.sw ? u.sw + " x " + u.sh : "") + f("Language", u.lang) + f("Time zone", u.tz) +
      f("Country", u.cc ? u.cc + (u.rg ? " / " + u.rg : "") : "") + f("Came from", u.ref) + f("Share link", u.src) + f("First seen", dt(u.first)) + f("Last seen", dt(u.last)) +
      f("Days active", u.days ? Object.keys(u.days).length : 0) + f("Papers opened", u.opens || 0) + f("PDF downloads", u.dls || 0) + f("ZIP downloads", u.zips || 0) +
      f("Searches", (u.srch || 0) + " (" + (u.nores || 0) + " empty)") + f("Time reading", (u.secs || 0) + "s") + f("Theme", u.th) + f("Errors", u.errs || 0) +
      f("On page now", on ? ONL[u.id].p : "") + f("Full ID", u.id) + '</div><ul class="ev">' + (ev || '<li class="mut">No recent events</li>') + "</ul></div></details>";
  }
  function renderUsers() {
    var q = F.q.toLowerCase(), list = users.filter(function (u) { return (!F.d || u.dev === F.d) && (!F.o || isOn(u.id)) && (!q || u.id.toLowerCase().indexOf(q) > -1); });
    list.sort(function (a, b) { return (isOn(b.id) - isOn(a.id)) || (b.last - a.last); });
    $("ucount").textContent = "(" + list.length + ")";
    $("users").innerHTML = list.slice(0, 150).map(row).join("") || '<p class="mut">No visitors yet</p>';
  }
  $("users").addEventListener("toggle", function (e) { var d = e.target; if (!d.dataset || !d.dataset.id) return; if (d.open) { if (!OPEN[d.dataset.id]) { OPEN[d.dataset.id] = 1; renderUsers(); } } else delete OPEN[d.dataset.id]; }, true);
  $("uq").oninput = function () { F.q = this.value; renderUsers(); };
  $("ud").onchange = function () { F.d = this.value; renderUsers(); };
  $("uo").onchange = function () { F.o = this.checked; renderUsers(); };
})();
