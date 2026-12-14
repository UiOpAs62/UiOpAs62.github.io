/* jyfix.js — 讲义数据小修正 + 试卷页读图识别（优先大模型，其次离线组件；按阶段超时，不再卡死） */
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

  if (!/shijuan/i.test(location.pathname)) return;

  function tip(t) { var e = document.getElementById('ocrTip'); if (e) e.textContent = t; }
  function cfg() {
    return { b: localStorage.getItem('sj_base') || '', k: localStorage.getItem('sj_key') || '', m: localStorage.getItem('sj_model') || '' };
  }
  function files() {
    var i = document.getElementById('file');
    return Array.prototype.slice.call((i && i.files) || []);
  }
  function put(t) {
    var b = document.getElementById('paper');
    if (b) { if (t && b.value.indexOf(t) >= 0) return; b.value = (b.value + '\n' + t).trim(); }
  }

  // 图片先压缩：长边 ≤1600，手机照片从几 MB 降到几百 KB，识别速度提升数倍
  function shrinkFile(f, cb) {
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      try {
        var mx = 1600, s = Math.min(1, mx / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        var g = c.getContext('2d');
        g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 0, 0, c.width, c.height);
        if (c.toBlob) c.toBlob(function (bl) { URL.revokeObjectURL(url); cb(bl ? new File([bl], 's.jpg', { type: 'image/jpeg' }) : f); }, 'image/jpeg', 0.86);
        else { URL.revokeObjectURL(url); cb(f); }
      } catch (e) { URL.revokeObjectURL(url); cb(f); }
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb(f); };
    img.src = url;
  }

  // ——— 通道一：大模型读图（无需下载任何组件）———
  function viaModel() {
    var c = cfg();
    if (!c.b || !c.k || !c.m) return false;
    var fs = files();
    if (!fs.length) { alert('先选图片：点上面虚线的框选照片'); return true; }
    tip('正在压缩图片，交给 ' + c.m + ' 读图…');
    var out = [], i = 0;
    (function next() {
      if (i >= fs.length) {
        if (out.length) put(out.join('\n'));
        tip('识别完成（' + fs.length + ' 张，由 ' + c.m + ' 读图），核对题号和选项后点「开始分析」');
        return;
      }
      shrinkFile(fs[i++], function (sf) {
        var r = new FileReader();
        r.onload = function () {
          var ctl = new AbortController(), to = setTimeout(function () { ctl.abort(); }, 60000);
          var ask = '你是试卷转录助手。请把这张试卷图片里的文字逐字转写出来：保留题号（1. 2.）与选项（A. B. C. D.），选项各占一行；数学式子用常见写法（如 x^2、√3、3/4）；不要解释、不要补题、不要加评论，只输出转写内容。';
          fetch(c.b.replace(/\/$/, '') + '/chat/completions', {
            method: 'POST', signal: ctl.signal,
            headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + c.k },
            body: JSON.stringify({ model: c.m, temperature: 0, messages: [{ role: 'user', content: [
              { type: 'text', text: ask }, { type: 'image_url', image_url: { url: r.result } }
            ] }] })
          }).then(function (res) { return res.json(); }).then(function (j) {
            clearTimeout(to);
            var msg = ((j.choices || [])[0] || {}).message || {};
            out.push(String(msg.content || '').replace(/^```[a-zA-Z]*\s*/, '').replace(/```$/, '').trim());
            if (i < fs.length) tip('已转写 ' + i + '/' + fs.length + ' 张…');
            next();
          }).catch(function (e) {
            clearTimeout(to);
            tip('模型读图失败：' + (e && e.name === 'AbortError' ? '超时未返回' : (e && e.message) || '网络或跨域被拦') + '。请检查第 4 步的接口地址、模型名与 Key，或直接把文字粘贴到上面框里。');
          });
        };
        r.readAsDataURL(sf);
      });
    })();
    return true;
  }

  // ——— 通道二：离线识别组件（国内镜像优先，自动回退；按阶段看门狗）———
  var JS = [
    'https://jsd.onmicrosoft.cn/npm/tesseract.js@5/dist/tesseract.min.js',
    'https://registry.npmmirror.com/tesseract.js/5.1.1/files/dist/tesseract.min.js',
    'https://cdn.staticfile.net/tesseract.js/5.1.1/tesseract.min.js',
    'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js'
  ];
  var P = [
    { w: 'https://jsd.onmicrosoft.cn/npm/tesseract.js@5/dist/worker.min.js', c: 'https://jsd.onmicrosoft.cn/npm/tesseract.js-core@5', l: 'https://jsd.onmicrosoft.cn/gh/naptha/tessdata@gh-pages/4.0.0_fast' },
    { w: 'https://registry.npmmirror.com/tesseract.js/5.1.1/files/dist/worker.min.js', c: 'https://registry.npmmirror.com/tesseract.js-core/5.1.0/files', l: 'https://jsd.onmicrosoft.cn/gh/naptha/tessdata@gh-pages/4.0.0_fast' },
    { w: 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/worker.min.js', c: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5', l: 'https://cdn.jsdelivr.net/gh/naptha/tessdata@gh-pages/4.0.0_fast' }
  ];

  var stage = '', beatAt = 0, dead = false, runId = 0;
  function beat(st) { if (st) stage = st; beatAt = Date.now(); }
  // 下载引擎（约 4MB，手机流量可能要 1~2 分钟）给 150 秒；识别阶段给 120 秒
  function limit() { return stage === 'recognizing' ? 120000 : 150000; }
  function arm() {
    beat('loading');
    if (window.__ocrDog) return;
    window.__ocrDog = setInterval(function () {
      if (dead || !beatAt) return;
      if (Date.now() - beatAt > limit()) {
        dead = true; beatAt = 0;
        tip('识别太慢已停下（卡在：' + (stage === 'recognizing' ? '文字识别' : '下载识别引擎') + '）。两个办法：①在第 4 步填入大模型接口再点本按钮，改成模型直接读图，不用下载引擎；②把试卷文字粘贴到上面框里，分析效果一样。');
      }
    }, 3000);
  }

  function loadJs(i, id) {
    if (i >= JS.length) { tip('识别组件几个镜像都没连上。请在第 4 步填入大模型接口改用模型读图，或把试卷文字粘贴到上面框里。'); return; }
    var s = document.createElement('script');
    s.src = JS[i];
    s.onload = function () { if (id === runId) tStart(0, id); };
    s.onerror = function () { loadJs(i + 1, id); };
    document.head.appendChild(s);
  }

  function tStart(pi, id) {
    var fs = files();
    if (!fs.length) { alert('先选图片：点上面虚线的框选照片'); return; }
    if (!window.Tesseract) { tip('正在下载识别组件…'); loadJs(0, id); return; }
    if (pi >= P.length) { tip('离线引擎起来了，但语言包没取到。可用大模型读图，或把文字粘贴进来。'); return; }
    var p = P[pi], out = [], k = 0;
    arm();
    tip('正在准备识别引擎（首次需下载约 4MB，之后本机缓存）…');
    (function next() {
      if (id !== runId || dead) return;
      if (k >= fs.length) {
        beatAt = 0;
        if (out.length) put(out.join('\n'));
        tip('识别完成（' + fs.length + ' 张），核对题号和选项后点「开始分析」');
        return;
      }
      shrinkFile(fs[k++], function (sf) {
        if (id !== runId || dead) return;
        beat('loading');
        Tesseract.recognize(sf, 'chi_sim', {
          workerPath: p.w, corePath: p.c, langPath: p.l,
          logger: function (m) {
            if (!m || id !== runId || dead) return;
            if (m.status === 'loading tesseract core') { beat('core'); tip('正在下载识别引擎（约 4MB，首次）…'); }
            else if (m.status === 'loading language traineddata') { beat('lang'); tip('正在下载中文语言包（约 1.7MB）…'); }
            else if (m.status === 'initializing api') { beat('init'); tip('正在初始化识别引擎…'); }
            else if (m.status === 'recognizing text') { beat('recognizing'); tip('识别中 ' + Math.round((m.progress || 0) * 100) + '%（第 ' + k + '/' + fs.length + ' 张）'); }
          }
        }).then(function (r) {
          if (id !== runId || dead) return;
          out.push((r && r.data && r.data.text) || '');
          next();
        }).catch(function () {
          if (id !== runId || dead) return;
          try { Tesseract.terminate && Tesseract.terminate(); } catch (e) { }
          beatAt = 0;
          tStart(pi + 1, id);
        });
      });
    })();
  }

  function go() {
    dead = false; runId++;
    if (viaModel()) return;
    tip('正在准备识别（首次要下载引擎约 4MB，之后本机缓存）…');
    tStart(0, runId);
  }

  function hook() {
    var btn = document.getElementById('ocr');
    if (!btn || window.__ocrHooked) return;
    window.__ocrHooked = true;
    tip('点了就识别：填了第 4 步的大模型就直接读图；没填则用离线识别（首次下载约 6MB，之后本机缓存）。');
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t.nodeType === 1) {
        if (t.id === 'ocr') { e.stopPropagation(); e.preventDefault(); go(); return; }
        t = t.parentNode;
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
})();
