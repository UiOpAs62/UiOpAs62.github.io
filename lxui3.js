(function(){
var CH={primary:'小学',junior:'初中',senior:'高中'};
var sty=document.createElement('style');
sty.textContent='.grp{background:#fff;border:1px solid #e6edf5;border-radius:12px;margin:0 0 10px;overflow:hidden}'+
'.grp>summary{list-style:none;cursor:pointer;padding:11px 12px;font-size:14px;font-weight:600;color:#14457a;background:#f4f8fd;display:flex;justify-content:space-between;align-items:center;gap:8px}'+
'.grp>summary::-webkit-details-marker{display:none}'+
'.grp>summary .num{font-size:11px;font-weight:400;color:#fff;background:#a8201d;border-radius:999px;padding:2px 8px}'+
'.unit{margin:0;border-top:1px dashed #eef2f7;padding:0 12px}'+
'.unit>summary{list-style:none;cursor:pointer;padding:10px 0;font-size:13.5px;font-weight:600;color:#222}'+
'.unit>summary::-webkit-details-marker{display:none}'+
'.unit>summary .u{color:#14457a}'+
'.les{margin:0 0 8px}'+
'.les>summary{list-style:none;cursor:pointer;padding:8px 10px;font-size:13px;color:#333;background:#fbfcfe;border:1px solid #eef2f7;border-radius:9px;display:flex;justify-content:space-between;gap:8px}'+
'.les>summary::-webkit-details-marker{display:none}'+
'.les[open]>summary{background:#eef5fd;border-color:#cfe0f3;color:#14457a}'+
'.vtag{flex:0 0 auto;font-size:10.5px;color:#fff;background:#a8201d;border-radius:999px;padding:1px 7px;line-height:16px}'+
'.lx{font-size:13.5px;line-height:1.85;color:#333;padding:9px 11px;margin:6px 0 0;background:#fff;border-left:3px solid #a8201d;border-radius:0 8px 8px 0}'+
'.vbox{margin:9px 0 0}'+
'.vbtn{display:inline-block;background:#14457a;color:#fff;border:0;border-radius:9px;padding:9px 15px;font-size:13px;cursor:pointer;font-family:inherit}'+
'.vbtn:active{opacity:.85}'+
'.vframe{position:relative;width:100%;padding-top:56.25%;background:#000;border-radius:10px;overflow:hidden;margin:8px 0 0}'+
'.vframe iframe{position:absolute;left:0;top:0;width:100%;height:100%;border:0}'+
'.vsrc{font-size:11.5px;color:#8a93a0;margin:6px 0 0;line-height:1.6}'+
'.gtip{font-size:12px;color:#888;margin:0 0 12px;line-height:1.6}';
document.head.appendChild(sty);

function keyOf(sub){return (typeof subName==='function')?subName(sub):sub}
function gradesOf(sub){
 if(typeof S!=='undefined'&&S.stage!=='primary')return null;
 var L=LXS[keyOf(sub)];if(!L)return null;
 if(Object.prototype.toString.call(L)==='[object Array]')return L;
 var ks=Object.keys(L),out=[],i;for(i=0;i<ks.length;i++)out.push([ks[i],L[ks[i]]]);
 return out}
window.lxCount=function(sub){
 var G=gradesOf(sub);if(!G)return 0;var n=0,i,j;
 for(i=0;i<G.length;i++)for(j=0;j<G[i][1].length;j++)n+=G[i][1][j][1].length;
 return n;
};
function allCnt(){var k,t=0;for(k in LXS){if(!LXS[k])continue;var ks=Object.keys(LXS[k]),i,j;for(i=0;i<ks.length;i++)for(j=0;j<LXS[k][ks[i]].length;j++)t+=LXS[k][ks[i]][j][1].length}return t}
function vbOf(sub,g,les){
 if(keyOf(sub)!=='数学')return null;
 var D=window.VDM;if(!D)return null;
 var b=D[g];if(!b||!b.ps)return null;
 var p=b.ps[les];
 return p?{bv:b.bv,p:p,t:b.title||''}:null;
}
function cntVid(sub){
 if(keyOf(sub)!=='数学')return 0;
 var G=gradesOf(sub);if(!G)return 0;var n=0,i,j,k;
 for(i=0;i<G.length;i++)for(j=0;j<G[i][1].length;j++)for(k=0;k<G[i][1][j][1].length;k++)if(vbOf(sub,G[i][0],G[i][1][j][1][k][0]))n++;
 return n;
}
window.lxShow=function(sub){
 var G=gradesOf(sub);
 if(!G)return false;
 S.sub=sub;saveS();
 var nv=cntVid(sub);
 $('#courseTitle').textContent=CH[S.stage]+' · '+subName(sub);
 $('#courseSub').textContent='教材同步讲义 · 按年级分单元逐课讲 · 共 '+lxCount(sub)+' 节课'+(nv?(' · 其中 '+nv+' 节可看整课视频'):'');
 var h='<div class="gtip">下面按年级分册列出，点年级展开，再点单元、点课时看讲解。每节课都写了核心概念、方法步骤和易错点。'+(nv?'带 <span class="vtag">▶ 视频</span> 标记的课时，点开后可<b>在本页直接播放</b>这一节课的整段名师讲解，不用跳转。':'')+'</div>';
 var i,j,k;
 for(i=0;i<G.length;i++){
  var g=G[i][0],us=G[i][1],n=0;
  for(j=0;j<us.length;j++)n+=us[j][1].length;
  h+='<details class="grp"'+(i===0?' open':'')+'><summary><span>'+esc(g)+'</span><span class="num">'+n+' 节课</span></summary>';
  for(j=0;j<us.length;j++){
   h+='<details class="unit"><summary><span class="u">'+esc(us[j][0])+'</span>（'+us[j][1].length+' 节）</summary>';
   for(k=0;k<us[j][1].length;k++){
    var ln=us[j][1][k][0],tx=us[j][1][k][1],v=vbOf(sub,g,ln);
    h+='<details class="les"><summary><span>'+esc(ln)+'</span>'+(v?'<span class="vtag">▶ 视频</span>':'')+'</summary>'+
       '<div class="lx">'+esc(tx)+'</div>'+
       (v?('<div class="vbox"><button class="vbtn" data-bv="'+v.bv+'" data-p="'+v.p+'">▶ 播放本课视频讲解</button>'+
           '<div class="vsrc">视频来源：哔哩哔哩 · '+esc(v.t)+' 第'+v.p+'P</div></div>'):'')+
       '</details>';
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
document.addEventListener('click',function(e){
 var b=e.target.closest?e.target.closest('.vbtn'):null;
 if(!b)return;
 var bv=b.getAttribute('data-bv'),p=b.getAttribute('data-p');
 var box=document.createElement('div');
 box.className='vframe';
 box.innerHTML='<iframe src="https://player.bilibili.com/player.html?bvid='+bv+'&page='+p+'&autoplay=1&danmaku=0&high_quality=1" scrolling="no" frameborder="0" allowfullscreen="true" allow="autoplay; fullscreen"></iframe>';
 b.parentNode.insertBefore(box,b.nextSibling);
 b.style.display='none';
},true);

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
if(typeof renderGrid==='function')try{renderGrid()}catch(e){}
})();
(function(){if(window.__sBoot)return;window.__sBoot=1;function add(src,next){var s=document.createElement('script');s.src=src;s.onload=next||function(){};s.onerror=next||function(){};document.body.appendChild(s)}add('vdm.js?v=1',function(){try{if(window.VDM&&document.querySelector('#courseBody .grp')&&window.S&&S.sub)window.lxShow(S.sub)}catch(e){}add('stat.js?v=2',function(){add('statui.js?v=2')})})})();
