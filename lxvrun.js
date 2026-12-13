var FS=['sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','lxvid.js'];
var __i=0;
(function nx(){
  if(__i>=FS.length){ if(window.vBuild){try{window.vBuild()}catch(e){}}
    var a=document.createElement('a');
    a.href='./jiangyi.html'; a.textContent='站内讲义';
    a.style.cssText='position:fixed;right:14px;bottom:14px;z-index:99;background:#14457a;color:#fff;padding:9px 14px;border-radius:22px;font-size:13px;text-decoration:none;box-shadow:0 4px 14px rgba(20,69,122,.35)';
    document.body.appendChild(a);
    setInterval(guard,700);
    return; }
  var s=document.createElement('script');
  s.src=FS[__i]+'?t='+Date.now();
  s.onload=function(){__i++;nx()};
  s.onerror=function(){__i++;nx()};
  document.head.appendChild(s);
})();

function guard(){
  try{
    var box=document.getElementById('vBody'); if(!box) return;
    var st=(window.S&&S.stage)||'primary', sub=(window.S&&S.sub)||'数学';
    if(sub==='数学') return;
    var hasLinks=!!box.querySelector('a.sdmv');
    if(box.getAttribute('data-gd')==='1'&&!hasLinks) return;
    var tip=st==='primary'?('小学'+sub):(st==='junior'?'初中'+sub:'高中'+sub);
    var extra=(st==='senior'&&sub==='语文')?'高中语文《必修上册》8 单元 30 节讲义已上线：<a href="./jiangyi.html" style="color:#14457a">去猜读讲义 →</a>':'';
    box.innerHTML='<p class="vhint" style="font-size:14px;line-height:1.9">'+tip+'的“逐课单一视频”与讲义正在按年级逐册补齐。为避免让你在一堆视频里自己挑，这里暂不列搜索页、不列视频列表；已完成的学科是<b>数学（小学 12 册 / 高中 5 册）</b>与<b>高中语文必修上册（仅讲义）</b>。'+extra+'</p>';
    box.setAttribute('data-gd','1');
    box.setAttribute('data-lx','0');
  }catch(e){}
}
