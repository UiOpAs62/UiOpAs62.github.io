/* 智学 K12 · 全站统一导航（每页引入一次）
   用法：<script src="site-nav.js?v=1" data-page="gaokao" data-crumb="高考真题|./gaokao.html,原卷作答"></script>
   站点结构（唯一口径）：
     首页 index.html —— 学习讲义 / 视频课 / 练习 / 错题本 / 站内试卷（#jiangyi 直达教材讲义；jiangyi.html 已并入首页，仅保留跳转）
     高考真题 gaokao.html —— 分省分地区选卷（新疆 · 塔城地区）
        └ 真题原卷作答 zhenti.html —— 整卷作答 / 解析 / 判分 / 考点分析
        └ 拍照批改 shijuan.html —— 手里纸质卷识别批改 */
(function(){
var S=document.currentScript,pg=(S&&S.getAttribute('data-page'))||'';
var crumb=(S&&S.getAttribute('data-crumb'))||'';
var NAV=[
 {id:'home',t:'首页',h:'./index.html'},
 {id:'gaokao',t:'高考真题 · 分省',h:'./gaokao.html'},
 {id:'zhenti',t:'真题原卷作答',h:'./zhenti.html'},
 {id:'shijuan',t:'拍照批改',h:'./shijuan.html'},
 {id:'paper',t:'站内试卷',h:'./index.html#paper'}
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
var bar='<nav class="snav"><a class="slogo" href="./index.html">智学 K12</a>'+NAV.map(function(n){return '<a class="si'+(n.id===pg?' on':'')+'" href="'+n.h+'">'+n.t+'</a>'}).join('')+'<button class="szf" type="button" title="切换字号">Aa 字号</button></nav>';
var bc='';
if(crumb){bc='<div class="scrumb"><a href="./index.html">首页</a>'+crumb.split(',').map(function(s){var a=s.split('|');return a[1]?' › <a href="'+a[1]+'">'+a[0]+'</a>':' › <span>'+a[0]+'</span>'}).join('')+'</div>'}
document.body.insertAdjacentHTML('afterbegin',bar+bc);
/* 全站字号：标准 / 大字 / 特大，记忆在本机；真题页（ztpage）有自己的字号样式，只切换类名 */
var FL=['标准','大字','特大'],FC=['','zbig','zmax'];
function fcur(){try{return +localStorage.getItem('zt_font')||0}catch(e){return 0}}
function fapply(){var i=fcur();document.body.className=document.body.className.replace(/\s*\bz(big|max)\b/g,'');if(FC[i])document.body.className+=' '+FC[i];var b=document.querySelector('.szf');if(b)b.textContent='Aa '+FL[i]}
document.querySelector('.szf').onclick=function(){try{localStorage.setItem('zt_font',String((fcur()+1)%3))}catch(e){}fapply()};
fapply();
var foot='<footer class="sfoot"><div class="sfw">'
 +'<div class="sfc"><b class="t">学（日常同步）</b><a href="./index.html"'+(pg==='home'?' class="cur"':'')+'>学习讲义（小学—初中—高中）</a><a href="./index.html#video">教材同步视频课</a><a href="./index.html#quiz">练习（20 题一组）</a><a href="./index.html#wrong">错题本</a><a href="./index.html#paper"'+(pg==='paper'?' class="cur"':'')+'>站内试卷（按学科）</a><a href="./index.html#jiangyi">教材讲义（全部学科 · 含方法专题）</a></div>'
 +'<div class="sfc"><b class="t">考（高考真题）</b><a href="./gaokao.html"'+(pg==='gaokao'?' class="cur"':'')+'>① 分省分地区选卷（新疆 · 塔城地区）</a><a class="ind" href="./zhenti.html"'+(pg==='zhenti'?' class="cur"':'')+'>② 原卷作答 · 解析 · 判分 · 考点分析</a><a class="ind" href="./shijuan.html"'+(pg==='shijuan'?' class="cur"':'')+'>③ 拍照批改手里的纸质卷</a></div>'
 +'<div class="sfc"><b class="t">使用顺序</b>先按省份、地区、年份确定用哪套卷 → 打开原卷在卷面上作答 → 交卷看判分与考点分析 → 薄弱考点回站内同科套卷补练。数学、语文、英语 2023–2026 年新课标卷已可在站内整卷作答；其他科目 2023 年后的原卷暂未收录，可用拍照批改。</div>'
 +'</div><div class="src"><span>本站访问量</span><img class="svis" src="https://visitor-badge.laobi.icu/badge?page_id=uiopas62-site&view=flat-square" alt="访问量" onerror="this.style.display=\'none\'"><span class="sstat"></span>真题原卷 2013–2022 年来自公开开源高考真题集（SmartGaokaoPastPapers），2023–2026 年数学卷来自开源项目 DxAThing/Gaokao-Math-Problems-Compilation，语文、英语卷来自开源项目 mattochxueii/henan-gaokao-database（MIT），全部站内作答，不跳转外站；试题版权归各命题方；考点为自动归类，仅供定位薄弱环节。</div></footer>';
document.body.insertAdjacentHTML('beforeend',foot);
try{var hh=JSON.parse(localStorage.getItem('zt_hist')||'[]');if(hh.length){var g=0,t=0;hh.forEach(function(r){g+=r.got||0;t+=r.tot||0});var el=document.querySelector('.sstat');if(el)el.textContent=' · 本机已交卷 '+hh.length+' 次，累计 '+Math.round(g)+'/'+Math.round(t)+' 分'}}catch(e){}
/* 首页分区直达：#paper / #video / #quiz / #wrong 时自动切到对应分区 */
var hm=/^#(paper|video|quiz|wrong)$/.exec(location.hash);
if(hm){var n=0,t=setInterval(function(){if(++n>60){clearInterval(t);return}if(typeof go!=='function'){return}clearInterval(t);try{if(hm[1]==='paper'&&typeof paperList==='function')paperList();var g=document.querySelector('#nav [data-go="'+hm[1]+'"]');if(g)g.click();else go(hm[1]);if(hm[1]==='paper'&&typeof gkRow==='function')gkRow()}catch(e){}},200)}
})();
