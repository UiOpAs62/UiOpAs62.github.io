(function(){
var GRADE={'必修第一册':'高一','必修第二册':'高一','选择性必修第一册':'高二','选择性必修第二册':'高二','选择性必修第三册':'高三'};
var CURG='';
var STOP={'概念':1,'应用':1,'复习':1,'小结':1,'习题':1,'探究':1,'基本':1,'一般':1,'简单':1,'实际':1,'综合':1,'初步':1,'认识':1,'性质':1,'运算':1};
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function nameOf(sub){try{return (typeof subName==='function')?subName(sub):sub}catch(e){return sub}}
function isSenior(){try{return typeof S!=='undefined'&&S.stage==='senior'}catch(e){return false}}
function books(sub){var L=window.LXH&&window.LXH[nameOf(sub)];if(!L)return null;var ks=Object.keys(L),o=[],i;for(i=0;i<ks.length;i++)o.push([ks[i],L[ks[i]]]);return o}
function count(sub){if(!isSenior())return 0;var B=books(sub);if(!B)return 0;var n=0,i,j,k;for(i=0;i<B.length;i++)for(j=0;j<B[i][1].length;j++)for(k=0;k<B[i][1][j][1].length;k++)n++;return n}
function needChain(){var q=['lxg2.js?v=1','lxg3.js?v=1'],i=0;(function nx(){if(i>=q.length)return;var s=document.createElement('script');s.src=q[i++];s.onload=nx;s.onerror=nx;document.body.appendChild(s)})()}
function gbar(active){
 var gs=['','高一','高二','高三'],gl=['全部','高一','高二','高三'],i,h='<div class="gbar"><span class="glb">选年级：</span>';
 for(i=0;i<gs.length;i++)h+='<button type="button" class="gchip'+(active===gs[i]?' on':'')+'" data-g="'+gs[i]+'">'+gl[i]+'</button>';
 return h+'</div>';
}
function showH(sub){
 try{
  if(typeof S==='undefined'||S.stage!=='senior')return false;
  var B=books(sub);if(!B){needChain();return false}
  S.sub=sub;if(typeof saveS==='function')saveS();
  var t=document.getElementById('courseTitle'),sc=document.getElementById('courseSub');
  if(t)t.textContent='高中 · '+nameOf(sub);
  if(sc)sc.textContent='教材同步讲义 · 按年级、按册、按单元逐课讲 · 共 '+count(sub)+' 节课';
  var h=gbar(CURG)+'<div class="gtip">先选年级，再点册展开、点单元、点课时看讲解。每节写了核心概念、方法步骤和易错点，按人教A版教材目录编排；蓝色胶囊可一键打开国家平台该课名师授课视频。</div>';
  var shown=0,i,j,k;
  for(i=0;i<B.length;i++){
   var bk=B[i][0],us=B[i][1],n=0,gr=GRADE[bk]||'';
   if(CURG&&gr!==CURG)continue;
   shown++;for(j=0;j<us.length;j++)n+=us[j][1].length;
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
 var onCourse=document.getElementById('p-course')&&document.getElementById('p-course').className!=='hide';
 var onQuiz=document.getElementById('p-quiz')&&document.getElementById('p-quiz').className!=='hide';
 var onPaper=document.getElementById('p-paper')&&document.getElementById('p-paper').className!=='hide';
 try{
  if(onCourse&&isSenior())showH(S.sub||'math');
  else if(onQuiz){if(typeof startQuiz==='function')startQuiz();else if(typeof quizAgain==='function')quizAgain()}
  else if(onPaper){if(typeof paperList==='function')paperList()}
 }catch(e){}
}
var KW={};
function kwsOf(g){
 if(KW[g])return KW[g];
 var out=[],seen={},B=books('数学');if(!B)return out;
 var i,j,k;
 for(i=0;i<B.length;i++){
  if((GRADE[B[i][0]]||'')!==g)continue;
  for(j=0;j<B[i][1].length;j++)for(k=0;k<B[i][1][j][1].length;k++){
   var nm=String(B[i][1][j][1][k][0]).replace(/^[\d.\s*、]+/,'');
   var segs=nm.split(/[^\u4e00-\u9fa5]+/),x;
   for(x=0;x<segs.length;x++){
    var s=segs[x];if(!s||s.length<2)continue;
    var cand=[s.slice(0,2),s.slice(0,3),s.slice(0,4)];
    for(var y=0;y<cand.length;y++){var w=cand[y];if(w.length<2||STOP[w]||seen[w])continue;seen[w]=1;out.push(w)}
   }
  }
 }
 KW[g]=out;return out;
}
function poolFiltered(all,g){
 var kw=kwsOf(g);if(!kw.length)return all;
 var out=[],i;
 for(i=0;i<all.length;i++){var q=String(all[i].q||'');for(var j=0;j<kw.length;j++){if(q.indexOf(kw[j])>=0){out.push(all[i]);break}}}
 return out.length>=8?out:all;
}
if(!window.__lxPool7&&typeof window.pool==='function'){
 window.__lxPool7=1;
 var op=window.pool;
 window.pool=function(st,sub){
  var all=op(st,sub);
  try{ if(st==='senior'&&sub==='math'&&CURG)return poolFiltered(all,CURG); }catch(e){}
  return all;
 };
}
function injectChips(boxSel,titleSel){
 var box=document.querySelector(boxSel);if(!box)return;
 var old=box.querySelector('.gbar');if(old)old.remove();
 var t=document.querySelector(titleSel);
 if(t&&CURG&&t.textContent.indexOf(CURG)<0)t.textContent=t.textContent.replace(/ · (全部|高一|高二|高三)/,'')+' · '+CURG;
 box.insertAdjacentHTML('afterbegin',gbar(CURG));
}
var oq=window.startQuiz;
if(oq&&!oq.__w7){var f=function(){oq();try{injectChips('#quizBody','#quizTitle')}catch(e){}};f.__w7=1;window.startQuiz=f}
var opap=window.startPaper;
if(opap&&!opap.__w7){var f2=function(){opap();try{injectChips('#paperBody','#p-paper h2');injectChips('#paperPaper','#paperTitle')}catch(e){}};f2.__w7=1;window.startPaper=f2}
var opl=window.paperList;
if(opl&&!opl.__w7){var f3=function(){
  if(CURG&&isSenior()){
   var box=document.getElementById('paperBody');if(!box){opl();return}
   var h=gbar(CURG)+'<div class="gtip">已只看「数学 · '+CURG+'」的卷子：每套 10 题，全部取自'+CURG+'教材范围（按本年级课时考点选题）。</div><div class="sec">';
   for(var i=1;i<=24;i++)h+='<div class="row" onclick="openPaper('+i+')"><div><div class="t">数学 · '+CURG+' · 第 '+i+' 套</div><div class="m">10 题 · 站内作答 · 带 AI 解析</div></div><span class="go">作答 ›</span></div>';
   h+='</div>';
   box.innerHTML=h;return;
  }
  opl();try{injectChips('#paperBody','#p-paper h2')}catch(e){}
};f3.__w7=1;window.paperList=f3}
window.__lxH7=showH;window.__lxG7=goGrade;window.lxG=goGrade;window.lxShowH=showH;
function installEvt(){
 if(window.__lxg7)return;window.__lxg7=1;
 document.addEventListener('click',function(e){
  var b=e.target&&e.target.closest?e.target.closest('.gchip'):null;
  if(b){e.preventDefault();e.stopPropagation();goGrade(b.getAttribute('data-g')||'');}
 },true);
}
installEvt();
function wrapCourse(){
 if(!window.__lxC7){window.__lxC7=1;var prev=window.showCourse;window.__lxPrevCourse=prev;window.showCourse=function(sub){if(showH(sub))return;if(prev)prev(sub)}}
 var og=window.renderGrid;
 if(og&&!window.__lxGrid7){window.__lxGrid7=1;window.renderGrid=function(){og();if(!isSenior())return;try{var cs=document.querySelectorAll('#grid .card'),i,id,n,c;for(i=0;i<cs.length;i++){id=cs[i].getAttribute('data-sub');n=count(id);if(!n)continue;c=cs[i].querySelector('.cnt');if(!c)continue;c.textContent=n+' 节课 · 高一→高三'}}catch(e){}}}
}
wrapCourse();
var tick=0,iv=setInterval(function(){
 tick++;installEvt();
 if(window.lxShowH!==showH)window.lxShowH=showH;
 if(window.lxG!==goGrade)window.lxG=goGrade;
 if(window.showCourse&&!window.showCourse.__w7){var sc=window.showCourse;var w=function(sub){if(showH(sub))return;sc(sub)};w.__w7=1;window.showCourse=w;}
 if(tick>240)clearInterval(iv);
},500);
needChain();
})();
