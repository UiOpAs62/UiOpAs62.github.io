var FS=['lxvstyle.js','sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','jy1.js','jy2.js','jy3.js','jy4.js','jy5.js','jy6.js','jy7.js','jy8.js','lxvid.js','lxjyui.js'];
var __i=0;
(function nx(){
  if(__i>=FS.length){ if(window.vBuild){try{window.vBuild()}catch(e){} if(window.renderGrid){try{window.renderGrid()}catch(e){}}
    var a=document.createElement('a');
    a.href='./jiangyi.html'; a.textContent='站内讲义';
    a.style.cssText='position:fixed;right:14px;bottom:14px;z-index:99;background:#14457a;color:#fff;padding:9px 14px;border-radius:22px;font-size:13px;text-decoration:none;box-shadow:0 4px 14px rgba(20,69,122,.35)';
    document.body.appendChild(a);
    return; }
  var s=document.createElement('script');
  s.src=FS[__i]+'?t='+Date.now();
  s.onload=function(){__i++;nx()};
  s.onerror=function(){__i++;nx()};
  document.head.appendChild(s);
})();