/* 学情采集：学习时长 / 做题对错 / 试卷成绩，本地记录（zx5_stat） */
(function(){
var K='zx5_stat';
function j(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function sv(o){try{localStorage.setItem(K,JSON.stringify(o))}catch(e){}}
function pad(n){return n<10?'0'+n:''+n}
function day(off){var d=new Date();if(off)d.setDate(d.getDate()-off);return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function me(){try{var s=j('zx5_sess',null);return s&&s.u?s.u:'guest'}catch(e){return 'guest'}}
function body(u){var a=j(K,{});if(!a[u])a[u]={t:0,d:{},sub:{}};return {all:a,x:a[u]}}
function rec(u,dd,f,v){var b=body(u),x=b.x;if(!x.d[dd])x.d[dd]={};x.d[dd][f]=(x.d[dd][f]||0)+v;if(f==='s')x.t=(x.t||0)+v;x.last=Date.now();sv(b.all)}
function recSub(u,ok){
 var nm='';try{if(typeof subName==='function'&&typeof S!=='undefined'&&S.sub)nm=subName(S.sub)}catch(e){}
 if(!nm)return;var b=body(u),x=b.x;if(!x.sub)x.sub={};if(!x.sub[nm])x.sub[nm]={q:0,r:0};
 x.sub[nm].q++;if(ok)x.sub[nm].r++;sv(b.all)}

/* 学习时长：页面可见才计时，30 秒落盘 */
var acc=0;
function flush(){if(acc<=0)return;rec(me(),day(0),'s',acc);acc=0}
setInterval(function(){if(document.hidden)return;acc+=5;if(acc>=30)flush()},5000);
document.addEventListener('visibilitychange',function(){if(document.hidden)flush()});
window.addEventListener('beforeunload',flush);
window.addEventListener('pagehide',flush);

/* 做题：拦 bindQ 记录每题对错 */
function hookQ(){
 if(window.__sQh||typeof window.bindQ!=='function')return;window.__sQh=1;
 var ob=window.bindQ;
 window.bindQ=function(c,l,cb){
  ob(c,l,function(ok){
   var u=me();rec(u,day(0),'q',1);if(ok)rec(u,day(0),'r',1);recSub(u,ok);
   if(cb)cb(ok);
  });
 };
}
setInterval(hookQ,800);

/* 试卷交卷：读结果区分数 */
document.addEventListener('click',function(e){
 var t=e.target;if(!t||!t.closest)return;
 if(!t.closest('#submitPaper'))return;
 setTimeout(function(){
  var el=document.getElementById('paperScore');if(!el)return;
  var m=/答对\s*(\d+)/.exec(el.textContent||'');if(!m)return;
  var u=me();rec(u,day(0),'p',1);rec(u,day(0),'q',10);rec(u,day(0),'r',+m[1]);
 },400);
},true);

function agg(u){
 var a=j(K,{}),x=a[u]||{t:0,d:{}},i,d7=0,q=0,r=0,q7=0,r7=0,p=0,ds=[];
 for(i=6;i>=0;i--){var dd=day(i),o=x.d[dd]||{};d7+=(o.s||0);q7+=(o.q||0);r7+=(o.r||0);ds.push({d:dd,s:o.s||0,q:o.q||0})}
 for(var k in x.d){q+=x.d[k].q||0;r+=x.d[k].r||0;p+=x.d[k].p||0}
 return {sec:x.t||0,sec7:d7,q:q,r:r,q7:q7,r7:r7,acc:q?r/q:0,acc7:q7?r7/q7:0,p:p,last:x.last||0,days:ds,sub:x.sub||{}};
}
function fmt(sec){var h=Math.floor(sec/3600),m=Math.round(sec%3600/60);if(h)return h+' 时 '+(m?m+' 分':'');return (m||(sec>0?1:0))+' 分钟'}
function ago(t){if(!t)return '—';var n=Math.floor((Date.now()-t)/60000);if(n<1)return '刚刚';if(n<60)return n+' 分钟前';if(n<1440)return Math.floor(n/60)+' 小时前';return Math.floor(n/1440)+' 天前'}
window.sAgg=agg;window.sFmt=fmt;window.sAgo=ago;window.sPct=function(a){return Math.round(a*100)+'%'};
window.sStat={rec:rec,agg:agg,me:me,keys:K};
})();