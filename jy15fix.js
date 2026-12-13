/* jy15fix.js — 修正历史第21课考点表述 */
(function () {
  var b = ((window.JY || {})["历史"] || {}).books || [];
  b.forEach(function (bk) {
    (bk.units || []).forEach(function (u) {
      (u[1] || []).forEach(function (L) {
        if (L[0] && L[0].indexOf("第21课") === 0) {
          L[1] = "印巴分治、非洲独立年（1960）、纳米比亚独立（1990）；不结盟运动（1961）；发展中国家的成就与困境（单一经济、债务）。易错：把政治独立当成完成现代化。考点：独立进程的关键年份、南南合作与南北对话的区别。";
        }
      });
    });
  });
})();
