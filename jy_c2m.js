/* jy_c2m.js — 把初中“道德与法治”从“政治”学科迁到“道法”学科（引用搬移，不复制） */
window.JY = window.JY || {};
(function () {
  var pol = window.JY["政治"] && window.JY["政治"].books;
  if (!pol || !pol.length) return;
  var dao = window.JY["道法"] = window.JY["道法"] || { books: [] };
  for (var i = pol.length - 1; i >= 0; i--) {
    var b = pol[i];
    if (b && /道德与法治/.test(b.book || "")) {
      var same = false;
      for (var j = 0; j < dao.books.length; j++) { if (dao.books[j].book === b.book) { same = true; break; } }
      if (!same) dao.books.push(b);
      pol.splice(i, 1);
    }
  }
})();
