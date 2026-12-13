(function(){
var CH={primary:'小学',junior:'初中',senior:'高中'};
function keyOf(sub){return (typeof subName==='function')?subName(sub):sub}
window.lxCount=function(sub){
 var L=LXS[keyOf(sub)];if(!L)return 0;var n=0,i,j;
 for(i=0;i<L.length;i++)for(j=0;j<L[i][1].length;j++)n++;
 return n;
};
function allCnt(){var t=0,k;for(k in LXS){var L=LXS[k],i,j;for(i=0;i<L.length;i++)for(j=0;j<L[i][1].length;j++)t++;}return t}

window.lxShow=function(sub){
 var L=LXS[keyOf(sub)];
 if(!L)return false;
 S.sub=sub;saveS();
 $('#courseTitle').textContent=CH[S.stage]+' · '+subName(sub);
 $('#courseSub').textContent='教材同步讲义 · 按年级分单元逐课讲 · 共 '+lxCount(sub)+' 节课';
 var h='<div class="gtip">点年级展开，再点单元、点课时看讲解。每节课都写了核心概念、方法步骤和易错点。</div>';
 var i,j,k;
 for(i=0;i<L.length;i++){
  var g=L[i][0],us=L[i][1],n=0;
  for(j=0;j<us.length;j++)n+=us[j][1].length;
  h+='<details class="grp"'+(i===0?' open':'')+'><summary><span>'+esc(g)+'</span><span class="num">'+n+' 节课</span></summary>';
  for(j=0;j<us.length;j++){
   h+='<details class="unit"><summary><span class="u">'+esc(us[j][0])+'</span>（'+us[j][1].length+' 节）</summary>';
   for(k=0;k<us[j][1].length;k++){
    h+='<details class="les"><summary>'+esc(us[j][1][k][0])+'</summary><div class="lx">'+esc(us[j][1][k][1])+'</div></details>';
   }
   h+='</details>';
  }
  h+='</details>';
 }
 h+='<div class="sec"><div class="st">✍️ 本学科练习</div><div class="row" onclick="startQuiz()"><div><div class="t">开始做题 · 随机 20 题</div><div class="m">做完立刻出解析</div></div><span class="go">开始 ›</span></div><div class="row" onclick="startPaper()"><div><div class="t">组一套试卷</div><div class="m">10 题一套，交卷出解析</div></div><span class="go">组卷 ›</span></div></div>';
 $('#courseBody').innerHTML=h;
 go('course');
 return true;
};

var oldShow=window.showCourse;
window.showCourse=function(sub){
 if(window.lxShow(sub))return;
 oldShow(sub);
};
var og=window.renderGrid;
window.renderGrid=function(){
 og();
 var cards=document.querySelectorAll('#grid .card'),i;
 for(i=0;i<cards.length;i++){
  var id=cards[i].getAttribute('data-sub'),n=lxCount(id);
  if(!n)continue;
  var c=cards[i].querySelector('.cnt');
  if(c){var t=c.textContent.replace(/[0-9]+ 讲$/,'');c.textContent=t+n+' 节课'}
 }
};
if(window.lessonCount){
 var olc=window.lessonCount;
 window.lessonCount=function(){return olc()+allCnt()};
}
if(typeof renderStats==='function')renderStats();
})();