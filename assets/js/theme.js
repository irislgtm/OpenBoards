/* OpenBoards - light/dark toggle. Saved choice is applied by a tiny inline script in each <head>. */
(function () {
  var root = document.documentElement;
  var SUN = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>';
  function paint() {
    var dark = root.classList.contains("dark");
    document.querySelectorAll("[data-theme-toggle]").forEach(function (b) {
      b.innerHTML = (dark ? SUN : MOON) + '<span class="truncate">' + (dark ? "Light mode" : "Dark mode") + "</span>";
      b.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
    });
  }
  document.addEventListener("click", function (e) {
    if (!e.target.closest("[data-theme-toggle]")) return;
    var dark = root.classList.toggle("dark");
    try { localStorage.setItem("ob-theme", dark ? "dark" : "light"); } catch (err) {}
    if (window.OBT) OBT.ev("theme", dark ? "dark" : "light");
    paint();
  });
  paint();
})();
