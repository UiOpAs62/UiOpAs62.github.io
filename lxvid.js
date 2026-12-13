/* lxvid.js — 视频课页：按选中学段/学科渲染讲义，并持续掌回内容区 */
(function () {
  var BASE = 'https://basic.smartedu.cn/syncClassroom/classActivity?activityId=';
  var XORDER = ['一年级上册','一年级下册','二年级上册','二年级下册','三年级上册','三年级下册','四年级上册','四年级下册','五年级上册','五年级下册','六年级上册','六年级下册'];
  var HORDER = ['必修第一册','必修第二册','选择性必修第一册','选择性必修第二册','选择性必修第三册'];
  var HGRADE = {'必修第一册':'高一','必修第二册':'高一','选择性必修第一册':'高二','选择性必修第二册':'高二','选择性必修第三册':'高三'};
  var GORDER = ['高一','高二','高三','七年级','八年级','九年级','一年级','二年级','三年级','四年级','五年级','六年级'];
  var POOL = { senior: ['高一','高二','高三'], junior: ['七年级','八年级','九年级'], primary: ['一年级','二年级','三年级','四年级','五年级','六年级'] };
  var SNAME = { primary: '小学', junior: '初中', senior: '高中' };
  var SUBS = ['语文','数学','英语','物理','化学','生物','历史','地理','政治'];

  function norm(s) {
    return String(s || '').replace(/^\s*\d+\s*[.、．]\s*/, '').replace(/[～~]/g, '~')
      .replace(/[（(]/g, '').replace(/[）)]/g, '').replace(/[\s、，,。／\/·]/g, '').toLowerCase();
  }
  function urlOf(v) {
    if (!v) return '';
    if (/^https?:/.test(v)) return v;
    var a = String(v).split('/');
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
        h += '<p><a class="sdmv" target="_blank" rel="noopener" href="' + u.replace(/&/g, '&amp;') + '"> 播放本课指定视频（智慧教育平台 · 本课时）</a></p>';
      } else if (!L[2]) {
        h += '<p><span class="vempty">（本课暂无指定的单一视频）</span></p>';
      }
      h += '</div></details>';
    });
    return h + '</details>';
  }

  function jyBooksFor(sub, st) {
    var all = ((window.JY || {})[sub] || {}).books || [];
    var allow = POOL[st] || [], seen = {}, out = [];
    all.forEach(function (b) {
      if (allow.indexOf(b.grade) < 0) return;
      var k = (b.book || '') + '|' + (b.grade || '');
      if (seen[k]) return; seen[k] = 1; out.push(b);
    });
    return out;
  }

  function jyRender(box, sub, st) {
    var all = ((window.JY || {})[sub] || {}).books || [];
    if (!all.length) return false;
    var books = jyBooksFor(sub, st);
    if (!books.length) {
      box.innerHTML = '<p class="vhint">' + (SNAME[st] || '') + esc(sub) + '的讲义正在编写中。' + esc(sub) + '目前上线的是其他学段，可切换到对应学段查看。</p>';
      box.setAttribute('data-lx', '1');
      return true;
    }
    var h = '<p class="vhint">' + (SNAME[st] || '') + esc(sub) + '：已上线 ' + books.length + ' 册，展开每一节可同页读讲义。</p>';
    GORDER.forEach(function (g) {
      var sel = books.filter(function (b) { return b.grade === g; });
      if (!sel.length) return;
      var n = 0;
      sel.forEach(function (bk) { bk.units.forEach(function (u) { n += u[1].length; }); });
      h += '<h3 class="vgrade">' + (st === 'senior' ? '高中' : (st === 'junior' ? '初中' : '小学')) + g + ' · 共 ' + n + ' 节</h3>';
      sel.forEach(function (bk) {
        bk.units.forEach(function (u) {
          h += '<details class="grp" open><summary><span>' + esc(bk.book) + ' · ' + esc(u[0]) + '</span><span class="num">' + u[1].length + ' 节</span></summary>';
          u[1].forEach(function (L) {
            h += '<details class="les"><summary>' + esc(L[0]) + '</summary><div class="lbody"><div class="jytxt">' + (L[1] || '') + '</div></details>';
          });
          h += '</details>';
        });
      });
    });
    box.innerHTML = h; box.setAttribute('data-lx', '1');
    return true;
  }

  function pickOf() {
    var p = window.__vPick;
    if (p && p.sub) return p;
    return null;
  }
  function selState() {
    var st = 'primary', sub = '数学';
    var seg = document.querySelector('#vSeg button.on');
    if (seg) st = seg.getAttribute('data-s') || st;
    else if (window.S && S.stage) st = S.stage;
    var sb = document.querySelector('#vSubj .vchip.on') || document.querySelector('#vSubj button.on');
    if (sb) sub = sb.getAttribute('data-vs') || sb.textContent.trim() || sub;
    else if (window.S && S.sub) sub = S.sub;
    var p = pickOf();
    if (p) {
      var chip = document.querySelector('#vSubj [data-vs="' + p.sub + '"]');
      if (chip) sub = p.sub;
      else if (sub !== '数学' || p.sub !== '数学') { if (!document.querySelector('#vSubj .vchip.on')) sub = p.sub; }
    }
    return { st: st, sub: sub };
  }

  function vBuild() {
    var box = document.getElementById('vBody');
    if (!box) return;
    var s = selState(), st = s.st, sub = s.sub;

    if (sub !== '数学' && jyRender(box, sub, st)) return;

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
      if (!books.length) {
        box.innerHTML = '<p class="vhint">小学' + esc(sub) + '的讲义与视频正在编写。目前小学已上线的是数学。</p>';
        box.setAttribute('data-lx', '1'); return;
      }
      var h = '<p class="vhint">小学' + esc(sub) + '：共 ' + total + ' 节，其中 ' + got + ' 节已锁定到唯一指定视频；每节展开后可同页阅读讲义。</p>';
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
      if (!names.length) {
        box.innerHTML = '<p class="vhint">高中数学视频正在补齐。</p>';
        box.setAttribute('data-lx', '1'); return;
      }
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

    box.innerHTML = '<p class="vhint">初中' + esc(sub) + '的讲义与视频正在按年级逐册补齐。</p>';
    box.setAttribute('data-lx', '1');
  }

  var lastKey = '';
  function ensureChips() {
    var wrap = document.getElementById('vSubj');
    if (!wrap) return;
    SUBS.forEach(function (sub) {
      if (wrap.querySelector('[data-vs="' + sub + '"]')) return;
      if (!((window.JY || {})[sub] || {}).books) return;
      var b = document.createElement('button');
      b.className = 'vchip';
      b.setAttribute('data-vs', sub);
      b.textContent = sub;
      b.onclick = function () {
        var seg = document.querySelector('#vSeg button.on');
        var st = seg ? (seg.getAttribute('data-s') || 'senior') : 'senior';
        window.__vPick = { st: st, sub: sub };
        if (window.S) { window.S.sub = sub; window.S.stage = st; }
        Array.prototype.forEach.call(wrap.querySelectorAll('button'), function (x) { x.classList.remove('on'); });
        b.classList.add('on');
        lastKey = '';
        try { vBuild(); } catch (e) {}
      };
      wrap.appendChild(b);
    });
  }

  window.vBuild = vBuild;
  setInterval(function () {
    if (window.vBuild !== vBuild) window.vBuild = vBuild;
    try { ensureChips(); } catch (e) {}
    var box = document.getElementById('vBody');
    if (!box) return;
    var p = pickOf();
    if (p) {
      var chip = document.querySelector('#vSubj [data-vs="' + p.sub + '"]');
      if (chip && !chip.classList.contains('on')) {
        Array.prototype.forEach.call(document.querySelectorAll('#vSubj button'), function (x) { x.classList.remove('on'); });
        chip.classList.add('on');
        lastKey = '';
      }
    }
    var s = selState();
    var key = s.st + '|' + s.sub + '|' + (window.JY ? Object.keys(window.JY).length : 0);
    var expectJy = jyBooksFor(s.sub, s.st).length > 0;
    var lost = expectJy && !box.querySelector('.jytxt');
    if (key !== lastKey || box.getAttribute('data-lx') !== '1' || box.childElementCount === 0 || lost) {
      lastKey = key;
      try { vBuild(); } catch (e) {}
    }
  }, 500);
})();
