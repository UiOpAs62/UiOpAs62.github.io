/* 智学 K12 · 全站统一导航（每页引入一次）
   用法：<script src="site-nav.js?v=7" data-page="gaokao" data-crumb="高考真题"></script>
   站点结构（唯一口径 · 一个功能一个模块）：
     ① 首页      index.html        （学段 → 年级 → 学期，统一选择）
     ② 讲义      index.html#jiangyi   （按年级 · 上下册 · 单元）
     ③ 视频课    index.html#video     （按年级 · 册 · 单元 · 课时）
     ④ 练习      index.html#quiz      （按年级 · 学期 · 单元出题）
     ⑤ 试卷      index.html#paper     （按年级出卷）
     ⑥ 错题本    index.html#wrong    （实际做错的题）
     ⑦ 高考真题  gaokao.html         （选地区 → 选学科 → 直接出卷 · 新疆/塔城地区）
        └ 原卷作答 zhenti.html        （整卷作答 / 解析 / 判分 / 考点分析 / 错题本）
        └ 拍照批改 shijuan.html       （纸质卷识别批改，真题模块的辅助工具） */
(function(){
var S=document.currentScript,pg=(S&&S.getAttribute('data-page'))||'';
var crumb=(S&&S.getAttribute('data-crumb'))||'';
var NAV=[
 {id:'home',t:'首页',h:'./index.html'},
 {id:'course',t:'讲义',h:'./index.html#jiangyi'},
 {id:'video',t:'视频课',h:'./index.html#video'},
 {id:'quiz',t:'练习',h:'./index.html#quiz'},
 {id:'paper',t:'试卷',h:'./index.html#paper'},
 {id:'wrong',t:'错题本',h:'./index.html#wrong'},
 {id:'gaokao',t:'高考真题',h:'./gaokao.html'}
];
var css='*{box-sizing:border-box}.snav{display:flex;align-items:center;gap:4px;flex-wrap:wrap;background:#fff;border-bottom:1px solid #e2eaf4;padding:8px 12px;position:sticky;top:0;z-index:80;box-shadow:0 2px 10px rgba(20,69,122,.05)}'
 +'.snav .slogo{font-size:14px;font-weight:700;color:#a8201d;margin:0 10px 0 0;text-decoration:none;white-space:nowrap}'
 +'.snav a.si{font-size:13px;color:#14457a;text-decoration:none;padding:6px 10px;border-radius:8px;white-space:nowrap;transition:all .26s}'
 +'.snav a.si:hover{background:#f2f7fd}.snav a.si.on{background:#a8201d;color:#fff}'
 +'.scrumb{max-width:1000px;margin:8px auto 0;padding:0 12px;font-size:12px;color:#8b97a6}.scrumb a{color:#14457a;text-decoration:none}'
 +'.sfoot{margin:26px 0 0;background:#fff;border-top:3px solid #a8201d;padding:16px 12px 90px;color:#55606e;font-size:12.5px;line-height:1.8}'
 +'.sfoot .sfw{max-width:1000px;margin:0 auto;display:flex;gap:18px;flex-wrap:wrap}.sfoot .sfc{flex:1;min-width:200px}'
 +'.sfoot b.t{display:block;color:#14457a;font-size:13.5px;margin:0 0 6px;padding-left:8px;border-left:3px solid #a8201d}'
 +'.sfoot a{display:block;color:#55606e;text-decoration:none;padding:2px 0}.sfoot a:hover{color:#a8201d}.sfoot a.cur{color:#a8201d;font-weight:700}'
 +'.snav .szf{margin-left:auto;border:1px solid #dbe6f2;background:#fff;color:#14457a;border-radius:8px;padding:6px 11px;font:600 12.5px/1 inherit;cursor:pointer;white-space:nowrap}'
 +'.snav .szf:hover{border-color:#a8201d;color:#a8201d}'
 +'body.zbig:not(.ztpage){zoom:1.15}body.zmax:not(.ztpage){zoom:1.3}'
 +'.sfoot .ind{padding-left:12px}.sfoot .src{color:#9aa5b3;font-size:11.5px;margin-top:8px}.sfoot .svis{vertical-align:middle;margin:0 4px 0 2px;height:18px}'
 +'@media(max-width:640px){.snav{padding:6px 8px}.snav .slogo{font-size:13px}.snav a.si{font-size:12px;padding:5px 7px}}';
var st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
var bar='<nav class="snav"><a class="slogo" href="./index.html">智学 K12</a>'+NAV.map(function(n){return '<a class="si'+((n.id===pg||(n.id==='gaokao'&&/^(zhenti|shijuan)$/.test(pg)))?' on':'')+'" href="'+n.h+'">'+n.t+'</a>'}).join('')+'<button class="szf" type="button" title="切换字号">Aa 字号</button></nav>';
var bc='';
if(crumb){bc='<div class="scrumb"><a href="./index.html">首页</a>'+crumb.split(',').map(function(s){var a=s.split('|');return a[1]?' › <a href="'+a[1]+'">'+a[0]+'</a>':' › <span>'+a[0]+'</span>'}).join('')+'</div>'}
document.body.insertAdjacentHTML('afterbegin',bar+bc);
/* 全站字号：标准 / 大字 / 特大，记忆在本机；真题页（ztpage）有自己的字号样式，只切换类名 */
var FL=['标准','大字','特大'],FC=['','zbig','zmax'];
function fcur(){try{return +localStorage.getItem('zt_font')||0}catch(e){return 0}}
function fapply(){var i=fcur();document.body.className=document.body.className.replace(/\s*\bz(big|max)\b/g,'');if(FC[i])document.body.className+=' '+FC[i];var b=document.querySelector('.szf');if(b)b.textContent='Aa '+FL[i]}
document.querySelector('.szf').onclick=function(){try{localStorage.setItem('zt_font',String((fcur()+1)%3))}catch(e){}fapply()};
fapply();
var C=function(id){return pg===id?' class="cur"':''};
var foot='<footer class="sfoot"><div class="sfw">'
 +'<div class="sfc"><b class="t">学 · 小学—初中—高中</b><a href="./index.html#jiangyi"'+C('course')+'>讲义（按年级 · 上下册 · 单元）</a><a href="./index.html#video"'+C('video')+'>视频课（按年级 · 册 · 单元 · 课时）</a><a href="./index.html#quiz"'+C('quiz')+'>练习（按年级 · 学期 · 单元出题）</a><a href="./index.html#paper"'+C('paper')+'>试卷（按年级出卷）</a><a href="./index.html#wrong"'+C('wrong')+'>错题本（实际做错的题）</a></div>'
 +'<div class="sfc"><b class="t">考 · 高考真题（高中 / 高三）</b><a href="./gaokao.html"'+C('gaokao')+'>① 选地区（新疆 · 塔城地区）→ 直接出本地区卷子</a><a class="ind" href="./zhenti.html"'+C('zhenti')+'>② 原卷作答 · 解析 · 判分 · 考点分析</a><a class="ind" href="./shijuan.html"'+C('shijuan')+'>③ 拍照批改手里的纸质卷</a></div>'
 +'<div class="sfc"><b class="t">使用顺序</b>平时：首页选学段、年级、学期 → 看讲义 → 看同步视频 → 做练习 / 试卷 → 错题本复习。高考：高中首页点“高考真题”选地区、学科 → 直接打开原卷作答 → 交卷看判分与考点分析 → 薄弱考点回同科套卷补练。数学、语文、英语 2023–2026 年新课标卷可整卷作答；其他科目 2023 年后的原卷暂未收录，可用拍照批改。</div>'
 +'</div><div class="src"><span>本站访问量</span><img class="svis" src="https://visitor-badge.laobi.icu/badge?page_id=uiopas62-site&view=flat-square" alt="访问量" onerror="this.style.display=\'none\'"><span class="sstat"></span>真题原卷 2013–2022 年来自公开开源高考真题集（SmartGaokaoPastPapers），2023–2026 年数学卷来自开源项目 DxAThing/Gaokao-Math-Problems-Compilation，语文、英语卷来自开源项目 mattochxueii/henan-gaokao-database（MIT），全部站内作答，不跳转外站；试题版权归各命题方；考点为自动归类，仅供定位薄弱环节。</div></footer>';
document.body.insertAdjacentHTML('beforeend',foot);
try{var hh=JSON.parse(localStorage.getItem('zt_hist')||'[]');if(hh.length){var g=0,t=0;hh.forEach(function(r){g+=r.got||0;t+=r.tot||0});var el=document.querySelector('.sstat');if(el)el.textContent=' · 本机已交卷 '+hh.length+' 次，累计 '+Math.round(g)+'/'+Math.round(t)+' 分'}}catch(e){}
/* 首页分区直达：#paper / #video / #quiz / #wrong 时自动切到对应分区 */
var hm=/^#(paper|video|quiz|wrong)$/.exec(location.hash);
if(hm){var n=0,t=setInterval(function(){if(++n>60){clearInterval(t);return}if(typeof go!=='function'){return}clearInterval(t);try{if(hm[1]==='paper'&&typeof paperList==='function')paperList();var g=document.querySelector('#nav [data-go="'+hm[1]+'"]');if(g)g.click();else go(hm[1]);if(hm[1]==='paper'&&typeof gkRow==='function')gkRow()}catch(e){}},200)}
})();
