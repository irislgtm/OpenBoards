/* OpenBoards - site settings. Edit this file, not the app code.
   releases : where the "Download ZIP" files live (a GitHub Release in your repo).
   pdfBase  : where each subject's PDFs are served from.
              ""  = this same site (the papers/<subject>/ folders in this repo).
              If the site ever gets too big for GitHub Pages (1 GB), move some subjects to a second
              repo with its own Pages site and put its address here, for example:
              science: "https://meoponly.github.io/OpenBoards-papers/"  */
window.OB = {
  firebase: {
    apiKey: "AIzaSyD1WCOzRfz13BBTGnwMLOcNrdJcTxa5Wrs",
    authDomain: "meoponly-dev.firebaseapp.com",
    databaseURL: "https://meoponly-dev-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "meoponly-dev",
    appId: "1:842770018994:web:eb2bdf96a9f135a9220fab"
  },
  repo: "https://github.com/meoponly/OpenBoards",
  releases: "https://github.com/meoponly/OpenBoards/releases/download/v1.0.0/",
  pdfBase: { math: "", science: "", social: "", english: "", hindi_a: "", hindi_b: "", ait: "" }
};

/* Per-year paper numbers. Every paper keeps its permanent id (`n`, used in links, stats and file names);
   `yn` is only the number people see: it restarts at 1 for each subject + year and runs 1, 2, 3 ...
   Order inside a year: Main, then Compartment, then Sample; then set / paper code; then `n`.
   Computed here, so adding a paper to papers.js needs no extra numbering work. */
(function () {
  if (typeof DATA === "undefined") return;
  var EXAM = { Main: 0, Compartment: 1, Sample: 2 };
  function cmp(a, b) {
    var ea = EXAM[a.exam] != null ? EXAM[a.exam] : 9, eb = EXAM[b.exam] != null ? EXAM[b.exam] : 9;
    return (ea - eb) || ((+a.set || 0) - (+b.set || 0)) || (a.n - b.n);
  }
  Object.keys(DATA).forEach(function (k) {
    var by = {};
    DATA[k].forEach(function (p) { (by[p.year] = by[p.year] || []).push(p); });
    Object.keys(by).forEach(function (y) {
      by[y].sort(cmp).forEach(function (p, i) { p.yn = i + 1; });
    });
  });
})();
