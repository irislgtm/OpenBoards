/* OpenBoards - PDF display. Desktop uses the browser's own PDF viewer in an iframe.
   Phones and tablets (iPad / Android) cannot scroll or even show PDFs in an iframe,
   so there each page is drawn with PDF.js into a normal scrollable column. */
(function () {
  var B = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/", loading, token = 0;
  var touch = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1) ||
    (window.matchMedia && matchMedia("(pointer:coarse)").matches);

  function load() {
    if (window.pdfjsLib) return Promise.resolve();
    return loading || (loading = new Promise(function (ok, bad) {
      var s = document.createElement("script");
      s.src = B + "pdf.min.js";
      s.onload = function () { pdfjsLib.GlobalWorkerOptions.workerSrc = B + "pdf.worker.min.js"; ok(); };
      s.onerror = function () { loading = null; bad(new Error("pdfjs-script-blocked")); };
      document.head.appendChild(s);
    }));
  }
  function show(box, frame, url) {
    var t = ++token;
    if (!touch) { box.hidden = true; frame.hidden = false; frame.src = url; return; }
    frame.hidden = true; frame.src = "about:blank";
    box.hidden = false; box.scrollTop = 0;
    box.innerHTML = '<div class="pdf-msg">Loading paper…</div>';
    load().then(function () { return pdfjsLib.getDocument(url).promise; }).then(function (pdf) {
      if (t !== token) return;
      box.innerHTML = "";
      var w = Math.max(box.clientWidth - 16, 200), dpr = Math.min(window.devicePixelRatio || 1, 2);
      var chain = Promise.resolve();
      for (var n = 1; n <= pdf.numPages; n++) (function (n) {
        chain = chain.then(function () {
          if (t !== token) return;
          return pdf.getPage(n).then(function (page) {
            if (t !== token) return;
            var sc = w / page.getViewport({ scale: 1 }).width, vp = page.getViewport({ scale: sc * dpr });
            var c = document.createElement("canvas");
            c.width = vp.width; c.height = vp.height;
            c.style.width = w + "px"; c.style.height = vp.height / dpr + "px";
            box.appendChild(c);
            return page.render({ canvasContext: c.getContext("2d"), viewport: vp }).promise;
          });
        });
      })(n);
      return chain;
    }).catch(function (err) {
      var why = (err && (err.name || err.message)) || "unknown";
      if (window.OBT) OBT.ev("err", "pdf", (why + " " + url.slice(-60)).slice(0, 100));
      if (t === token) box.innerHTML = '<div class="pdf-msg">Could not show this paper here. <a href="' + url + '" download>Download the PDF</a></div>';
    });
  }
  function stop(box, frame) { token++; box.innerHTML = ""; frame.src = "about:blank"; }
  window.OBPdf = { show: show, stop: stop };
})();
