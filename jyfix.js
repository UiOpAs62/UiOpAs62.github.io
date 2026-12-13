/* jyfix.js — 讲义数据小脗正 */
(function () {
  var J = window.JY || {};
  Object.keys(J).forEach(function (k) {
    (J[k].books || []).forEach(function (b) {
      (b.units || []).forEach(function (u) {
        (u[1] || []).forEach(function (L) {
          if (typeof L[0] === 'string') {
            L[0] = L[0].replace(/^第77课/, '第7课').replace(/第七十七课/, '第7课');
          }
        });
      });
    });
  });
})();
