/* lxvfix.js — 修正：点击任何学科按钮都同步记忆所选学科 */
(function () {
  function setPick(sub) {
    var seg = document.querySelector('#vSeg button.on');
    var st = seg ? (seg.getAttribute('data-s') || 'senior') : 'senior';
    window.__vPick = { st: st, sub: sub };
    if (window.S) { window.S.sub = sub; window.S.stage = st; }
  }
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#vSubj button, #vSubj .vchip') : null;
    if (!t) return;
    var sub = t.getAttribute('data-vs') || (t.textContent || '').trim();
    if (!sub) return;
    setPick(sub);
    try { if (window.vBuild) window.vBuild(); } catch (err) {}
  }, true);
  document.addEventListener('click', function (e) {
    var t = e.target && e.target.closest ? e.target.closest('#vSeg button') : null;
    if (!t) return;
    var st = t.getAttribute('data-s');
    if (!st) return;
    if (!window.__vPick) window.__vPick = {};
    window.__vPick.st = st;
  }, true);
})();
