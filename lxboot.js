(function(){
var a=['lxs_v7.js','lxclean.js','lxvrun.js'],i=0;
(function load(){
 if(i>=a.length)return;
 var s=document.createElement('script');
 s.src=a[i++]+'?v='+Date.now();
 s.onload=load;s.onerror=load;
 document.body.appendChild(s);
})();
})();
