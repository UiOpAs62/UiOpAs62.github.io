/* jyfix.js — 讲义数据小修正 + 试卷页读图识别（优先大模型，其次离线组件，均有超时提示） */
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
    return {
      b: localStorage.getItem('sj_base') || '',
      k: localStorage.getItem('sj_key') || '',
      m: localStorage.getItem('sj_model') || ''
    };
  }
  function files() {
    var i = document.getElementById('file');
    return Array.prototype.slice.call((i && i.files) || []);
  }
  function put(t) {
    var b = document.getElementById('paper');
    if (b) b.value = (b.value + '\n' + t).trim();
  }

  // ——— 通道一：大模型读图（无需下载任何组件）———
  function shrink(f, cb) {
    var img = new Image(), url = URL.createObjectURL(f);
    img.onload = function () {
      var w = img.width, h = img.height, mx = 1600, s = Math.min(1, mx / Math.max(w, h));
      var c = document.createElement('canvas');
      c.width = Math.round(w * s); c.height = Math.round(h * s);
      var g = c.getContext('2d');
      g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
      g.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      cb(c.toDataURL('image/jpeg', 0.86));
    };
    img.onerror = function () { URL.revokeObjectURL(url); cb(null); };
    img.src = url;
  }

  function viaModel() {
    var c = cfg();
    if (!c.b || !c.k || !c.m) return false;
    var fs = files();
    if (!fs.length) { alert('先选图片：点上面虚线的框选照片'); return true; }
    tip('正在压缩图片，交给 ' + c.m + ' 读图（比离线组件准，含公式）…');
    var out = [], i = 0;
    (function next() {
      if (i >= fs.length) {
        if (out.length) put(out.join('\n'));
        tip('识别完成（' + fs.length + ' 张，由 ' + c.m + ' 读图），核对题号和选项后点「开始分析」');
        return;
      }
      var f = fs[i++];
      shrink(f, function (data) {
        if (!data) { next(); return; }
        var ctl = new AbortController();
        var to = setTimeout(function () { ctl.abort(); }, 60000);
        var ask = '你是试卷转录助手。请把这张试卷图片里的文字逐字转写出来：保留题号（1. 2.）与选项（A. B. C. D.），选项各占一行；数学式子用常见写法（如 x^2、√3、3/4）；不要解释、不要补题、不要加评论，只输出转写内容。';
        fetch(c.b.replace(/\/$/, '') + '/chat/completions', {
          method: 'POST',
          signal: ctl.signal,
          headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + c.k },
          body: JSON.stringify({
            model: c.m, temperature: 0,
            messages: [{
              role: 'user', content: [
                { type: 'text', text: ask },
                { type: 'image_url', image_url: { url: data } }
              ]
            }]
          })
        }).then(function (r) { return r.json(); }).then(function (j) {
          clearTimeout(to);
          var msg = ((j.choices || [])[0] || {}).message || {};
          var txt = String(msg.content || '').replace(/^```[a-zA-Z]*\s*/, '').replace(/```$/, '').trim();
          out.push(txt);
          if (i < fs.length) tip('已转写 ' + i + '/' + fs.length + ' 张…');
          next();
        }).catch(function (e) {
          clearTimeout(to);
          tip('模型读图失败：' + (e && e.name === 'AbortError' ? '超时未返回' : (e && e.message) || '网络或跨域被拦') + '。请检查第 4 步的接口地址、模型名与 Key，或直接把文字粘贴到上面框里。');
        });
      });
    })();
    return true;
  }

  // ——— 通道二：离线识别组件（多镜像，带超时看门狗）———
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

  var watchdog = 0, dead = false;
  function beat() { watchdog = Date.now(); }
  function armWatchdog() {
    beat();
    if (window.__ocrDog) return;
    window.__ocrDog = setInterval(function () {
      if (dead) return;
      if (Date.now() - watchdog > 50000) {
        dead = true;
        tip('离线识别在这台设备上卡住了（组件已下载，但引擎初始化没完成）。两个办法：①在第 4 步填入大模型接口，再点本按钮，改成模型直接读图；②把试卷文字粘贴到上面框里，分析效果一样。');
      }
    }, 3000);
  }

  function loadJs(i) {
    if (i >= JS.length) { tip('识别组件几个镜像都没连上。请在第 4 步填入大模型接口改用模型读图，或把试卷文字粘贴到上面框里。'); return; }
    var s = document.createElement('script');
    s.src = JS[i];
    s.onload = function () { tStart(0); };
    s.onerror = function () { loadJs(i + 1); };
    document.head.appendChild(s);
  }

  function tStart(pi) {
    var fs = files();
    if (!fs.length) { alert('先选图片：点上面虚线的框选照片'); return; }
    if (!window.Tesseract) { tip('正在下载离线识别组件…'); loadJs(0); return; }
    if (pi >= P.length) { tip('离线引擎起来了，但语言包没取到。可用大模型读图，或把文字粘贴进来。'); return; }
    var p = P[pi], out = [], k = 0;
    armWatchdog();
    tip('首次识别要下载中文语言包（约 1.7MB，之后本机缓存），正在准备…');
    (function next() {
      beat();
      if (k >= fs.length) {
        if (out.length) put(out.join('\n'));
        tip('识别完成（' + fs.length + ' 张），核对题号和选项后点「开始分析」');
        return;
      }
      var f = fs[k++];
      Tesseract.recognize(f, 'chi_sim', {
        workerPath: p.w, corePath: p.c, langPath: p.l,
        logger: function (m) {
          if (!m) return;
          beat();
          if (m.status === 'loading language traineddata') tip('正在下载中文语言包…（首次约 1.7MB）');
          else if (m.status === 'initializing api') tip('正在初始化识别引擎…');
          else if (m.status === 'recognizing text') tip('识别中 ' + Math.round((m.progress || 0) * 100) + '%（第 ' + k + '/' + fs.length + ' 张）');
        }
      }).then(function (r) {
        beat();
        out.push((r && r.data && r.data.text) || '');
        next();
      }).catch(function () { try { Tesseract.terminate && Tesseract.terminate(); } catch (e) { } if (!dead) tStart(pi + 1); });
    })();
  }

  function go() {
    dead = false;
    if (viaModel()) return;
    tip('没填大模型：改用离线识别组件（首次要下载约 10MB 引擎，之后本机缓存）。想更准更快，可在第 4 步填模型后重试。');
    tStart(0);
  }

  function hook() {
    var btn = document.getElementById('ocr');
    if (!btn) return;
    tip('填了第 4 步的大模型就直接读图（含公式更准）；没填则用离线识别组件（首次约 10MB，之后本机缓存）。');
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