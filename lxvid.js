/* lxvid.js — 每课一个指定视频（单一链接）渲染器 */
(function () {
  var BASE = 'https://basic.smartedu.cn/syncClassroom/classActivity?activityId=';
  var XORDER = ['一年级上册','一年级下册','二年级上册','二年级下册','三年级上册','三年级下册','四年级上册','四年级下册','五年级上册','五年级下册','六年级上册','六年级下册'];
  var HORDER = ['必修第一册','必修第二册','选择性必修第一册','选择性必修第二册','选择性必修第三册'];
  var HGRADE = {'必修第一册':'高一','必修第二册':'高一','选择性必修第一册':'高二','选择性必修第二册':'高二','选择性必修第三册':'高三'};

  function parseRaw() {
    var raw = window.SDMPRAW || '', out = {}, cur = null;
    raw.split('|').forEach(function (seg) {
      if (!seg) return;
      var i = seg.indexOf(':');
      if (i > 0 && seg.indexOf('=') > i) { cur = seg.slice(0, i); out[cur] = {}; seg = seg.slice(i + 1); }
      if (!cur) return;
      seg.split('^').forEach(function (kv) {
        var p = kv.split('=');
        if (p.length === 2 && p[0] && p[1]) out[cur][p[0]] = p[1];
      });
    });
    return out;
  }
  function urlOf(v) {
    if (!v) return '';
    if (/^https?:/.test(v)) return v;
    var a = v.split('/');
    if (a.length !== 2 || !a[0] || !a[1]) return '';
    return BASE + a[0] + '&chapterId=' + a[1];
  }
  function esc(s) { return String(s).replace(/[&<>]/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;'}[c]; }); }
  function bookBlock(name, lessons, tag) {
    var h = '<details class="grp" open><summary><span>' + esc(name) + '</span><span class="num">' + esc(tag) + ' · ' + lessons.length + ' 节课</span></summary>';
    lessons.forEach(function (L) {
      var u = urlOf(L[1]);
      h += '<details class="les"><summary>' + esc(L[0]) + '</summary><div class="lbody">';
      if (u) {
        h += '<p><a class="sdmv" target="_blank" rel="noopener" href="' + u + '">▶ 播放本课指定视频（智慧教育平台 · 本课时）</a></p>';
        h += '<p class="vhint">链接直达本课时视频页，打开即可观看该课授课视频。</p>';
      } else {
        h += '<p><span class="vempty">（本课暂无指定的单一视频）</span></p>';
      }
      h += '</div></details>';
    });
    return h + '</details>';
  }

  function vBuild() {
    var box = document.getElementById('vBody');
    if (!box) return;
    var st = (window.S && S.stage) || 'primary';
    var sub = (window.S && S.sub) || '数学';
    var h = '';

    if (st === 'primary') {
      var SM = window.SDMP = parseRaw();
      var got = 0, total = 0, books = [];
      XORDER.forEach(function (bn) {
        var les = (window.LXS && LXS[sub] && LXS[sub][bn]) || null;
        if (!les) return;
        var arr = [];
        les.forEach(function (u) { (u[1] || []).forEach(function (L) { arr.push([L[0], (SM[bn] || {})[L[0]] || '']); }); });
        total += arr.length;
        got += arr.filter(function (x) { return x[1]; }).length;
        books.push({ bn: bn, g: bn.slice(0, 3), arr: arr });
      });
      if (!books.length) { box.innerHTML = '<p class="vhint">该学科的讲义与视频正在补齐，可先看数学。</p>'; box.setAttribute('data-lx','1'); return; }
      h += '<p class="vhint">共 ' + total + ' 节课，其中 ' + got + ' 节已锁定到唯一指定视频；未锁定的课文不列搜索页、不列视频列表。</p>';
      ['一年级','二年级','三年级','四年级','五年级','六年级'].forEach(function (g) {
        var sel = books.filter(function (b) { return b.g === g; });
        if (!sel.length) return;
        var n = sel.reduce(function (a, b) { return a + b.arr.length; }, 0);
        h += '<h3 class="vgrade">小学' + g + ' · 共 ' + n + ' 节课</h3>';
        sel.forEach(function (b) { h += bookBlock(b.bn, b.arr, b.g); });
      });
      box.innerHTML = h; box.setAttribute('data-lx','1'); return;
    }

    if (st === 'senior') {
      var SD = window.SDM || {}, names = Object.keys(SD);
      if (!names.length) { box.innerHTML = '<p class="vhint">视频正在补齐。</p>'; box.setAttribute('data-lx','1'); return; }
      names.sort(function (a, b) { return HORDER.indexOf(a) - HORDER.indexOf(b); });
      h += '<p class="vhint">高中数学 5 册，每节课对应一个指定视频页，点开即播。</p>';
      ['高一','高二','高三'].forEach(function (g) {
        var sel = names.filter(function (n) { return HGRADE[n] === g; });
        if (!sel.length) return;
        h += '<h3 class="vgrade">高中' + g + '</h3>';
        sel.forEach(function (bn) {
          var arr = Object.keys(SD[bn]).map(function (k) { return [k, SD[bn][k]]; });
          h += bookBlock(bn, arr, g);
        });
      });
      box.innerHTML = h; box.setAttribute('data-lx','1'); return;
    }

    box.innerHTML = '<p class="vhint">初中 ' + esc(sub) + ' 的视频正在按年级逐课补齐，暂不列出可点击链接。</p>';
    box.setAttribute('data-lx','1');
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
