/* lxvadd.js — 给视频页补小学科学、道法学科入口 */
(function () {
  var EXTRA = ['科学', '道法'];
  function ensure() {
    var wrap = document.getElementById('vSubj');
    if (!wrap) return;
    EXTRA.forEach(function (sub) {
      if (!((window.JY || {})[sub] || {}).books) return;
      if (wrap.querySelector('[data-vs="' + sub + '"]')) return;
      var b = document.createElement('button');
      b.className = 'vchip';
      b.setAttribute('data-vs', sub);
      b.textContent = sub;
      b.addEventListener('click', function () {
        var seg = document.querySelector('#vSeg button.on');
        var st = seg ? (seg.getAttribute('data-s') || 'primary') : 'primary';
        window.__vPick = { st: st, sub: sub };
        if (window.S) { window.S.sub = sub; window.S.stage = st; }
        Array.prototype.forEach.call(wrap.querySelectorAll('button'), function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        setTimeout(function () { try { window.vBuild(); } catch (e) {} }, 30);
      }, true);
      wrap.appendChild(b);
    });
  }
  setInterval(function () { try { ensure(); } catch (e) {} }, 700);
})();
