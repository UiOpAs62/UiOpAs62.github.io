/* lxgc.js — 修正阶段四：未知册名（如「中外历史纲要」）不应被隐藏 */
(function () {
  var GR = {
    primary: ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级'],
    junior: ['七年级', '八年级', '九年级'],
    senior: ['高一', '高二', '高三']
  };
  function stage() { try { return (typeof S !== 'undefined' && S.stage) || 'senior'; } catch (e) { return 'senior'; } }
  function subj() { try { return (typeof S !== 'undefined' && S.sub) || 'math'; } catch (e) { return 'math'; } }
  function curG() {
    try { var t = window.__lxGrade && window.__lxGrade.state; if (!t) return ''; return t[stage() + '|' + subj()] || ''; } catch (e) { return ''; }
  }
  function gradeOf(s) {
    var P = ['一年级', '二年级', '三年级', '四年级', '五年级', '六年级', '七年级', '八年级', '九年级'];
    for (var i = 0; i < P.length; i++) if (s.indexOf(P[i]) === 0) return P[i];
    if (s.indexOf('选择性必修上册') === 0 || s.indexOf('选择性必修中册') === 0) return '高二';
    if (s.indexOf('选择性必修下册') === 0) return '高三';
    if (s.indexOf('选择性必修') === 0) return '高二';
    if (s.indexOf('必修') === 0) return '高一';
    return '';
  }
  function apply() {
    var st = stage(), sel = curG(), allow = GR[st] || GR.senior;
    var grps = document.querySelectorAll('#courseBody details.grp'), i, changed = 0;
    for (i = 0; i < grps.length; i++) {
      var d = grps[i], sn = d.querySelector('summary span');
      var bk = sn ? sn.textContent : '';
      var g = gradeOf(bk), ok;
      if (g) ok = allow.indexOf(g) >= 0 && (!sel || g === sel);
      else ok = (st === 'senior' && (!sel || sel === '高一'));
      var hide = !ok;
      if (hide && d.style.display !== 'none') { d.style.display = 'none'; changed++; }
      else if (!hide && d.style.display === 'none') { d.style.display = ''; changed++; }
    }
    return changed;
  }
  setInterval(function () { try { apply(); } catch (e) { } }, 1000);
})();
