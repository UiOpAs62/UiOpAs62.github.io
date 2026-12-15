/* lxvrun.js — 按顺序并发加载（并发 6，保序），失败重试 */
(function () {
  var V = '45';
  var DATA = ['lxvstyle.js','sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','jy1.js','jy2.js','jy3.js','jy4.js','jy5.js','jy6.js','jy7.js','jy8.js','jy9.js','jy10.js','jy11.js','jy12.js','jy13.js','jy14.js','jy15.js','jy15fix.js','jy16.js','jy17.js','jy18.js','jy19.js','jy20.js','jy21.js','jy22.js','jy23.js','jy24.js','jy25.js','jy26.js','jy27.js','jy28.js','jy29.js','jy30.js','jy31.js','jy32.js','jy33.js','jy34.js','jy35.js','jy36.js','jy37.js','jy38.js','jy39.js','jy40.js','jy41.js','jy42.js','jy43.js','jy44.js','jy45.js','jy46.js','jy47.js','jy48.js','jy49.js','jy_s1.js','jy_s2.js','jy_s3.js','jy_s4.js','jy_g1.js','jy_g2.js','jy_g3.js','jy_g4.js','jy_g5.js','jy_g6.js','jy_s5.js','jy_s6.js','jy_s7.js','jy_s8.js','jy_s9.js','jy_s10.js','jy_c1.js','jy_c2.js','jy_c2m.js','jy_c3.js','jy_c4.js','jy_c5.js','jy_c6.js','jy_c7.js','jy_c8.js','jy_c9.js','jy_g7.js','jy_g8.js','jy_g9.js','jy_g10.js','jyfix.js'];
  var UI = ['lxvid2.js','lxvadd.js','lxgrade.js','lxvfix.js','lxjyui.js'];
  var POOL = 6;

  function one(f, cb, ver, tries) {
    var key = f + (ver || '');
    if (window.__lxload && window.__lxload[key]) { cb(); return; }
    var n = tries || 0;
    var s = document.createElement('script');
    s.src = '/' + f + (ver ? '?v=' + ver : '') + (n ? '&r=' + n : '');
    s.onload = function () { (window.__lxload = window.__lxload || {})[key] = 1; cb(); };
    s.onerror = function () {
      if (n < 3) { setTimeout(function () { one(f, cb, ver, n + 1); }, 700); }
      else { (window.__lxload = window.__lxload || {})[key] = 1; cb(); }
    };
    (document.head || document.body).appendChild(s);
  }

  function seq(list, done, ver) {
    var i = 0, running = 0, finished = 0, n = list.length, closed = false;
    if (!n) { done(); return; }
    function pump() {
      while (!closed && running < POOL && i < n) {
        var f = list[i++]; running++;
        one(f, function () {
          running--; finished++;
          if (finished >= n) { if (!closed) { closed = true; done(); } return; }
          pump();
        }, ver, 0);
      }
    }
    pump();
  }

  function ready() { return window.JY && Object.keys(window.JY).length > 0; }
  function tip(on) {
    var t = document.getElementById('lxtip');
    if (!on) { if (t) t.style.display = 'none'; return; }
    if (t) { t.style.display = 'block'; return; }
    t = document.createElement('div'); t.id = 'lxtip'; t.textContent = '讲义加载中…';
    t.style.cssText = 'position:fixed;right:14px;bottom:14px;z-index:99;background:#14457a;color:#fff;padding:8px 14px;border-radius:22px;font-size:13px;box-shadow:0 4px 14px rgba(20,69,122,.35)';
    (document.body || document.documentElement).appendChild(t);
  }

  function link(id, href, txt, bottom, bg) {
    if (document.getElementById(id)) return;
    var a = document.createElement('a');
    a.id = id; a.href = href; a.textContent = txt;
    a.style.cssText = 'position:fixed;right:14px;bottom:' + bottom + 'px;z-index:98;background:' + bg + ';color:#fff;padding:9px 14px;border-radius:22px;font-size:13px;text-decoration:none;box-shadow:0 4px 14px rgba(20,69,122,.3)';
    (document.body || document.documentElement).appendChild(a);
  }

  function fixCount() {
    var J = window.JY || {}, n = 0, any = false;
    /* 首页「讲义」数按当前学段统计：小学一~六年级、初中七~九年级、高中高一~高三 */
    var G = { primary: ['一年级','二年级','三年级','四年级','五年级','六年级'], junior: ['七年级','八年级','九年级'], senior: ['高一','高二','高三'] };
    var stg = 'senior'; try { stg = (window.S && S.stage) || 'senior'; } catch (e) { }
    var allow = G[stg] || G.senior;
    Object.keys(J).forEach(function (k) {
      var bks = (J[k] || {}).books;
      if (!bks || !bks.length) return;
      var map = {};
      bks.forEach(function (b) {
        if (!b || allow.indexOf(b.grade) < 0) return;
        any = true;
        var c = 0;
        (b.units || []).forEach(function (u) { c += (u[1] || []).length; });
        var key = b.book || '';
        if (!(key in map) || c > map[key]) map[key] = c;
      });
      Object.keys(map).forEach(function (k2) { n += map[k2]; });
    });
    if (!any || !n) return;
    var nc = document.getElementById('nCourse');
    if (nc && nc.textContent !== String(n)) nc.textContent = String(n);
  }

  function boot() {
    if (window.__lxchain) return;
    window.__lxchain = 1;
    if (!ready()) tip(true);
    seq(DATA, function () {
      seq(UI, function () {
        tip(false);
        try { if (window.vBuild) window.vBuild(); } catch (e) {}
        try { if (window.renderGrid) window.renderGrid(); } catch (e) {}
        link('lxsja', './shijuan.html', '试卷分析', 14, '#a8201d');
        link('lxjya', './index.html#jiangyi', '教材讲义', 58, '#14457a');
        fixCount(); setInterval(fixCount, 1200);
        setInterval(function () {
          var t = document.getElementById('lxtip');
          if (t) t.style.display = 'none';
        }, 1500);
      }, V);
    });
  }

  boot();
  if (document.readyState !== 'complete') {
    window.addEventListener('load', function () { setTimeout(function () { if (!ready()) { window.__lxchain = 0; boot(); } }, 700); });
  }
  setTimeout(function () { if (!ready()) { window.__lxchain = 0; boot(); } }, 2000);
})();
