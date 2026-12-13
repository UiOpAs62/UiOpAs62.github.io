var VIDALL={primary:VIDP,junior:VIDJ,senior:VIDH};
var VSTG='primary',VSUBJ='语文';
function ven(s){return encodeURIComponent(s)}
function vStageName(){return VSTG==='primary'?'小学':(VSTG==='junior'?'初中':'高中')}
function vQuery(book,unit,les){return vStageName()+' '+VSUBJ+' '+book+' '+unit+(les?' '+les:'')+' 同步课'}
function vST(q){return 'https://basic.smartedu.cn/search?keyword='+ven(q)}
function vBL(q){return 'https://search.bilibili.com/all?keyword='+ven(q)}
function vSubjList(){var d=VIDALL[VSTG],a=[],k;for(k in d)a.push(k);return a}
function vRenderSubj(){var d=vSubjList(),h='',i;for(i=0;i<d.length;i++){h+='<button class="vchip'+(d[i]===VSUBJ?' on':'')+'" data-vs="'+d[i]+'">'+d[i]+'</button>'}document.getElementById('vSubj').innerHTML=h}
function vRenderBody(){
 var books=VIDALL[VSTG][VSUBJ]||[],h='',i,j,k;
 if(!books.length){document.getElementById('vBody').innerHTML='<p class="vempty">本学科暂无同步目录</p>';return}
 for(i=0;i<books.length;i++){
  var bk=books[i],units=bk[1];
  h+='<div class="vbook"><h3>'+bk[0]+'</h3>';
  for(j=0;j<units.length;j++){
   var un=units[j][0],ls=units[j][1]||[];
   h+='<div class="vunit"><div class="vut">'+un+'</div><div class="vls">';
   if(!ls.length)h+='<span class="vrow"><em>整章课程</em><a target="_blank" rel="noopener" href="'+vST(vQuery(bk[0],un,''))+'">▶ 看课（国家平台）</a><a target="_blank" rel="noopener" href="'+vBL(vQuery(bk[0],un,''))+'">备用（B站课堂）</a></span>';
   for(k=0;k<ls.length;k++){
    var q=vQuery(bk[0],un,ls[k]);
    h+='<span class="vrow"><em>'+ls[k]+'</em><a target="_blank" rel="noopener" href="'+vST(q)+'">▶ 看课</a><a target="_blank" rel="noopener" href="'+vBL(q)+'">B站</a></span>';
   }
   h+='</div></div>';
  }
  h+='</div>';
 }
 document.getElementById('vBody').innerHTML=h;
}
function vBuild(){
 var seg=document.getElementById('vSeg');
 if(seg&&!seg.getAttribute('data-b')){
  seg.setAttribute('data-b','1');
  seg.addEventListener('click',function(e){
   var b=e.target.closest('button');if(!b)return;
   var s=b.getAttribute('data-s');if(!s)return;
   VSTG=s;
   var bs=seg.querySelectorAll('button'),i;for(i=0;i<bs.length;i++)bs[i].className=bs[i]===b?'on':'';
   VSUBJ=vSubjList()[0];vRenderSubj();vRenderBody();
  });
  var sb=document.getElementById('vSubj');
  sb.addEventListener('click',function(e){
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
