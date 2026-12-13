var FS=['sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','lxvid.js'];
var __i=0;
(function nx(){
  if(__i>=FS.length){ if(window.vBuild){try{window.vBuild()}catch(e){}} return; }
  var s=document.createElement('script');
  s.src=FS[__i]+'?t='+Date.now();
  s.onload=function(){__i++;nx()};
  s.onerror=function(){__i++;nx()};
  document.head.appendChild(s);
})();
