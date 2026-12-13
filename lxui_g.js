(function(){
var q=['lxg2.js?v=1','lxg3.js?v=1'],i=0;
function next(){
 if(i>=q.length){try{if(typeof lxShowH==='function'&&typeof S!=='undefined'&&S.stage==='senior'&&S.sub==='数学')lxShowH('数学')}catch(e){}return}
 var s=document.createElement('script');s.src=q[i++];s.onload=next;s.onerror=next;document.body.appendChild(s);
}
if(typeof document!=='undefined'&&document.body)next();
var GRADE={'必修第一册':'高一','必修第二册':'高一','选择性必修第一册':'高二','选择性必修第二册':'高二','选择性必修第三册':'高三'};
var CURG='';
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function nameOf(sub){try{return (typeof subName==='function')?subName(sub):sub}catch(e){return sub}}
function isSenior(){try{return typeof S!=='undefined'&&S.stage==='senior'}catch(e){return false}}
function books(sub){
 var L=window.LXH&&window.LXH[nameOf(sub)];
 if(!L)return null;
 var ks=Object.keys(L),out=[],i;for(i=0;i<ks.length;i++)out.push([ks[i],L[ks[i]]]);
 return out;
}
function count(sub){
 if(!isSenior())return 0;
 var B=books(sub);if(!B)return 0;var n=0,i,j,k;
 for(i=0;i<B.length;i++)for(j=0;j<B[i][1].length;j++)for(k=0;k<B[i][1][j][1].length;k++)n++;
 return n;
}
window.lxG=function(g){
 CURG=g||'';
 try{document.documentElement.setAttribute('data-g',CURG||'all')}catch(e){}
 var r=false;
 try{if(typeof S!=='undefined'&&S.stage==='senior'&&S.sub==='数学')r=lxShowH('数学')}catch(e){try{document.documentElement.setAttribute('data-lxerr',String(e&&e.message||e))}catch(e2){}}
 try{document.documentElement.setAttribute('data-lxr',String(r))}catch(e){}
};
window.lxShowH=function(sub){
 try{
  if(typeof S==='undefined')return false;
  if(S.stage!=='senior')return false;
  var B=books(sub);if(!B)return false;
  S.sub=sub;if(typeof saveS==='function')saveS();
  var t=document.getElementById('courseTitle'),sc=document.getElementById('courseSub');
  if(t)t.textContent='高中 · '+nameOf(sub);
  var total=count(sub);
  if(sc)sc.textContent='教材同步讲义 · 按年级、按册、按单元逐课讲 · 共 '+total+' 节课';
  var gs=['','高一','高二','高三'],gl=['全部','高一','高二','高三'],gi;
  var h='<div class="gbar"><span class="glb">选年级：</span>';
  for(gi=0;gi<gs.length;gi++){
   h+='<button type="button" class="gchip'+(CURG===gs[gi]?' on':'')+'" data-g="'+gs[gi]+'">'+gl[gi]+'</button>';
  }
  h+='</div>';
  h+='<div class="gtip">先选年级，再点册展开、点单元、点课时看讲解。每节写了核心概念、方法步骤和易错点，按人教A版教材目录编排；蓝色胶囊可一键打开国家平台该课名师授课视频。</div>';
  var shown=0,i,j,k;
  for(i=0;i<B.length;i++){
   var bk=B[i][0],us=B[i][1],n=0,gr=GRADE[bk]||'';
   if(CURG&&gr!==CURG)continue;
   shown++;
   for(j=0;j<us.length;j++)n+=us[j][1].length;
   h+='<details class="grp"'+(shown===1?' open':'')+'><summary><span>'+E(bk)+'</span><span class="num">'+(gr?gr+' · ':'')+n+' 节课</span></summary>';
   for(j=0;j<us.length;j++){
    h+='<details class="unit"><summary><span class="u">'+E(us[j][0])+'</span>（'+us[j][1].length+' 节）</summary>';
    for(k=0;k<us[j][1].length;k++){
     h+='<details class="les"><summary><span>'+E(us[j][1][k][0])+'</span></summary><div class="lx">'+E(us[j][1][k][1])+'</div></details>';
    }
    h+='</details>';
   }
   h+='</details>';
  }
  if(!shown)h+='<div class="gtip">该年级本学科的讲义还在编写中。</div>';
  h+='<div class="sec"><div class="st">✍️ 本学科练习</div><div class="row" onclick="startQuiz()"><div><div class="t">开始做题 · 随机 20 题</div><div class="m">做完立刻出解析</div></div><span class="go">开始 ›</span></div><div class="row" onclick="startPaper()"><div><div class="t">组一套试卷</div><div class="m">10 题一套，交卷出解析</div></div><span class="go">组卷 ›</span></div></div>';
  var b=document.getElementById('courseBody');if(b)b.innerHTML=h;
  if(typeof go==='function')go('course');
  return true;
 }catch(e){try{document.documentElement.setAttribute('data-lxerr','R:'+String(e&&e.message||e))}catch(e2){}return false}
};
if(!window.__lxgEvt){
 window.__lxgEvt=1;
 document.addEventListener('click',function(e){
  try{document.documentElement.setAttribute('data-clk',String(e.target&&e.target.className||''))}catch(e2){}
  var b=e.target&&e.target.closest?e.target.closest('.gchip'):null;
  if(b){e.preventDefault();window.lxG(b.getAttribute('data-g')||'');}
 },true);
}
var prev=window.showCourse;
window.showCourse=function(sub){
 if(window.lxShowH&&window.lxShowH(sub))return;
 if(prev)prev(sub);
};
var og=window.renderGrid;
if(og){window.renderGrid=function(){
 og();
 if(!isSenior())return;
 try{
  var cards=document.querySelectorAll('#grid .card'),i,id,n,c,t;
  for(i=0;i<cards.length;i++){
   id=cards[i].getAttribute('data-sub');n=count(id);if(!n)continue;
   c=cards[i].querySelector('.cnt');if(!c)continue;
   t=c.textContent.replace(/[0-9]+ 讲$/,'');c.textContent=t+n+' 节课 · 高一→高三';
  }
 }catch(e){}
}}
})();
