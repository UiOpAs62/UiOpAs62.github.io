/* lxvrun.js — 串行加载站内讲义与课程数据 */
(function () {
  var FS = ['lxvstyle.js','sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','jy1.js','jy2.js','jy3.js','jy4.js','jy5.js','jy6.js','jy7.js','jy8.js','jy9.js','jy10.js','jy11.js','jy12.js','jy13.js','lxvid.js','lxjyui.js'];

  function loadAll(done) {
    var i = 0;
    (function nx() {
      if (i >= FS.length) { if (done) done(); return; }
      var s = document.createElement('script');
      s.src = '/' + FS[i] + '?t=' + Date.now();
      s.onload = function () { i++; nx(); };
      s.onerror = function () { i++; nx(); };
      (document.head || document.body).appendChild(s);
    })();
  }

  function ready() { return window.JY && Object.keys(window.JY).length > 0; }

  function boot() {
    if (window.__lxchain) return;
    window.__lxchain = 1;
    loadAll(function () {
      try { if (window.vBuild) window.vBuild(); } catch (e) {}
      try { if (window.renderGrid) window.renderGrid(); } catch (e) {}
      var a = document.createElement('a');
      a.href = './jiangyi.html'; a.textContent = '站内讲义';
      a.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:99;background:#14457a;color:#fff;padding:9px 14px;border-radius:22px;font-size:13px;text-decoration:none;box-shadow:0 4px 14px rgba(20,69,122,.35)';
      (document.body || document.documentElement).appendChild(a);
    });
  }

  boot();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', function () { setTimeout(function () { if (!ready()) { window.__lxchain = 0; boot(); } }, 900); });
  }
  setTimeout(function () { if (!ready()) { window.__lxchain = 0; boot(); } }, 2500);
})();
