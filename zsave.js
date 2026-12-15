/* zsave.js — 真题页作答自动保存（不改动 zt.js）
   做到一半退出、刷新或换设备前，选择题与填空题的作答会实时保存在本机；
   再次打开同一张卷子时自动恢复。交卷后不受影响，可继续修改答案。
   识别方式：科目 + 卷别 = 一张卷；题号按卷面顺序；选项按选项顺序。 */
(function(){
var KEY='zt_ans';
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return{}}}
function save(o){try{localStorage.setItem(KEY,JSON.stringify(o))}catch(e){}}
function paperKey(){var c=document.querySelector('.ztchip.on'),s=document.getElementById('zSel');if(!c||!s)return '';
 var t=s.options[s.selectedIndex]?s.options[s.selectedIndex].text:'';return c.textContent.trim()+'|'+t}
function qs(){return document.querySelectorAll('#ztBody .zpq')}
var restoring=false;
function restore(){
 if(restoring)return;var pk=paperKey();if(!pk)return;var all=load(),p=all[pk];if(!p)return;
 restoring=true;
 try{var list=qs();for(var i=0;i<list.length;i++){var sv=p[i];if(!sv)continue;var q=list[i];
  if(sv.o!=null){var ops=q.querySelectorAll('.zop');var b=ops[sv.o];if(b&&!b.classList.contains('on'))b.click()}
  if(sv.t!=null){var ins=q.querySelectorAll('.zin,.zin2');var el=ins[sv.i||0];if(el&&el.value!==sv.t){el.value=sv.t;el.dispatchEvent(new Event('input',{bubbles:true}))}}
 }}finally{setTimeout(function(){restoring=false},300)}
}
function recalc(){
 if(restoring)return;var pk=paperKey();if(!pk)return;var all=load(),p=all[pk]||{},list=qs(),changed=false,any=false;
 for(var i=0;i<list.length;i++){var q=list[i],ops=q.querySelectorAll('.zop'),sel=-1;
  for(var j=0;j<ops.length;j++)if(ops[j].classList.contains('on')){sel=j;break}
  var ins=q.querySelectorAll('.zin,.zin2'),obj=null;
  if(sel>=0){obj=obj||{};obj.o=sel}
  for(var k=0;k<ins.length;k++){var v=ins[k].value.trim();if(v){obj=obj||{};obj.t=v;obj.i=k}}
  var old=p[i];var same=JSON.stringify(old||null)===JSON.stringify(obj);
  if(!same){changed=true;if(obj)p[i]=obj;else delete p[i]}
  if(obj)any=true;
 }
 if(changed){if(any)all[pk]=p;else delete all[pk];save(all)}
}
document.addEventListener('click',function(e){if(e.target.closest&&e.target.closest('.zop'))setTimeout(recalc,50)},true);
document.addEventListener('input',function(e){var el=e.target;if(el&&el.classList&&(el.classList.contains('zin')||el.classList.contains('zin2')))setTimeout(recalc,200)},true);
var tm=null;
function hook(){var b=document.getElementById('ztBody');if(!b||b.__zsave)return;b.__zsave=1;
 new MutationObserver(function(){clearTimeout(tm);tm=setTimeout(function(){restore();recalc()},250)}).observe(b,{childList:true,subtree:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hook);else hook();
window.addEventListener('load',function(){hook();setTimeout(function(){restore();recalc()},800)});
/* 列表页：有未完成作答的卷子，按钮显示「继续 · 已答 k 题」 */
var stl=document.createElement('style');stl.textContent='.zres{display:inline-block;font-size:11.5px;color:#1d7a3a;background:#eaf7ee;border-radius:6px;padding:2px 7px;margin-left:6px}';document.head.appendChild(stl);
function decorate(){var l=document.getElementById('ztList');if(!l)return;var all=load();if(!Object.keys(all).length)return;
 var rows=l.querySelectorAll('.ztrow');for(var i=0;i<rows.length;i++){var r=rows[i],t=r.querySelector('.t'),m=r.querySelector('.m'),go=r.querySelector('.go');if(!t||!m||!go||go.__d)continue;go.__d=1;
  var mm=/收录 (\d+) 题/.exec(m.textContent);var key=paperChip()+'|'+t.textContent.trim()+' · '+(mm?mm[1]:'')+' 题';var p=all[key];if(!p)continue;
  var k=0;for(var j in p)k++;if(!k)continue;
  go.innerHTML='继续作答 ›<span class="zres">已答 '+k+' 题</span>';
 }}
function paperChip(){var c=document.querySelector('.ztchip.on');return c?c.textContent.trim():''}
var lt=null;
function hookList(){var l=document.getElementById('ztList');if(!l||l.__zsv)return;l.__zsv=1;
 new MutationObserver(function(){clearTimeout(lt);lt=setTimeout(decorate,120)}).observe(l,{childList:true});}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',hookList);else hookList();
window.addEventListener('load',function(){hookList();setTimeout(decorate,900)});
/* 换设备/登录后可同步：window.ZSAVE_GET / ZSAVE_SET */
window.ZSAVE_GET=load;window.ZSAVE_SET=function(o){save(o||{});restore()};
})();
