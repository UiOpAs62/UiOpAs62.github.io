(function(){
var GRADE={'必修第一册':'高一','必修第二册':'高一','选择性必修第一册':'高二','选择性必修第二册':'高二','选择性必修第三册':'高三'};
var CURG='';
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function nameOf(sub){try{return (typeof subName==='function')?subName(sub):sub}catch(e){return sub}}
function isSenior(){try{return typeof S!=='undefined'&&S.stage==='senior'}catch(e){return false}}
function books(sub){var L=window.LXH&&window.LXH[nameOf(sub)];if(!L)return null;var ks=Object.keys(L),o=[],i;for(i=0;i<ks.length;i++)o.push([ks[i],L[ks[i]]]);return o}
function count(sub){if(!isSenior())return 0;var B=books(sub);if(!B)return 0;var n=0,i,j,k;for(i=0;i<B.length;i++)for(j=0;j<B[i][1].length;j++)for(k=0;k<B[i][1][j][1].length;k++)n++;return n}
function needChain(){
 var q=['lxg2.js?v=1','lxg3.js?v=1'],i=0;
 (function nx(){ if(i>=q.length){return} var s=document.createElement('script');s.src=q[i++];s.onload=nx;s.onerror=nx;document.body.appendChild(s); })();
}
function showH(sub){
 try{
  if(typeof S==='undefined'||S.stage!=='senior')return false;
  var B=books(sub);if(!B){needChain();return false}
  S.sub=sub;if(typeof saveS==='function')saveS();
  var t=document.getElementById('courseTitle'),sc=document.getElementById('courseSub');
  if(t)t.textContent='高中 · '+nameOf(sub);
  if(sc)sc.textContent='教材同步讲义 · 按年级、按册、按单元逐课讲 · 共 '+count(sub)+' 节课';
  var gs=['','高一','高二','高三'],gl=['全部','高一','高二','高三'],gi;
  var h='<div class="gbar"><span class="glb">选年级：</span>';
  for(gi=0;gi<gs.length;gi++)h+='<button type="button" class="gchip'+(CURG===gs[gi]?' on':'')+'" data-g="'+gs[gi]+'">'+gl[gi]+'</button>';
  h+='</div><div class="gtip">先选年级，再点册展开、点单元、点课时看讲解。每节写了核心概念、方法步骤和易错点，按人教A版教材目录编排；蓝色胶囊可一键打开国家平台该课名师授课视频。</div>';
  var shown=0,i,j,k;
  for(i=0;i<B.length;i++){
   var bk=B[i][0],us=B[i][1],n=0,gr=GRADE[bk]||'';
   if(CURG&&gr!==CURG)continue;
   shown++;
   for(j=0;j<us.length;j++)n+=us[j][1].length;
   h+='<details class="grp"'+(shown===1?' open':'')+'><summary><span>'+E(bk)+'</span><span class="num">'+(gr?gr+' · ':'')+n+' 节课</span></summary>';
   for(j=0;j<us.length;j++){
    h+='<details class="unit"><summary><span class="u">'+E(us[j][0])+'</span>（'+us[j][1].length+' 节）</summary>';
    for(k=0;k<us[j][1].length;k++)h+='<details class="les"><summary><span>'+E(us[j][1][k][0])+'</span></summary><div class="lx">'+E(us[j][1][k][1])+'</div></details>';
    h+='</details>';
   }
   h+='</details>';
  }
  if(!shown)h+='<div class="gtip">该年级本学科的讲义还在编写中。</div>';
  h+='<div class="sec"><div class="st">✍️ 本学科练习</div><div class="row" onclick="startQuiz()"><div><div class="t">开始做题 · 随机 20 题</div><div class="m">做完立刻出解析</div></div><span class="go">开始 ›</span></div><div class="row" onclick="startPaper()"><div><div class="t">组一套试卷</div><div class="m">10 题一套，交卷出解析</div></div><span class="go">组卷 ›</span></div></div>';
  var b=document.getElementById('courseBody');if(b)b.innerHTML=h;
  if(typeof go==='function')go('course');
  return true;
 }catch(e){return false}
}
function goGrade(g){
 CURG=g||'';
 try{ if(typeof S!=='undefined'&&S.stage==='senior'){ showH(S.sub||'数学'); } }catch(e){}
}
window.__lxH7=showH;
window.__lxG7=goGrade;
window.lxG=goGrade;
window.lxShowH=showH;
function installEvt(){
 if(window.__lxg7)return;
 window.__lxg7=1;
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('.gchip'):null;
  if(b){e.preventDefault();e.stopPropagation();goGrade(b.getAttribute('data-g')||'');}
 },true);
}
installEvt();
function wrapCourse(){
 if(window.__lxC7)return;
 window.__lxC7=1;
 var prev=window.showCourse;
 window.__lxPrevCourse=prev;
 window.showCourse=function(sub){ if(showH(sub))return; if(prev)prev(sub) };
 var og=window.renderGrid;
 if(og){var wg=function(){og();if(!isSenior())return;try{var cs=document.querySelectorAll('#grid .card'),i,id,n,c,t;for(i=0;i<cs.length;i++){id=cs[i].getAttribute('data-sub');n=count(id);if(!n)continue;c=cs[i].querySelector('.cnt');if(!c)continue;t=c.textContent.replace(/[0-9]+ 讲$/,'');c.textContent=t+n+' 节课 · 高一→高三'}}catch(e){}};window.renderGrid=wg;}
}
wrapCourse();
var tick=0,iv=setInterval(function(){
 tick++;
 installEvt();
 if(window.lxShowH!==showH)window.lxShowH=showH;
 if(window.lxG!==goGrade)window.lxG=goGrade;
 if(window.showCourse&&window.showCourse!==showH){
  var sc=window.showCourse;
  if(!sc.__w7){var w=function(sub){if(showH(sub))return;sc(sub)};w.__w7=1;window.showCourse=w;}
 }
 if(tick>120)clearInterval(iv);
},500);
needChain();
})();
