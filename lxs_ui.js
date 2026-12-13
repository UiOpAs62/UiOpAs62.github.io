(function(){
var CH={primary:'小学',junior:'初中',senior:'高中'};
var st=document.createElement('style');
st.textContent='.grp{background:#fff;border:1px solid #e6edf5;border-radius:12px;margin:0 0 10px;overflow:hidden}\n.grp>summary{list-style:none;cursor:pointer;padding:11px 12px;font-size:14px;font-weight:600;color:#14457a;background:#f4f8fd;display:flex;justify-content:space-between;align-items:center;gap:8px}\n.grp>summary::-webkit-details-marker{display:none}\n.grp>summary .num{font-size:11px;font-weight:400;color:#fff;background:#a8201d;border-radius:999px;padding:2px 8px}\n.unit{margin:0;border-top:1px dashed #eef2f7;padding:0 12px}\n.unit>summary{list-style:none;cursor:pointer;padding:10px 0;font-size:13.5px;font-weight:600;color:#222}\n.unit>summary::-webkit-details-marker{display:none}\n.unit>summary .u{color:#14457a}\n.les{margin:0 0 8px}\n.les>summary{list-style:none;cursor:pointer;padding:8px 10px;font-size:13px;color:#333;background:#fbfcfe;border:1px solid #eef2f7;border-radius:9px}\n.les>summary::-webkit-details-marker{display:none}\n.les[open]>summary{background:#eef5fd;border-color:#cfe0f3;color:#14457a}\n.lx{font-size:13.5px;line-height:1.85;color:#333;padding:9px 11px;margin:6px 0 0;background:#fff;border-left:3px solid #a8201d;border-radius:0 8px 8px 0}\n.gtip{font-size:12px;color:#888;margin:0 0 12px;line-height:1.6}';
document.head.appendChild(st);

window.lxCount=function(sub){
 var L=LXS[sub];if(!L)return 0;var n=0,i,j;
 for(i=0;i<L.length;i++)for(j=0;j<L[i][1].length;j++)n++;
 return n;
};
function allCnt(){var t=0,k;for(k in LXS)t+=lxCount(k);return t}

window.lxShow=function(sub){
 var L=LXS[sub];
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
  if(c)c.textContent=c.textContent.replace(/[0-9]+ 讲$/,n+' 节课');
 }
};
if(window.lessonCount){
 var olc=window.lessonCount;
 window.lessonCount=function(){return olc()+allCnt()};
}
if(typeof renderStats==='function')renderStats();
})();