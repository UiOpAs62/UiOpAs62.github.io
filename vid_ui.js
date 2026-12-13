var VIDALL={primary:VIDP,junior:VIDJ,senior:VIDH};
var VSTG=/senior/.test(location.hash)?'senior':(/junior/.test(location.hash)?'junior':'primary');
var VSUBJ='语文';
var SEG='e7bbcefe-0590-11ed-9c79-92fc3b3249d5';
var VIDTAG={
'语文':{s:'6a749654-0772-11ed-ac74-092ab92074e6',v:'44bee8bc-54e6-11ed-9c34-850ba61fa9f4',b:{'必修上册':'eae5dc6a-147b-11ed-ab76-54d6327ace99','必修下册':'8ae7e58b74dd6f1a01750b71fb3900a3'}},
'数学':{s:'e7bbcf80-0590-11ed-9c79-92fc3b3249d5',v:'5036342963',b:{'必修第一册':'5036342972','必修第二册':'5036342973'}},
'英语':{s:'6a7495dc-0772-11ed-ac74-092ab92074e6',v:'ff8080814371757b01437c363a187b0a',b:{'必修第一册':'5036342972','必修第二册':'5036342973','必修第三册':'5036342977'}},
'物理':{s:'e7bbcfee-0590-11ed-9c79-92fc3b3249d5',v:'ff8080814371757b01437c363a187b0a',b:{'必修第一册':'5036342972','必修第二册':'5036342973'}},
'化学':{s:'e7bbd05c-0590-11ed-9c79-92fc3b3249d5',v:'ff8080814371757b01437c363a187b0a',b:{'必修第一册':'5036342972','必修第二册':'5036342973'}},
'生物':{s:'44bebcde-54e6-11ed-9c34-850ba61fa9f4',v:'ff8080814371757b01437c363a187b0a',b:{'必修1 分子与细胞':'5036342995','必修2 遗传与进化':'5036342996'}}
};
function ven(s){return encodeURIComponent(s)}
function vStageName(){return VSTG==='primary'?'小学':(VSTG==='junior'?'初中':'高中')}
function vPlatformHome(){return 'https://basic.smartedu.cn/syncClassroom/auto'}
function vBookUrl(book){
 var t=VIDTAG[VSUBJ];
 if(VSTG!=='senior'||!t||!t.b[book])return vPlatformHome();
 return 'https://basic.smartedu.cn/syncClassroom?defaultTag='+[SEG,t.s,t.v,t.b[book]].join('%2F');
}
function vBili(book,unit,les){return 'https://search.bilibili.com/all?keyword='+ven(vStageName()+' '+VSUBJ+' '+book+' '+unit+(les?' '+les:'')+' 名师课')}
function vSubjList(){var d=VIDALL[VSTG],a=[],k;for(k in d)a.push(k);return a}
function vRenderSubj(){var d=vSubjList(),h='',i;for(i=0;i<d.length;i++){h+='<button class="vchip'+(d[i]===VSUBJ?' on':'')+'" data-vs="'+d[i]+'">'+d[i]+'</button>'}document.getElementById('vSubj').innerHTML=h}
function vRenderBody(){
 var books=VIDALL[VSTG][VSUBJ]||[],h='',i,j,k;
 var el=document.getElementById('vBody');
 if(!el)return;
 if(!books.length){el.innerHTML='<p class="vempty">本学科暂无同步目录</p>';return}
 for(i=0;i<books.length;i++){
  var bk=books[i],units=bk[1],bu=vBookUrl(bk[0]);
  h+='<div class="vbook"><h3>'+bk[0]+' <a class="vgo" target="_blank" rel="noopener" href="'+bu+'">▶ 平台这本教材的课</a></h3>';
  for(j=0;j<units.length;j++){
   var un=units[j][0],ls=units[j][1]||[];
   h+='<div class="vunit"><div class="vut">'+un+'</div><div class="vls">';
   if(!ls.length){h+='<span class="vrow"><em>整章课程</em><a target="_blank" rel="noopener" href="'+vBili(bk[0],un,'')+'">▶ 视频</a></span>';}
   for(k=0;k<ls.length;k++){
    h+='<span class="vrow"><em>'+ls[k]+'</em><a target="_blank" rel="noopener" href="'+vBili(bk[0],un,ls[k])+'">▶ 听这一课</a></span>';
   }
   h+='</div></div>';
  }
  h+='</div>';
 }
 el.innerHTML=h;
}
function vBuild(){
 var seg=document.getElementById('vSeg');
 if(seg){
  var sb0=seg.querySelectorAll('button'),q;for(q=0;q<sb0.length;q++)sb0[q].className=sb0[q].getAttribute('data-s')===VSTG?'on':'';
 }
 if(seg&&!seg.getAttribute('data-b')){
  seg.setAttribute('data-b','1');
  seg.addEventListener('click',function(e){
   var b=e.target.closest('button');if(!b)return;
   var s=b.getAttribute('data-s');if(!s)return;
   VSTG=s;
   var bs=seg.querySelectorAll('button'),i;for(i=0;i<bs.length;i++)bs[i].className=bs[i]===b?'on':'';
   VSUBJ=vSubjList()[0];vRenderSubj();vRenderBody();
  });
  var sbb=document.getElementById('vSubj');
  sbb.addEventListener('click',function(e){
   var b=e.target.closest('button');if(!b)return;
   VSUBJ=b.getAttribute('data-vs');vRenderSubj();vRenderBody();
  });
 }
 vRenderSubj();vRenderBody();
}
var vidTries=0;
var vidT=setInterval(function(){
 if(document.getElementById('vBody')){clearInterval(vidT);vBuild();}
 else if(++vidTries>40)clearInterval(vidT);
},200);
