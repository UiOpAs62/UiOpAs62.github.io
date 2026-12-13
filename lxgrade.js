/* lxgrade.js — 年级按钮按学段生成（一~六 / 七~九 / 高一~高三），按年级筛题与筛册 */
(function () {
  var G = {
    primary: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'],
    junior: ['七年级', '八年级', '九年级'],
    senior: ['高一', '高二', '高三']
  };
  var ALIAS = { math: '数学', chinese: '语文', chi: '语文', eng: '英语', english: '英语', phy: '物理', physics: '物理', chem: '化学', bio: '生物', history: '历史', geo: '地理', pol: '政治', politics: '政治' };
  var cur = {};
  var KW = {};
  var STOP = { '概念': 1, '应用': 1, '复习': 1, '小结': 1, '习题': 1, '探究': 1, '基本': 1, '一般': 1, '简单': 1, '实际': 1, '综合': 1, '初步': 1, '认识': 1, '性质': 1, '运算': 1, '练习': 1, '整理': 1, '单元': 1 };

  function st() { try { return (typeof S !== 'undefined' && S.stage) || 'senior'; } catch (e) { return 'senior'; } }
  function sj() { try { return (typeof S !== 'undefined' && S.sub) || 'math'; } catch (e) { return 'math'; } }
  function nm(sub) {
    try { if (typeof subName === 'function') { var n = subName(sub); if (n && window.JY && window.JY[n]) return n; } } catch (e) { }
    if (window.JY && window.JY[sub]) return sub;
    return ALIAS[sub] || sub;
  }
  function key() { return st() + '|' + sj(); }

  function gradesFor() {
    var list = (G[st()] || G.senior).slice();
    var J = window.JY && window.JY[nm(sj())];
    if (J && J.books && J.books.length) {
      var have = {}, i;
      for (i = 0; i < J.books.length; i++) have[J.books[i].grade] = 1;
      var f = [];
      for (i = 0; i < list.length; i++) if (have[list[i]]) f.push(list[i]);
      if (f.length) return f;
    }
    return list;
  }

  function tokens(s, out, seen) {
    var seg = String(s || '').split(/[^\u4e00-\u9fa5]+/), i, j, w;
    for (i = 0; i < seg.length; i++) {
      var t = seg[i];
      if (!t || t.length < 3) continue;
      for (var a = 0; a + 3 <= t.length; a++) {
        for (j = 5; j >= 3; j--) {
          w = t.substr(a, j);
          if (w.length < 3 || STOP[w] || seen[w]) continue;
          seen[w] = 1; out.push(w);
          break;
        }
      }
    }
  }

  function kws(sub, grade) {
    var k = sub + '|' + grade;
    if (KW[k]) return KW[k];
    var out = [], seen = {}, found = 0;
    var J = window.JY && window.JY[sub];
    var m = /考点[:：]([^。；]{6,120})|易错[:：]([^。；]{6,120})/g;
    if (J && J.books) {
      for (var i = 0; i < J.books.length; i++) {
        var b = J.books[i];
        if (b.grade !== grade) continue;
        found++;
        for (var x = 0; x < b.units.length; x++) {
          var les = b.units[x][1];
          for (var y = 0; y < les.length; y++) {
            tokens(les[y][0], out, seen);
            var txt = String(les[y][1] || ''), mm;
            m.lastIndex = 0;
            while ((mm = m.exec(txt))) tokens(mm[1] || mm[2], out, seen);
          }
        }
      }
    }
    if (!found && window.LXS && window.LXS[sub]) {
      var L = window.LXS[sub];
      for (var bk in L) {
        if (!L.hasOwnProperty(bk) || bk.indexOf(grade) !== 0) continue;
        var units = L[bk] || [];
        for (var u = 0; u < units.length; u++) {
          var ls = units[u][1] || [];
          for (var v = 0; v < ls.length; v++) {
            tokens(ls[v][0], out, seen);
            var t2 = String(ls[v][1] || ''), m2;
            m.lastIndex = 0;
            while ((m2 = m.exec(t2))) tokens(m2[1] || m2[2], out, seen);
          }
        }
      }
    }
    KW[k] = out;
    return out;
  }

  function wrapPool() {
    var op = window.pool;
    if (typeof op !== 'function' || op.__gx) return false;
    var f = function (stage, sub) {
      var all = op(stage, sub) || [];
      try {
        var g = cur[stage + '|' + sub];
        if (!g) return all;
        var kw = kws(nm(sub), g);
        if (!kw.length) return all;
        var hit = [], i, j;
        for (i = 0; i < all.length; i++) {
          var q = String((all[i] && all[i].q) || '');
          if (!q) continue;
          var best = 0;
          for (j = 0; j < kw.length; j++) {
            var w = kw[j];
            if (w.length > best && q.indexOf(w) >= 0) best = w.length;
          }
          if (best >= 3) hit.push({ it: all[i], s: best });
        }
        if (hit.length >= 6) {
          hit.sort(function (a, b) { return b.s - a.s; });
          var out = [];
          for (i = 0; i < hit.length; i++) out.push(hit[i].it);
          return out;
        }
      } catch (e) { }
      return all;
    };
    f.__gx = 1;
    window.pool = f;
    return true;
  }

  function build(bar) {
    var list = gradesFor(), active = cur[key()] || '', i;
    var sig = st() + '#' + list.join(',') + '#' + active;
    if (bar.getAttribute('data-gx') === sig) return;
    bar.setAttribute('data-gx', sig);
    bar.innerHTML = '';
    var lb = document.createElement('span');
    lb.className = 'glb';
    lb.textContent = '选年级：';
    bar.appendChild(lb);
    var all = [{ g: '', t: '全部' }];
    for (i = 0; i < list.length; i++) all.push({ g: list[i], t: list[i] });
    for (i = 0; i < all.length; i++) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'gchip' + (active === all[i].g ? ' on' : '');
      b.setAttribute('data-g', all[i].g);
      b.textContent = all[i].t;
      bar.appendChild(b);
    }
  }

  function fixTitle() {
    var t = document.getElementById('quizTitle');
    if (!t) return;
    var g = cur[key()] || '';
    var txt = t.textContent.replace(/\s*·\s*(全部|一年级|二年级|三年级|四年级|五年级|六年级|七年级|八年级|九年级|高一|高二|高三)\s*$/, '');
    t.textContent = g ? txt + ' · ' + g : txt;
  }

  function gradeOfBook(nm2) {
    var s = String(nm2 || '');
    var P = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '七年级', '八年级', '九年级'];
    for (var i = 0; i < P.length; i++) if (s.indexOf(P[i]) === 0) return P[i];
    if (s.indexOf('选择性必修上册') === 0 || s.indexOf('选择性必修中册') === 0) return '高二';
    if (s.indexOf('选择性必修下册') === 0) return '高三';
    if (s.indexOf('选择性必修') === 0) return '高二';
    if (s.indexOf('必修') === 0) return '高一';
    return '';
  }

  function applyFilter() {
    var stage = st(), sel = cur[key()] || '';
    var allow = G[stage] || G.senior;
    var grps = document.querySelectorAll('#courseBody details.grp'), i, changed = 0, shown = 0;
    for (i = 0; i < grps.length; i++) {
      var d = grps[i];
      var sn = d.querySelector('summary span');
      var bk = sn ? sn.textContent : '';
      var g = gradeOfBook(bk), ok;
      if (g) ok = allow.indexOf(g) >= 0 && (!sel || g === sel);
      else ok = (stage === 'senior' && (!sel || sel === '高一'));
      var hide = !ok;
      if (hide && d.style.display !== 'none') { d.style.display = 'none'; changed++; }
      else if (!hide && d.style.display === 'none') { d.style.display = ''; changed++; }
      if (ok) shown++;
    }
    var tipId = 'lxgTip', tip = document.getElementById(tipId);
    if (!changed) { if (tip) tip.style.display = 'none'; return; }
    if (!tip) {
      tip = document.createElement('div');
      tip.id = tipId;
      tip.className = 'gtip';
      var cb = document.getElementById('courseBody');
      if (cb && cb.parentNode) cb.parentNode.insertBefore(tip, cb);
    }
    var stName = { primary: '小学', junior: '初中', senior: '高中' }[stage] || '';
    tip.style.display = 'block';
    tip.textContent = '当前只看' + stName + (sel ? ' · ' + sel : '') + '：共 ' + shown + ' 个单元。点上方「选年级」可只看某一个年级。';
  }

  function ensureCourseBar() {
    var body = document.getElementById('courseBody');
    var p = document.getElementById('p-course');
    if (!body || !p || p.className.indexOf('hide') >= 0) return;
    if (body.querySelector('.gbar')) return;
    var bar = document.createElement('div');
    bar.className = 'gbar';
    body.insertBefore(bar, body.firstChild);
    build(bar);
  }

  function tick() {
    try { wrapPool(); } catch (e) { }
    try { ensureCourseBar(); } catch (e) { }
    var bars = document.querySelectorAll('.gbar'), i;
    for (i = 0; i < bars.length; i++) { try { build(bars[i]); } catch (e) { } }
    try { applyFilter(); } catch (e) { }
    fixTitle();
  }

  if (!window.__lxgxEvt) {
    window.__lxgxEvt = 1;
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('.gchip') : null;
      if (!b || !b.closest('.gbar')) return;
      e.preventDefault();
      e.stopPropagation();
      cur[key()] = b.getAttribute('data-g') || '';
      var q = document.getElementById('p-quiz');
      var p = document.getElementById('p-paper');
      try {
        if (q && q.className.indexOf('hide') < 0 && typeof window.startQuiz === 'function') window.startQuiz();
        else if (p && p.className.indexOf('hide') < 0 && typeof window.paperList === 'function') window.paperList();
      } catch (err) { }
      setTimeout(tick, 0); setTimeout(tick, 80); setTimeout(tick, 400);
    }, true);
  }

  tick();
  setInterval(function () { try { tick(); } catch (e) { } }, 700);
  window.__lxGrade = { reset: function () { cur = {}; }, state: cur };
})();
