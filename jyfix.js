/* jyfix.js — 讲义数据小修正 + 试卷页识别组件多镜像安装 */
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

  // ——— 试卷页：识别组件多镜像加载（不依赖单一 CDN）———
  if (!/shijuan/i.test(location.pathname)) return;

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

  function say(t) { var e = document.getElementById('ocrTip'); if (e) e.textContent = t; }

  function loadJs(i) {
    if (i >= JS.length) { say('识别组件几个镜像都没连上：可以直接把试卷文字粘贴到上面框里，后面的分析和识别结果完全一样。'); return; }
    var s = document.createElement('script');
    s.src = JS[i];
    s.onload = function () { start(0); };
    s.onerror = function () { loadJs(i + 1); };
    document.head.appendChild(s);
  }

  function start(pi) {
    var inp = document.getElementById('file');
    var files = Array.prototype.slice.call((inp && inp.files) || []);
    if (!files.length) { alert('先选图片：点上面虚线的框选照片'); return; }
    if (!window.Tesseract) { say('正在下载识别组件…'); loadJs(0); return; }
    if (pi >= P.length) { say('识别引擎起来了，但语言包没下载成功。请稍后重试，或直接把文字粘贴到输入框。'); return; }
    var p = P[pi], out = [], k = 0;
    say('首次识别要下载中文语言包（约 1.7MB，之后本机缓存），正在准备…');
    (function next() {
      if (k >= files.length) {
        var box = document.getElementById('paper');
        if (box) box.value = (box.value + '\n' + out.join('\n')).trim();
        say('识别完成（' + files.length + ' 张），核对题号和选项后点「开始分析」');
        return;
      }
      var f = files[k++];
      Tesseract.recognize(f, 'chi_sim', {
        workerPath: p.w, corePath: p.c, langPath: p.l,
        logger: function (m) {
          if (!m) return;
          if (m.status === 'loading language traineddata') say('正在下载中文语言包…（首次约 1.7MB）');
          else if (m.status === 'initializing api') say('正在初始化识别引擎…');
          else if (m.status === 'recognizing text') say('识别中 ' + Math.round((m.progress || 0) * 100) + '%（第 ' + k + '/' + files.length + ' 张）');
        }
      }).then(function (r) {
        out.push((r && r.data && r.data.text) || '');
        next();
      }).catch(function () { try { Tesseract.terminate && Tesseract.terminate(); } catch (e) { } start(pi + 1); });
    })();
  }

  function hook() {
    if (!document.getElementById('ocr')) return;
    document.addEventListener('click', function (e) {
      var t = e.target;
      while (t && t.nodeType === 1) {
        if (t.id === 'ocr') {
          e.stopPropagation(); e.preventDefault();
          start(0);
          return;
        }
        t = t.parentNode;
      }
    }, true);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook);
  else hook();
})();