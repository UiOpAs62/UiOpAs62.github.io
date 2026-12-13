/* lxvrun.js — 并行加载讲义数据，再串行加载渲染器（提速） */
(function () {
  var DATA = ['lxvstyle.js','sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','jy1.js','jy2.js','jy3.js','jy4.js','jy5.js','jy6.js','jy7.js','jy8.js','jy9.js','jy10.js','jy11.js','jy12.js','jy13.js'];
  var UI = ['lxvid.js','lxjyui.js'];

  function one(f, cb) {
    var s = document.createElement('script');
    s.src = '/' + f + '?t=' + Date.now();
    s.onload = s.onerror = cb;
    (document.head || document.body).appendChild(s);
  }
  function many(list, done) {
    var n = 0, len = list.length;
    if (!len) { done(); return; }
    list.forEach(function (f) { one(f, function () { if (++n >= len) done(); }); });
  }
  function ready() { return window.JY && Object.keys(window.JY).length > 0; }

  function boot() {
    if (window.__lxchain) return;
    window.__lxchain = 1;
    many(DATA, function () {
      many(UI, function () {
        try { if (window.vBuild) window.vBuild(); } catch (e) {}
        try { if (window.renderGrid) window.renderGrid(); } catch (e) {}
        if (!document.getElementById('lxjya')) {
          var a = document.createElement('a');
          a.id = 'lxjya'; a.href = './jiangyi.html'; a.textContent = '站内讲义';
          a.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:99;background:#14457a;color:#fff;padding:9px 14px;border-radius:22px;font-size:13px;text-decoration:none;box-shadow:0 4px 14px rgba(20,69,122,.35)';
          (document.body || document.documentElement).appendChild(a);
        }
      });
    });
  }

  boot();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', function () { setTimeout(function () { if (!ready()) { window.__lxchain = 0; boot(); } }, 700); });
  }
  setTimeout(function () { if (!ready()) { window.__lxchain = 0; boot(); } }, 2000);
})();
