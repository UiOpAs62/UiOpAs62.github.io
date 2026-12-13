/* lxvid.js — 课程页：每课一视频 + 同节讲义（与讲义页同源） */
(function () {
  var BASE = 'https://basic.smartedu.cn/syncClassroom/classActivity?activityId=';
  var XORDER = ['一年级上册','一年级下册','二年级上册','二年级下册','三年级上册','三年级下册','四年级上册','四年级下册','五年级上册','五年级下册','六年级上册','六年级下册'];
  var HORDER = ['必修第一册','必修第二册','选择性必修第一册','选择性必修第二册','选择性必修第三册'];
  var HGRADE = {'必修第一册':'高一','必修第二册':'高一','选择性必修第一册':'高二','选择性必修第二册':'高二','选择性必修第三册':'高三'};
  var GORDER = ['高一','高二','高三','七年级','八年级','九年级','一年级','二年级','三年级','四年级','五年级','六年级'];

  function norm(s) {
    return String(s || '').replace(/^\s*\d+\s*[.、．]\s*/, '').replace(/[～~]/g, '~')
      .replace(/[（(]/g, '').replace(/[）)]/g, '').replace(/[\s、，,。／\/·]/g, '').toLowerCase();
  }
  function urlOf(v) {
    if (!v) return '';
    if (/^https?:/.test(v)) return v;
    var a = v.split('/');
    if (a.length !== 2 || !a[0] || !a[1]) return '';
    return BASE + a[0] + '&chapterId=' + a[1];
  }
  function buildIndex(bookMap) {
    var idx = {};
    Object.keys(bookMap || {}).forEach(function (k) {
      var v = bookMap[k]; if (!v) return;
      idx[norm(k)] = v;
      var k2 = norm(k).replace(/的/g, '');
      if (!(k2 in idx)) idx[k2] = v;
    });
    return idx;
  }
  function find(idx, name) {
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
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }

  function lesBlock(name, lessons, tag) {
    var h = '<details class="grp" open><summary><span>' + esc(name) + '</span><span class="num">' + esc(tag) + ' · ' + lessons.length + ' 节</span></summary>';
    lessons.forEach(function (L) {
      var u = urlOf(L[1]);
      h += '<details class="les"><summary>' + esc(L[0]) + '</summary><div class="lbody">';
      if (L[2]) h += '<div class="jytxt">' + L[2] + '</div>';
      if (u) {
        h += '<p><a class="sdmv" target="_blank" rel="noopener" href="' + u.replace(/&/g, '&amp;') + '">▶ 播放本课指定视频（智慧教育平台 · 本课时）</a></p>';
        h += '<p class="vhint">链接直达本课时视频页，打开即为该课授课视频。</p>';
      } else if (L[2]) {
        h += '<p><span class="vempty">（本课视频源待接入，讲义已上线）</span></p>';
      } else {
        h += '<p><span class="vempty">（本课暂无指定的单一视频）</span></p>';
      }
      h += '</div></details>';
    });
    return h + '</details>';
  }

  function jyRender(box, sub) {
    var JY = window.JY || {};
    var books = (JY[sub] || {}).books || [];
    if (!books.length) return false;
    var h = '<p class="vhint">本学科课程与讲义同页展示：每一节可展开看讲义全文，视频一条对应一课时。目前已上线 ' + books.length + ' 册。</p>';
    GORDER.forEach(function (g) {
      var sel = books.filter(function (b) { return b.grade === g; });
      if (!sel.length) return;
      h += '<h3 class="vgrade">' + g + '</h3>';
      sel.forEach(function (bk) {
        bk.units.forEach(function (u) {
          var arr = u[1].map(function (L) { return [L[0], '', L[1]]; });
          h += '<details class="grp" open><summary><span>' + esc(bk.book) + ' · ' + esc(u[0]) + '</span><span class="num">' + arr.length + ' 节</span></summary>';
          arr.forEach(function (L) {
            h += '<details class="les"><summary>' + esc(L[0]) + '</summary><div class="lbody"><div class="jytxt">' + L[2] + '</div>';
            h += '<p><span class="vempty">（本课视频源待接入，讲义已上线）</span></p></div></details>';
          });
          h += '</details>';
        });
      });
    });
    box.innerHTML = h; box.setAttribute('data-lx', '1');
    return true;
  }

  function vBuild() {
    var box = document.getElementById('vBody');
    if (!box) return;
    var st = (window.S && S.stage) || 'primary';
    var sub = (window.S && S.sub) || '数学';

    if (sub !== '数学' && jyRender(box, sub)) return;

    if (st === 'primary') {
      var SM = window.SDMP || {}, got = 0, total = 0, books = [];
      XORDER.forEach(function (bn) {
        var les = (window.LXS && LXS[sub] && LXS[sub][bn]) || null;
        if (!les) return;
        var idx = buildIndex(SM[bn]), arr = [];
        les.forEach(function (u) { (u[1] || []).forEach(function (L) { arr.push([L[0], find(idx, L[0]), L[1] || '']); }); });
        total += arr.length;
        got += arr.filter(function (x) { return x[1]; }).length;
        books.push({ bn: bn, g: bn.slice(0, 3), arr: arr });
      });
      if (!books.length) { box.innerHTML = '<p class="vhint">该学科的讲义与视频正在补齐，可先看数学。</p>'; box.setAttribute('data-lx', '1'); return; }
      var h = '<p class="vhint">共 ' + total + ' 节，其中 ' + got + ' 节已锁定到唯一指定视频；每节展开后可同页阅读讲义。</p>';
      ['一年级','二年级','三年级','四年级','五年级','六年级'].forEach(function (g) {
        var sel = books.filter(function (b) { return b.g === g; });
        if (!sel.length) return;
        var n = sel.reduce(function (a, b) { return a + b.arr.length; }, 0);
        h += '<h3 class="vgrade">小学' + g + ' · 共 ' + n + ' 节</h3>';
        sel.forEach(function (b) { h += lesBlock(b.bn, b.arr, b.g); });
      });
      box.innerHTML = h; box.setAttribute('data-lx', '1'); return;
    }

    if (st === 'senior') {
      var SD = window.SDM || {}, names = Object.keys(SD);
      if (!names.length) { box.innerHTML = '<p class="vhint">视频正在补齐。</p>'; box.setAttribute('data-lx', '1'); return; }
      names.sort(function (a, b) { return HORDER.indexOf(a) - HORDER.indexOf(b); });
      var h2 = '<p class="vhint">高中数学 5 册，每节课对应一个指定视频页。</p>';
      ['高一','高二','高三'].forEach(function (g) {
        var sel = names.filter(function (n) { return HGRADE[n] === g; });
        if (!sel.length) return;
        h2 += '<h3 class="vgrade">高中' + g + '</h3>';
        sel.forEach(function (bn) {
          var arr = Object.keys(SD[bn]).map(function (k) { return [k, SD[bn][k]]; });
          h2 += lesBlock(bn, arr, g);
        });
      });
      box.innerHTML = h2; box.setAttribute('data-lx', '1'); return;
    }

    box.innerHTML = '<p class="vhint">初中 ' + esc(sub) + ' 的视频与讲义正在按年级逐册补齐。</p>';
    box.setAttribute('data-lx', '1');
  }

  window.vBuild = vBuild;
  var lastKey = '';
  setInterval(function () {
    if (window.vBuild !== vBuild) window.vBuild = vBuild;
    var box = document.getElementById('vBody');
    if (!box) return;
    var st = (window.S && S.stage) || 'primary', sub = (window.S && S.sub) || '数学';
    var key = st + '|' + sub;
    if (key !== lastKey || box.getAttribute('data-lx') !== '1') {
      lastKey = key;
      try { vBuild(); } catch (e) {}
    }
  }, 600);
})();
