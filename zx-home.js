/* zx-home.js — 首页统一“年级 / 学期”选择器：讲义、视频课、练习、试卷、高考真题六个模块都按同一选择出内容
   规则（与用户约定一致）：
     ① 讲义   只列所选年级、所选学期（上册 / 下册）的讲义，按 册 → 单元 → 课
     ② 视频课 同上，并对应到具体单元、课时
     ③ 练习   严格按年级 + 学期 + 单元出题（所选单元题目不足 6 题时退回年级题并在标题注明）
     ④ 试卷   按年级出卷（每科若干套，每套 10 题）
     ⑤ 错题本 只显示用户实际做错的题（原有逻辑，不改）
     ⑥ 高考真题 高中（高三）显示全部学科；地区默认塔城地区，点地区即出该地区卷子 */
(function () {
  var G = { primary: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'], junior: ['七年级', '八年级', '九年级'], senior: ['高一', '高二', '高三'] };
  var SMN2 = { primary: '小学', junior: '初中', senior: '高中' };
  var TERMS = ['上册', '下册'];
  var XJ = ['塔城地区', '乌鲁木齐市', '克拉玛依市', '吐鲁番市', '哈密市', '昌吉回族自治州', '博尔塔拉蒙古自治州', '巴音郭楞蒙古自治州', '阿克苏地区', '克孜勒苏柯尔克孜自治州', '喀什地区', '和田地区', '伊犁哈萨克自治州', '阿勒泰地区'];
  var GKSUB = ['语文', '数学', '英语', '物理', '化学', '生物', '政治', '历史', '地理'];

  function S() { return window.S || {}; }
  function st() { return S().stage || 'senior'; }
  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function sn(id) { try { return window.subName ? subName(id) : id; } catch (e) { return id; } }
  function loadGT() { try { return JSON.parse(localStorage.getItem('zx_gt') || '{}') || {}; } catch (e) { return {}; } }
  function saveGT() { try { localStorage.setItem('zx_gt', JSON.stringify({ g: S().grade || '', t: S().term || '', st: st() })); } catch (e) { } }
  function termOf(bn) {
    var s = String(bn || '');
    if (/上册/.test(s)) return '上册';
    if (/下册/.test(s)) return '下册';
    var m = /第([一二三四])册/.exec(s);
    return m ? ((m[1] === '一' || m[1] === '三') ? '上册' : '下册') : '';
  }

  /* ---------- 讲义库按当前年级 / 学期取册 ---------- */
  function jyName(id) { return sn(id); }
  function booksNow(id) {
    var name = jyName(id), J = (window.JY || {})[name], out = [];
    var allow = G[st()] || G.senior;
    (J && J.books || []).forEach(function (b) {
      if (!b || allow.indexOf(b.grade) < 0) return;
      if (S().grade && b.grade !== S().grade) return;
      if (S().term && termOf(b.book) && termOf(b.book) !== S().term) return;
      var k = (b.book || '') + '|' + (b.grade || '');
      if (out.some(function (x) { return x.__k === k; })) return;
      b.__k = k; out.push(b);
    });
    return out;
  }
  function lessonsNow(id) { var n = 0; booksNow(id).forEach(function (b) { (b.units || []).forEach(function (u) { n += (u[1] || []).length; }); }); return n; }
  function unitsNow(id) {
    var out = [];
    booksNow(id).forEach(function (b) { (b.units || []).forEach(function (u) { out.push({ book: b.book, unit: u[0], lessons: (u[1] || []) }); }); });
    return out;
  }

  /* ---------- 题库：年级 / 学期 / 单元 过滤（包在最外层，按需退回） ---------- */
  function toks(list) {
    var out = [], seen = {};
    (list || []).forEach(function (L) {
      var seg = String(L && L[0] || '').split(/[^\u4e00-\u9fa5]+/);
      seg.forEach(function (t) {
        if (t.length < 3) return;
        for (var a = 0; a + 3 <= t.length; a++) { var w = t.substr(a, Math.min(4, t.length - a)); if (w.length < 3 || seen[w]) continue; seen[w] = 1; out.push(w); if (out.length > 400) return; }
      });
    });
    return out;
  }
  function unitLessons(id) {
    var u = S().unit; if (!u) return null;
    var hit = null;
    unitsNow(id).forEach(function (x) { if (!hit && x.unit === u.unit && x.book === u.book) hit = x; });
    return hit;
  }
  function wrapPool() {
    var op = window.pool;
    if (typeof op !== 'function' || op.__zx) return;
    var f = function (stage, sub) {
      var all = op(stage, sub) || [];
      try {
        var ul = unitLessons(sub);
        if (!ul) return all;
        var kw = toks(ul.lessons), hit = [], i, j;
        for (i = 0; i < all.length; i++) {
          var q = String((all[i] && all[i].q) || ''), best = 0;
          for (j = 0; j < kw.length; j++) if (kw[j].length > best && q.indexOf(kw[j]) >= 0) best = kw[j].length;
          if (best >= 3) hit.push({ it: all[i], s: best });
        }
        if (hit.length >= 6) { hit.sort(function (a, b) { return b.s - a.s; }); window.__zxUnitFallback = 0; return hit.map(function (h) { return h.it; }); }
        window.__zxUnitFallback = 1;
      } catch (e) { }
      return all;
    };
    f.__zx = 1; window.pool = f;
  }
  function setGradeFilter() {
    try { if (window.__lxGrade && window.__lxGrade.state) window.__lxGrade.state[(st() + '|' + (S().sub || ''))] = S().grade || ''; } catch (e) { }
  }

  /* ---------- 首页选择条：年级 + 学期 ---------- */
  function css() {
    if (document.getElementById('zxgtCSS')) return;
    var s = document.createElement('style'); s.id = 'zxgtCSS';
    s.textContent = '#zxGT{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 10px;font-size:13px}'
      + '#zxGT .glb{color:#666;margin-right:2px}#zxGT .gchip{padding:6px 13px;border:1px solid #d6e0ec;background:#fff;border-radius:999px;font-size:13px;color:#14457a;cursor:pointer}'
      + '#zxGT .gchip.on{background:#a8201d;color:#fff;border-color:#a8201d}#zxGT .gsep{width:1px;height:18px;background:#e2eaf4;margin:0 6px}'
      + '#gkPanel{background:#fff;border:1px solid #e6edf5;border-radius:12px;padding:12px;margin:0 0 12px}'
      + '#gkPanel .st{font-size:14px;color:#a8201d;font-weight:700;margin:0 0 8px;padding-left:9px;border-left:4px solid #a8201d}'
      + '#gkPanel .gbar{display:flex;align-items:center;gap:6px;flex-wrap:wrap;margin:0 0 8px}#gkPanel .glb{font-size:13px;color:#666}#gkPanel .gchip{padding:6px 12px;border:1px solid #d6e0ec;background:#fff;border-radius:999px;font-size:13px;color:#14457a;cursor:pointer}#gkPanel .gchip.on{background:#a8201d;color:#fff;border-color:#a8201d}#gkPanel .hint{font-size:12px;color:#7b8794;line-height:1.7;margin:6px 0 0}'
      + '#quizUnits{display:flex;gap:6px;flex-wrap:wrap;margin:0 0 10px}#quizUnits .gchip{padding:5px 11px;border:1px solid #d6e0ec;background:#fff;border-radius:999px;font-size:12px;color:#14457a;cursor:pointer}#quizUnits .gchip.on{background:#14457a;color:#fff;border-color:#14457a}#quizUnits .glb{font-size:12px;color:#666;align-self:center}#courseBody .gbar:not(#zxGT){display:none}';
    document.head.appendChild(s);
  }
  function bar() {
    var seg = document.getElementById('stageSeg'); if (!seg) return null;
    var el = document.getElementById('zxGT');
    if (!el) { el = document.createElement('div'); el.id = 'zxGT'; seg.parentNode.insertBefore(el, seg.nextSibling); }
    var g = S().grade || '', t = S().term || '';
    var h = '<span class="glb">年级：</span><button type="button" class="gchip' + (g ? '' : ' on') + '" data-g="">全部</button>';
    (G[st()] || []).forEach(function (x) { h += '<button type="button" class="gchip' + (g === x ? ' on' : '') + '" data-g="' + x + '">' + x + '</button>'; });
    h += '<span class="gsep"></span><span class="glb">学期：</span><button type="button" class="gchip' + (t ? '' : ' on') + '" data-t="">上下册</button>';
    TERMS.forEach(function (x) { h += '<button type="button" class="gchip' + (t === x ? ' on' : '') + '" data-t="' + x + '">' + x + '</button>'; });
    if (el.innerHTML !== h) el.innerHTML = h;
    if (!el.__b) {
      el.__b = 1;
      el.addEventListener('click', function (e) {
        var c = e.target.closest('.gchip'); if (!c) return;
        if (c.hasAttribute('data-g')) { S().grade = c.getAttribute('data-g'); S().unit = null; }
        if (c.hasAttribute('data-t')) { S().term = c.getAttribute('data-t'); S().unit = null; }
        saveGT();
        try { if (window.renderGrid) renderGrid(); } catch (x) { }
        try { if (typeof showCourse === 'function' && document.getElementById('p-course') && document.getElementById('p-course').className.indexOf('hide') < 0 && S().sub) showCourse(S().sub); } catch (x) { }
        try { if (window.vBuild && document.getElementById('p-video') && document.getElementById('p-video').className.indexOf('hide') < 0) vBuild(); } catch (x) { }
        tick();
      });
    }
    return el;
  }

  /* ---------- 练习：单元选择条 + 标题 ---------- */
  function quizUnits() {
    var q = document.getElementById('p-quiz'); if (!q || q.className.indexOf('hide') >= 0) return;
    var id = S().sub; if (!id) return;
    var body = document.getElementById('quizBody'); if (!body || !body.innerHTML) return;
    var us = unitsNow(id), u = S().unit;
    var el = document.getElementById('quizUnits');
    if (!el) { el = document.createElement('div'); el.id = 'quizUnits'; body.parentNode.insertBefore(el, body); }
    var h = '<span class="glb">单元：</span><button type="button" class="gchip' + (u ? '' : ' on') + '" data-u="">本年级全部</button>';
    us.forEach(function (x) { var k = x.book + '|' + x.unit; h += '<button type="button" class="gchip' + (u && u.book === x.book && u.unit === x.unit ? ' on' : '') + '" data-u="' + esc(k) + '">' + esc(x.unit.replace(/^(第[一二三四五六七八九十]+单元)\s*/, '$1 ')) + '</button>'; });
    if (el.innerHTML !== h) el.innerHTML = h;
    if (!el.__b) {
      el.__b = 1;
      el.addEventListener('click', function (e) {
        var c = e.target.closest('[data-u]'); if (!c) return;
        var v = c.getAttribute('data-u');
        S().unit = v ? { book: v.split('|')[0], unit: v.split('|').slice(1).join('|') } : null;
        try { startQuiz(); } catch (x) { }
      });
    }
  }
  function quizTitle() {
    var t = document.getElementById('quizTitle'); if (!t) return;
    var base = (SMN2[st()] || '') + ' · ' + sn(S().sub || '');
    var mid = (S().grade || '全部年级') + (S().term ? ' ' + S().term : '');
    var end = S().unit ? ' · ' + S().unit.unit : '';
    var want = base + ' · ' + mid + end + (window.__zxUnitFallback ? '（该单元题目不足，已按年级出题）' : '') + ' · 随机 20 题';
    var cur = t.textContent.replace(/\s*·\s*(全部|一年级|二年级|三年级|四年级|五年级|六年级|七年级|八年级|九年级|高一|高二|高三)\s*$/, '');
    if (cur !== want) t.textContent = want;
  }

  /* ---------- 试卷：按年级列卷 ---------- */
  var SETS = 6, IDX = {};
  function paperList2() {
    var pb = document.getElementById('paperBody'); if (!pb) return;
    var ids = (window.SS && SS[st()]) || [];
    var lab = (S().grade || '全部年级') + (S().term ? ' ' + S().term : '');
    IDX = {}; var n = 0, h = '<div class="sec"><div class="st">📝 站内试卷 · ' + (SMN2[st()] || '') + ' · ' + lab + ' · 每科 ' + SETS + ' 套，每套 10 题，交卷即出解析</div>';
    ids.forEach(function (id) {
      var cnt = 0; try { cnt = (window.pool ? pool(st(), id) : []).length; } catch (e) { }
      for (var i = 1; i <= SETS; i++) { n++; IDX[n] = { stage: st(), sub: id, no: i }; }
      h += '<div class="row" onclick="openPaper(' + (n - SETS + 1) + ')"><div><div class="t">' + sn(id) + ' · 第 1–' + SETS + ' 套</div><div class="m">' + lab + ' · 题库 ' + cnt + ' 题 · 10 题/套 · 站内作答 · 带解析</div></div><span class="go">作答 ›</span></div>';
    });
    h += '</div>';
    pb.innerHTML = h;
    if (typeof ztRows === 'function') { try { ztRows(); } catch (e) { } }
    if (typeof gkRow === 'function') { try { gkRow(); } catch (e) { } }
  }
  function seeded(n) { var s = n * 7919 + 13; return function () { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; }; }
  function openPaper2(id) {
    var p = IDX[id]; if (!p) return;
    var keepU = S().unit; S().unit = null;
    var all = window.pool ? pool(p.stage, p.sub) : [];
    S().unit = keepU;
    var r = seeded(id + p.stage.length * 31 + p.sub.length * 7), picked = [], used = {};
    while (picked.length < 10 && picked.length < all.length) { var k = Math.floor(r() * all.length); if (!used[k]) { used[k] = 1; picked.push(all[k]); } }
    var list = picked, lab = (S().grade || '全部年级') + (S().term ? ' ' + S().term : '');
    document.getElementById('paperTitle').textContent = sn(p.sub) + ' · 第 ' + p.no + ' 套 · ' + lab + ' · 10 题';
    document.getElementById('paperPaper').innerHTML = list.map(function (q, i) { return qhtml(q, i); }).join('') + '<button type="button" class="btn main" id="submitPaper">交卷 · 查看解析</button><div id="paperScore"></div>';
    bindQ(document.getElementById('paperPaper'), list);
    document.getElementById('submitPaper').onclick = function () {
      var boxes = [].slice.call(document.querySelectorAll('#paperPaper .q'));
      var done = boxes.filter(function (x) { return x.getAttribute('data-done'); }).length;
      var right = document.querySelectorAll('#paperPaper .right').length;
      document.getElementById('paperScore').innerHTML = '<div class="score">已答 ' + done + '/10 题，答对 ' + right + ' 题，正确率 ' + Math.round(right / 10 * 100) + '%</div>';
      boxes.forEach(function (box) {
        if (box.getAttribute('data-done')) return;
        var i = +box.getAttribute('data-i'), q = list[i], ai = box.querySelector('.ai');
        ai.className = 'ai show';
        ai.innerHTML = '<b class="no">未作答，正确答案：' + 'ABCD'[q.a] + '．' + esc(q.o[q.a]) + '</b><div class="an"><span class="tag">AI 老师解析</span>' + esc(q.e) + '</div>';
      });
      this.disabled = true;
    };
    go('paperView');
  }
  function startPaper2() { var id = S().sub; for (var i = 1; i <= SETS * 20; i++) { if (IDX[i] && IDX[i].sub === id) { openPaper(i); return; } } openPaper(1); }

  /* ---------- 高考真题面板（高中显示；选高三时置顶） ---------- */
  var lastGk = '';
  function gkPanel() {
    var learn = document.getElementById('p-learn'); if (!learn) return;
    var reg = ''; try { reg = localStorage.getItem('gk_region') || '塔城地区'; } catch (e) { }
    var sig = st() + '|' + reg + '|' + (S().grade || '');
    if (sig === lastGk) return;
    lastGk = sig;
    var old = document.getElementById('gkPanel'); if (old) old.parentNode.removeChild(old);
    if (st() !== 'senior') return;
    var h = '<div id="gkPanel"><div class="st">🎓 高考真题 · 高三 · 全部学科（新疆 · ' + esc(reg) + '）</div>'
      + '<div class="gbar"><span class="glb">地区：</span>' + XJ.map(function (x) { return '<button type="button" class="gchip' + (x === reg ? ' on' : '') + '" data-r="' + x + '">' + x + '</button>'; }).join('') + '</div>'
      + '<div class="gbar"><span class="glb">学科：</span>' + GKSUB.map(function (s) { return '<a class="gchip" style="text-decoration:none" href="./gaokao.html?region=' + encodeURIComponent(reg) + '&s=' + encodeURIComponent(s) + '">' + s + '</a>'; }).join('') + '</div>'
      + '<p class="hint">先点地区，再点学科，直接打开本地区该学科的高考真题原卷（站内作答、解析、判分、考点分析）。新疆各地州使用自治区统一试卷。</p></div>';
    var grid = document.getElementById('grid');
    if (S().grade === '高三') { var seg0 = document.getElementById('stageSeg'); (seg0 || grid).insertAdjacentHTML('beforebegin', h); }
    else if (grid) grid.insertAdjacentHTML('afterend', h);
    var pn = document.getElementById('gkPanel'); if (!pn) return;
    pn.onclick = function (e) { var c = e.target.closest('[data-r]'); if (!c) return; try { localStorage.setItem('gk_region', c.getAttribute('data-r')); } catch (x) { } gkPanel(); };
  }

  /* ---------- 每 400ms 同步一次 ---------- */
  var lastGT = '';
  function tick() {
    if (!window.S || typeof go !== 'function') return;
    try { wrapPool(); } catch (e) { }
    var gt = loadGT();
    if (S().grade === undefined && S().term === undefined) { S().grade = (gt.st === st()) ? (gt.g || '') : ''; S().term = (gt.st === st()) ? (gt.t || '') : ''; }
    if (S().grade && (G[st()] || []).indexOf(S().grade) < 0) { S().grade = ''; S().unit = null; saveGT(); }
    try { if (S().term && TERMS.indexOf(S().term) < 0) S().term = ''; } catch (e) { }
    var sig = st() + '|' + (S().grade || '') + '|' + (S().term || '') + '|' + (S().sub || '');
    if (sig !== lastGT) { lastGT = sig; setGradeFilter(); }
    try { css(); bar(); } catch (e) { }
    /* 讲义页打开时，把同一条“年级 / 学期”选择条移到讲义页顶部（与首页同一选择） */
    try {
      var course = document.getElementById('p-course'), zt = document.getElementById('zxGT'), cb = document.getElementById('courseBody');
      if (course && zt) {
        var vis = course.className.indexOf('hide') < 0;
        var seg0 = document.getElementById('stageSeg');
        if (vis && cb && zt.parentNode !== course) course.insertBefore(zt, cb);
        else if (!vis && seg0 && zt.parentNode !== seg0.parentNode) seg0.parentNode.insertBefore(zt, seg0.nextSibling);
        else if (!vis && seg0 && zt.parentNode === seg0.parentNode && seg0.nextSibling !== zt) seg0.parentNode.insertBefore(zt, seg0.nextSibling);
      }
    } catch (e) { }
    try { quizUnits(); quizTitle(); } catch (e) { }
    try { gkPanel(); } catch (e) { }
  }
  if (!window.__zxHome) {
    window.__zxHome = 1;
    window.paperList = paperList2; window.openPaper = openPaper2; window.startPaper = startPaper2;
    setInterval(function () {
      try {
        if (window.paperList !== paperList2) window.paperList = paperList2;
        if (window.openPaper !== openPaper2) window.openPaper = openPaper2;
        if (window.startPaper !== startPaper2) window.startPaper = startPaper2;
        wrapPool(); tick();
      } catch (e) { }
    }, 400);
  }
})();
