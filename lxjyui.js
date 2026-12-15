/* lxjyui.js — 学科页与卡片改读站内新讲义库（JY）；学科 id 为中英混杂，统一做名称互转 */
(function () {
  var BASE = 'https://basic.smartedu.cn/syncClassroom/classActivity?activityId=';
  var GORDER = ['高一','高二','高三','七年级','八年级','九年级','一年级','二年级','三年级','四年级','五年级','六年级'];
  var MAP = {'chinese':'语文','math':'数学','english':'英语','physics':'物理','chemistry':'化学','biology':'生物','history':'历史','geography':'地理','politics':'政治','morality':'道法','science':'科学','it':'信息'};
  /* 年级与学段对应：小学=一~六年级，初中=七~九年级，高中=高一~高三；讲义页只显示当前学段的年级 */
  var GSTAGE = {primary:['一年级','二年级','三年级','四年级','五年级','六年级'], junior:['七年级','八年级','九年级'], senior:['高一','高二','高三']};
  var STCN = {primary:'小学', junior:'初中', senior:'高中'};
  function stage() { try { return (window.S && S.stage) || 'senior'; } catch (e) { return 'senior'; } }
  function stageGrades() { return GSTAGE[stage()] || GSTAGE.senior; }
  function inStage(g) { return !g || stageGrades().indexOf(g) >= 0; }

  function cnName(id) {
    if (window.subName) { var n = subName(id); if (n && n !== id) return n; }
    return MAP[id] || id;
  }
  function idOf(name) {
    if (window.SUB) for (var i = 0; i < SUB.length; i++) if (SUB[i][1] === name) return SUB[i][0];
    for (var k in MAP) if (MAP[k] === name) return k;
    return name;
  }

  if (!document.getElementById('jyuiCSS')) {
    var st = document.createElement('style'); st.id = 'jyuiCSS';
    st.textContent = '#courseBody .grp{margin:8px 0;border:1px solid #e6ebf2;border-radius:10px;background:#fff;overflow:hidden}'
      + '#courseBody .grp>summary{cursor:pointer;padding:11px 14px;font-weight:600;color:#14457a;font-size:14px;display:flex;justify-content:space-between;align-items:center;background:#f7f9fc}'
      + '#courseBody .grp .num{font-weight:400;color:#8a94a6;font-size:12px}'
      + '#courseBody .les{border-top:1px solid #eef2f7}'
      + '#courseBody .les>summary{cursor:pointer;padding:9px 14px 9px 26px;font-size:13.5px;color:#22364f}'
      + '#courseBody .les>summary:hover{background:#fbfcfe}'
      + '#courseBody .lbody{padding:4px 16px 12px 26px}'
      + '#courseBody .jytxt{font-size:13.5px;line-height:1.95;color:#3b4a5e;text-align:justify}'
      + '#courseBody .vgrade{margin:18px 0 6px;font-size:15px;color:#a8201d;font-weight:700}'
      + '#courseBody .vhint{font-size:13px;color:#7a8699;margin:8px 0}'
      + '#courseBody .sdmv{display:inline-block;margin:8px 0 2px;padding:7px 14px;border-radius:18px;background:#14457a;color:#fff;font-size:12.5px;text-decoration:none}'
      + '#courseBody .vempty{color:#8a94a6;font-size:12.5px}';
    document.head.appendChild(st);
  }

  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  function norm(s) {
    return String(s || '').replace(/^\s*\d+\s*[.、．]\s*/, '').replace(/[～~]/g, '~')
      .replace(/[（(]/g, '').replace(/[）)]/g, '').replace(/[\s、，,。／\/·]/g, '').toLowerCase();
  }
  function findIdx(idx, name) {
    var n = norm(name);
    if (idx[n]) return idx[n];
    var n2 = n.replace(/的/g, '');
    if (idx[n2]) return idx[n2];
    var best = '', bl = 0;
    Object.keys(idx).forEach(function (k) {
      if (!k) return;
      if (k.indexOf(n) >= 0 || n.indexOf(k) >= 0) {
        var l = Math.min(k.length, n.length);
        if (l > bl) { bl = l; best = idx[k]; }
      }
    });
    return best;
  }
  function urlOf(v) {
    if (!v) return '';
    if (/^https?:/.test(v)) return v;
    var a = String(v).split('/');
    return (a.length === 2 && a[0] && a[1]) ? BASE + a[0] + '&chapterId=' + a[1] : '';
  }
  function dedupe(list) {
    var seen = {}, out = [];
    list.forEach(function (b) {
      if (!b) return;
      var k = (b.book || '') + '|' + (b.grade || '');
      if (seen[k]) return;
      seen[k] = 1; out.push(b);
    });
    return out;
  }

  function booksOf(name, stageOnly) {
    var J = (window.JY || {})[name];
    var r;
    if (J && J.books && J.books.length) r = { books: dedupe(J.books), video: false };
    else if (name === '数学' && stage() === 'primary' && window.LXS && LXS['数学']) {
      var out = [];
      Object.keys(LXS['数学']).forEach(function (bn) {
        var units = (LXS['数学'][bn] || []).map(function (u) {
          return [u[0], (u[1] || []).map(function (L) { return [L[0], L[1] || ''] })];
        });
        out.push({ book: bn, grade: bn.slice(0, 3), units: units });
      });
      r = { books: out, video: true };
    } else r = { books: [], video: false };
    /* 只保留当前学段的年级；再按所选年级、上/下册筛选（所选年级/学期没有册时由讲义页如实提示，不拿其他年级充数） */
    if (stageOnly !== false) {
      var keep = r.books.filter(function (b) { return inStage(b.grade); });
      if (keep.length) r.books = keep;
      var g = (window.S && S.grade) || '', t = (window.S && S.term) || '';
      r.books = r.books.filter(function (b) { return (!g || b.grade === g) && (!t || !termOf(b.book) || termOf(b.book) === t); });
    }
    return r;
  }
  /* 册 → 学期：书名含“上册/下册”直接取；高中“必修第一册”=高一上、“第二册”=高一下，“选择性必修第一册”=高二上、“第二册”=高二下、“第三册”=高三 */
  function termOf(bn) {
    var s = String(bn || '');
    if (/上册/.test(s)) return '上册';
    if (/下册/.test(s)) return '下册';
    var m = /第([一二三四])册/.exec(s);
    if (!m) return '';
    return (m[1] === '一' || m[1] === '三') ? '上册' : '下册';
  }
  function countSub(name) {
    var r = booksOf(name), n = 0;
    try { r.books.forEach(function (b) { b.units.forEach(function (u) { n += u[1].length; }); }); } catch (e) {}
    return n;
  }
  function countAll() {
    var J = window.JY || {}, n = 0;
    Object.keys(J).forEach(function (k) { n += countSub(k); });
    if (stage() === 'primary' && window.LXS && LXS['数学']) Object.keys(LXS['数学']).forEach(function (b) { if (inStage(b.slice(0, 3))) (LXS['数学'][b] || []).forEach(function (u) { n += (u[1] || []).length; }); });
    if (stage() === 'senior' && window.SDM) Object.keys(SDM).forEach(function (b) { n += Object.keys(SDM[b]).length; });
    return n;
  }

  /* 教材讲义（JY）与「解题方法专题」（LES）是两套内容，分开存放、分开展示，不再互相覆盖 */
  function syncLES() { return; }

  function buildHtml(name) {
    var r = booksOf(name), books = r.books;
    if (!books.length) return '';
    var total = 0;
    books.forEach(function (b) { b.units.forEach(function (u) { total += u[1].length; }); });
    var h = '<p class="vhint">当前学段：' + (STCN[stage()] || '高中') + ((window.S && S.grade) ? ' ' + S.grade : '') + ((window.S && S.term) ? ' · ' + S.term : ' · 上下册') + ' · 共 <b>' + total + '</b> 节 · ' + books.length + ' 册。点册看单元，点课时展开即读该节讲义全文。</p>';
    GORDER.forEach(function (g) {
      var sel = books.filter(function (b) { return b.grade === g; });
      if (!sel.length) return;
      h += '<h3 class="vgrade">' + g + ' · ' + sel.length + ' 册</h3>';
      sel.forEach(function (bk) {
        var idx = r.video && window.SDMP && SDMP[bk.book] ? (function (m) { var i = {}; Object.keys(m).forEach(function (k) { i[norm(k)] = m[k]; }); return i; })(SDMP[bk.book]) : null;
        bk.units.forEach(function (u) {
          h += '<details class="grp"><summary><span>' + esc(bk.book) + ' · ' + esc(u[0]) + '</span><span class="num">' + u[1].length + ' 节</span></summary>';
          u[1].forEach(function (L) {
            var v = idx ? urlOf(findIdx(idx, L[0])) : '';
            h += '<details class="les"><summary>' + esc(L[0]) + '</summary><div class="lbody">';
            h += '<div class="jytxt">' + L[1] + '</div>';
            if (v) h += '<p><a class="sdmv" target="_blank" rel="noopener" href="' + v.replace(/&/g, '&amp;') + '">▶ 播放本课指定视频</a></p>';
            h += '</div></details>';
          });
          h += '</details>';
        });
      });
    });
    return h;
  }

  var origShow = window.showCourse || null;

  function myShow(id) {
    var name = cnName(id), html = '';
    var has = booksOf(name).books.length > 0;
    if (has) { try { html = buildHtml(name); } catch (e) { html = ''; } }
    else html = '<p class="vhint" style="color:#a8201d">' + (STCN[stage()] || '高中') + ((window.S && S.grade) ? ' ' + S.grade : '') + ((window.S && S.term) ? ' · ' + S.term : '') + '：站内暂无「' + esc(name) + '」教材讲义，可先做下面的练习；或切换上方年级 / 学期查看其他册。</p>';
    if (!html) { if (origShow) return origShow.call(window, id); return; }
    S.sub = id; if (window.saveS) saveS();
    var st = S.stage, n = has ? countSub(name) : 0, ml = (st === 'senior' && (window.LES || {})[id]) || [];
    var t1 = document.getElementById('courseTitle'), t2 = document.getElementById('courseSub');
    if (t1) t1.textContent = (window.SMN ? SMN[st] : '') + ' · ' + name;
    if (t2) t2.textContent = n + ' 节' + (STCN[st] || '') + ((window.S && S.grade) ? S.grade : '') + ((window.S && S.term) ? S.term : '') + '教材讲义' + (ml.length ? ' · ' + ml.length + ' 讲方法专题' : '') + ' · ' + (window.pool ? pool(st, id).length : 0) + ' 道练习题';
    var h = '<div class="sec"><div class="st">📖 教材同步讲义 · 按册 · 单元 · 课（点开即读全文）</div>' + html + '</div>';
    if (ml.length) {
      h += '<div class="sec"><div class="st">🎯 解题方法专题 · ' + ml.length + ' 讲（跨单元的应试方法总结，与教材讲义互补）</div>';
      ml.forEach(function (l) {
        h += '<details class="grp"><summary><span>' + esc(l[0]) + '</span><span class="num">方法课</span></summary><div class="lbody"><div class="jytxt">' + esc(l[1]) + '</div></div></details>';
      });
      h += '</div>';
    }
    h += '<div class="sec"><div class="st">✍️ 本学科练习（每题带解析）</div>';
    h += '<div class="row" onclick="startQuiz()"><div><div class="t">开始做题 · 随机 20 题一轮</div><div class="m">选完立即出解析、考点、易错点</div></div><span class="go">开始 ›</span></div>';
    h += '<div class="row" onclick="startPaper()"><div><div class="t">用本学科题库组一套试卷</div><div class="m">10 题一套，站内作答，交卷出解析</div></div><span class="go">组卷 ›</span></div></div>';
    var b = document.getElementById('courseBody');
    if (b) b.innerHTML = h;
    if (window.go) go('course');
  }

  function patchCards() {
    syncLES();
    var grid = document.getElementById('grid');
    if (grid) {
      [].slice.call(grid.querySelectorAll('.card')).forEach(function (el) {
        var id = el.getAttribute('data-sub'), name = cnName(id);
        var has = booksOf(name).books.length > 0;
        var n = has ? countSub(name) : 0;
        if (!has) { var c0 = el.querySelector('.cnt'); if (c0 && !/暂无/.test(c0.textContent)) c0.textContent = ((window.pool && window.S) ? pool(S.stage, id).length : 0) + ' 题 · 本年级讲义暂无'; return; }
        var c = el.querySelector('.cnt');
        if (!c) return;
        var q = (window.pool && window.S) ? pool(S.stage, id).length : 0;
        var txt = q + ' 题 · ' + n + ' 节讲义';
        if (c.textContent !== txt) c.textContent = txt;
      });
    }
    var nc = document.getElementById('nCourse');
    if (nc) { var all = countAll(); if (nc.textContent !== String(all)) nc.textContent = all; }
  }

  window.showCourse = myShow;
  window.lessonCount = function () { return countAll(); };

  setInterval(function () {
    if (window.showCourse !== myShow) window.showCourse = myShow;
    patchCards();
  }, 400);

  var attached = false;
  function attachObserver() {
    if (attached || !window.MutationObserver) return;
    var g = document.getElementById('grid');
    if (!g) return;
    try {
      new MutationObserver(function () { patchCards(); }).observe(g, { childList: true, subtree: true });
      attached = true;
    } catch (e) {}
  }
  attachObserver();
  setInterval(attachObserver, 1000);

  patchCards();
})();
