window.SDMPRAW=window.SDMPRAW||"";
(function(){
  var FS=['sdmp1.js','sdmp2.js','sdmp3.js','sdmp4.js','lxvid.js'];
  var i=0;
  (function next(){
    if(i>=FS.length){ if(window.vBuild){try{window.vBuild()}catch(e){}} return; }
    var s=document.createElement('script');
    s.src='https://cdn.jsdelivr.net/gh/UiOpAs62/UiOPAs62.github.io@main/'+FS[i]+'?t='+Date.now();
    s.onload=s.onerror=function(){ i++; next(); };
    document.head.appendChild(s);
  })();
})();
