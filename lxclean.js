(function(){
function clean(root){
 try{
  var as=(root||document).querySelectorAll('a');var i;
  for(i=0;i<as.length;i++){
   var a=as[i],h=a.getAttribute('href')||'';
   var isList=/search\.bilibili\.com/.test(h)||/\/syncClassroom(\/auto)?(\?|$)/.test(h);
   if(isList){var s=document.createElement('span');s.className='vempty';s.textContent='（本课暂无指定的单一视频）';if(a.parentNode)a.parentNode.replaceChild(s,a)}
  }
 }catch(e){}
}
clean(document);
var tm=null;
if(!window.__lxClean7){window.__lxClean7=1;try{new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(function(){clean(document)},250)}).observe(document.body,{childList:true,subtree:true})}catch(e){}}
})();
