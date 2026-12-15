/* zwrong.js — 真题页错题本（不改动 zt.js）
   交卷判分后，自动把本卷答错、部分对、未答的题收进错题本（保存在本机）；
   真题列表页顶部显示错题本：按考点分组，可展开看题、答案与解析，可一键回到原卷重做，可标记「已掌握」移除。 */
(function(){
var KEY='zt_wrong';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
function save(o){var ks=Object.keys(o);if(ks.length>400){ks.sort(function(a,b){return (o[a].t||0)-(o[b].t||0)});for(var i=0;i<ks.length-400;i++)delete o[ks[i]]}try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function chip(){var c=document.querySelector('.ztchip.on');return c?c.textContent.trim():''}
function paperKey(){var c=document.querySelector('.ztchip.on'),s=document.getElementById('zSel');if(!c||!s)return '';var o=s.options[s.selectedIndex];return o?c.textContent.trim()+'|'+o.text:''}
var STM={bad:'答错',pt:'部分对',un:'未答'};
/* ===== 交卷后收集 ===== */
function collect(){
 var pk=paperKey();if(!pk)return;
 var rows=document.querySelectorAll('#ztBody .zpq'),all=load(),n=0,i;
 for(i=0;i<rows.length;i++){var r=rows[i],k=r.getAttribute('data-k'),id=pk+'#'+k;
  var st=r.classList.contains('bad')?'bad':r.classList.contains('pt')?'pt':r.classList.contains('un')?'un':'ok';
  if(st==='ok'){delete all[id];continue}
  var pc=r.querySelector('.zpc'),kp=r.querySelector('.zkp'),pn=r.querySelector('.zpn'),ans=r.querySelector('.zr .zans b'),an=r.querySelector('.zr .zana'),q='';
  if(pc){var c=pc.cloneNode(true);var rm=c.querySelectorAll('.zr,.zexp,.zsg');for(var j=0;j<rm.length;j++)rm[j].parentNode.removeChild(rm[j]);q=c.innerHTML}
  if(!q&&!ans)continue;
  all[id]={s:chip(),p:pk.split('|')[1].replace(/ · \d+ 题$/,''),k:k,n:pn?pn.textContent.trim():String(+k+1),kp:kp?kp.textContent.trim():'未归类考点',st:st,a:ans?ans.innerHTML.trim():'',e:an?an.innerHTML.trim().slice(0,6000):'',q:q.slice(0,8000),t:Date.now()};
  n++;
 }
 save(all);if(n)toast('已收进错题本 '+n+' 题');
}
var T=null;
function toast(m){var d=document.getElementById('ztToast');if(!d){d=document.createElement('div');d.id='ztToast';document.body.appendChild(d)}
 d.textContent=m;d.classList.add('show');clearTimeout(T);T=setTimeout(function(){d.classList.remove('show')},2600)}
function wrap(){if(window.ztSubmit&&!window.ztSubmit.__w){var o=window.ztSubmit;var f=function(){var r=o.apply(this,arguments);try{collect()}catch(e){}return r};f.__w=1;window.ztSubmit=f}}
if(window.ztSubmit)wrap();else window.addEventListener('load',wrap);
/* ===== 列表页渲染 ===== */
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function link(s,p){var seg=p.split(' · '),y=(seg[0]||'').replace(/\D/g,''),c=seg[1]||'',v=seg.length>2?seg[2]:'';return 'zhenti.html?s='+encodeURIComponent(s)+'&y='+y+'&c='+encodeURIComponent(c)+(v?'&v='+encodeURIComponent(v):'')}
var injecting=false;
function render(){
 var l=document.getElementById('ztList');if(!l||injecting)return;
 var old=l.querySelector('.zwrong');if(old)old.parentNode.removeChild(old);
 var all=load(),ks=Object.keys(all);if(!ks.length){injecting=false;return}
 var G={},i;for(i=0;i<ks.length;i++){var w=all[ks[i]],k=w.kp+'|'+w.s;if(!G[k])G[k]={kp:w.kp,s:w.s,n:0,it:[]};G[k].n++;G[k].it.push([ks[i],w])}
 var gs=Object.keys(G).map(function(k){return G[k]}).sort(function(a,b){return b.n-a.n});
 var h='<div class="zwrong"><div class="zwtop"><div><div class="zwttl">📕 错题本 · 共 '+ks.length+' 题</div><div class="zwsub">交卷后自动收录答错 / 部分对 / 未答的题；按考点分组，点题展开看答案与解析。重做后答对会自动移出。</div></div><button class="zwclear" data-zc="1">清空错题本</button></div>';
 var tot=ks.length,gi=0;
 gs.forEach(function(g){
  h+='<details class="zwgrp"'+(gi++===0?' open':'')+'><summary><span class="zwgk">'+esc(g.kp)+'</span><span class="zwgs">'+esc(g.s)+' · '+g.n+' 题 · 占错题 '+Math.round(g.n/tot*100)+'%</span></summary>';
  g.it.sort(function(a,b){return b[1].t-a[1].t});
  g.it.forEach(function(it){var id=it[0],w=it[1];
   h+='<details class="zwit zst-'+w.st+'"><summary><span class="zwn">'+esc(w.s)+' '+esc(w.p)+' · 第 '+esc(w.n)+' 题</span><span class="zwtag">'+STM[w.st]+'</span><span class="zwa">答案：'+(w.a||'见解析')+'</span></summary>'
    +'<div class="zwq">'+w.q+'</div>'
    +(w.e?'<div class="zwe">【解析】'+w.e+'</div>':'')
    +'<div class="zwops"><a class="zwgo" href="'+link(w.s,w.p)+'">回到原卷重做 ›</a><button class="zwdel" data-zd="'+esc(id)+'">✓ 已掌握，移出错题本</button></div></details>';
  });
  h+='</details>';
 });
 h+='</div>';
 injecting=true;
 try{var w=l.querySelector('.ztlistwrap');if(w)w.insertAdjacentHTML('beforebegin',h);else l.insertAdjacentHTML('afterbegin',h)}finally{setTimeout(function(){injecting=false},50)}
}
document.addEventListener('click',function(e){
 var t=e.target;if(!t||!t.closest)return;
 var d=t.closest('[data-zd]');if(d){var all=load();delete all[d.getAttribute('data-zd')];save(all);render();toast('已移出错题本');return}
 var c=t.closest('[data-zc]');if(c){if(typeof confirm==='function'&&!confirm('确定清空全部错题吗？此操作不可恢复。'))return;localStorage.removeItem(KEY);render();toast('错题本已清空');return}
 var g=t.closest('summary');if(g&&g.parentNode&&g.parentNode.classList.contains('zwit')){e.preventDefault();var p=g.parentNode;p.open=!p.open;return}
},true);
var lt=null;
function hook(){var l=document.getElementById('ztList');if(!l||l.__zw)return;l.__zw=1;new MutationObserver(function(){clearTimeout(lt);lt=setTimeout(render,150)}).observe(l,{childList:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
window.addEventListener('load',function(){hook();setTimeout(render,900)});
var st=document.createElement('style');st.textContent=
'.zwrong{background:#fff;border:1px solid #e2eaf4;border-left:4px solid #a8201d;border-radius:12px;padding:12px 14px;margin:0 0 12px;animation:fi .26s ease}'
+'.zwtop{display:flex;justify-content:space-between;align-items:flex-start;gap:10px}'
+'.zwttl{font-size:15px;font-weight:700;color:#a8201d}'
+'.zwsub{font-size:12px;color:#6c7787;line-height:1.7;margin-top:3px}'
+'.zwclear{border:1px solid #e2eaf4;background:#fff;color:#8b97a6;border-radius:8px;padding:6px 10px;font:600 12px/1 inherit;cursor:pointer;white-space:nowrap}'
+'.zwclear:hover{border-color:#a8201d;color:#a8201d}'
+'.zwgrp{margin-top:10px;border:1px solid #eef2f7;border-radius:9px;background:#fbfcfe}'
+'.zwgrp>summary{cursor:pointer;padding:9px 11px;list-style:none;display:flex;justify-content:space-between;gap:8px;align-items:center}'
+'.zwgrp>summary::-webkit-details-marker{display:none}'
+'.zwgk{font-size:13.5px;font-weight:700;color:#14457a}'
+'.zwgs{font-size:12px;color:#6c7787}'
+'.zwit{border-top:1px dashed #e6edf5;background:#fff}'
+'.zwit>summary{cursor:pointer;padding:9px 11px;list-style:none;display:flex;gap:8px;align-items:center;flex-wrap:wrap;font-size:13px}'
+'.zwit>summary::-webkit-details-marker{display:none}'
+'.zwn{color:#333;font-weight:600}'
+'.zwtag{font-size:11.5px;border-radius:5px;padding:2px 6px;background:#fdeeee;color:#a8201d}'
+'.zst-pt .zwtag{background:#fff7e8;color:#8a5a00}.zst-un .zwtag{background:#f2f7fd;color:#14457a}'
+'.zwa{font-size:12px;color:#1d7a3a;margin-left:auto}'
+'.zwq{padding:0 12px 6px;font-size:14px;line-height:1.9;color:#1f2733}'
+'.zwq .zop{cursor:default;pointer-events:none}.zwq .zin,.zwq .zin2{pointer-events:none}'
+'.zwe{padding:0 12px 8px;font-size:13.5px;line-height:1.85;color:#3b4657;background:#fbfcfe;border-top:1px dashed #e2eaf4;word-break:break-word}'
+'.zwe .zana{border:0;background:none;padding:0;margin:0;white-space:pre-wrap}'
+'.zwops{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:8px 12px 10px}'
+'.zwgo{font-size:12.5px;font-weight:600;color:#fff;background:#a8201d;border-radius:7px;padding:6px 11px;text-decoration:none}'
+'.zwdel{font:600 12px/1 inherit;border:1px solid #cfdbe8;background:#fff;color:#14457a;border-radius:7px;padding:6px 10px;cursor:pointer}'
+'.zwdel:hover{border-color:#1d7a3a;color:#1d7a3a}'
+'#ztToast{position:fixed;left:50%;bottom:78px;transform:translateX(-50%) translateY(20px);background:rgba(20,69,122,.95);color:#fff;font-size:13px;padding:9px 16px;border-radius:999px;opacity:0;pointer-events:none;transition:all .26s;z-index:99}'
+'#ztToast.show{opacity:1;transform:translateX(-50%) translateY(0)}';
document.head.appendChild(st);
window.ZWRONG_GET=load;
})();
