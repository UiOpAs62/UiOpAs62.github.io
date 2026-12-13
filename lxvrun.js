window.SDMPRAW=window.SDMPRAW||"";
var FS=['sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','lxvid.js'];
var __i=0;
(function nx(){
  if(__i>=FS.length){ if(window.vBuild){try{window.vBuild()}catch(e){}} return; }
  var s=document.createElement('script');
  s.src='https://cdn.jsdelivr.net/gh/UiOpAs62/UiOPAs62.github.io@main/'+FS[__i]+'?t='+Date.now();
  s.onload=function(){__i++;nx()};
  s.onerror=function(){__i++;nx()};
  document.head.appendChild(s);
})();
