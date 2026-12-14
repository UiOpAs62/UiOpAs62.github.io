/* ztx.js — 新课标卷（2023–2026 数学）加载与解析
   来源：开源项目 DxAThing/Gaokao-Math-Problems-Compilation（CC BY-SA 4.0），题目上游 deekur/gaokaomath（CC BY 4.0）
   zt.js 在 window.ZTX 存在时自动并入数学卷列表；本文件仅做格式转换，题目与解析未作改动 */
(function(root){
var BASE=[
 'https://jsd.onmicrosoft.cn/gh/DxAThing/Gaokao-Math-Problems-Compilation@HEAD/',
 'https://fastly.jsdelivr.net/gh/DxAThing/Gaokao-Math-Problems-Compilation@HEAD/',
 'https://cdn.jsdelivr.net/gh/DxAThing/Gaokao-Math-Problems-Compilation@HEAD/',
 'https://gcore.jsdelivr.net/gh/DxAThing/Gaokao-Math-Problems-Compilation@HEAD/',
 'https://raw.githubusercontent.com/DxAThing/Gaokao-Math-Problems-Compilation/HEAD/'
];
var LIST=[
 {y:2023,f:'content/2023/new_gaokao_paper_1.tex',c:'新课标Ⅰ卷',v:'Ⅰ卷'},
 {y:2023,f:'content/2023/new_gaokao_paper_2.tex',c:'新课标Ⅱ卷',v:'Ⅱ卷'},
 {y:2024,f:'content/2024/new_gaokao_paper_1.tex',c:'新课标Ⅰ卷',v:'Ⅰ卷'},
 {y:2024,f:'content/2024/new_gaokao_paper_2.tex',c:'新课标Ⅱ卷',v:'Ⅱ卷'},
 {y:2025,f:'content/2025/national_paper_1.tex',c:'新课标Ⅰ卷',v:'Ⅰ卷'},
 {y:2025,f:'content/2025/national_paper_2.tex',c:'新课标Ⅱ卷',v:'Ⅱ卷'},
 {y:2026,f:'content/2026/national_paper_1.tex',c:'新课标Ⅰ卷',v:'Ⅰ卷'},
 {y:2026,f:'content/2026/national_paper_2.tex',c:'新课标Ⅱ卷',v:'Ⅱ卷'}
];
var CNAME='gk-zt-v1';
function texFix(s){
 s=String(s||'');
 s=s.replace(/\\texfigure\[[^\]]*\]\{img_repaint\/([^}]*)\.tex\}/g,function(m,p){return '\n[[IMG:img/'+p+'.png]]\n'});
 s=s.replace(/\\multicolumn\{(\d)\}\{[a-z]\}\{([^{}]*)\}/g,'$2').replace(/\\cline\{[^}]*\}/g,'');
 s=s.replace(/\\textasciitilde/g,'~').replace(/\\Z\b/g,'\\mathbb{Z}').replace(/\\begin\{center\}|\\end\{center\}|\\centering|\\par\b/g,'\n');
 s=s.replace(/\\FigureLayoutDeclare\{[^}]*\}\{[^}]*\}\{[^}]*\}/g,'');
 s=s.replace(/\\solutionfigure\{\\texfigure\[[^\]]*\]\{[^}]*\}\}/g,'');
 s=s.replace(/\\texfigure\[[^\]]*\]\{[^}]*\}/g,'（图略）');
 s=s.replace(/\\fillinblank\{\}/g,'______');
 s=s.replace(/\\begin\{enumerate\}([\s\S]*?)\\end\{enumerate\}/g,function(m,b){var i=0;return '\n'+b.replace(/\\item\s*/g,function(){return '\n('+(++i)+') '}).trim()+'\n'});
 s=s.replace(/\\bs\s*/g,'\\mathbf ').replace(/\\i\b/g,'i').replace(/\\e\b/g,'e').replace(/\\R\b/g,'\\mathbb{R}');
 s=s.replace(/\\item\s*/g,'\n');
 s=s.replace(/\\\(/g,'$').replace(/\\\)/g,'$').replace(/\\\[/g,'$$').replace(/\\\]/g,'$$');
 s=s.replace(/[ \t]+/g,' ').replace(/\n[ \t]+/g,'\n').replace(/\n{3,}/g,'\n\n');
 return s.trim();
}
// 分值：2023 年新课标卷为 8 单选×5 + 4 多选×5（部分选对得 2 分）+ 4 填空×5 + 解答 10/12/12/12/12/12（第 17 题 10 分、第 18–22 题各 12 分，已对照原卷分值标注）；2024 年起为 8×5 + 3×6 + 3×5 + 解答 13/15/15/17/17
function scoreOf(sec,k,y){var old=y<=2023;var r=/单选/.test(sec)?[5]:/多选/.test(sec)?(old?[5]:[6]):/填空/.test(sec)?[5]:(old?[10,12,12,12,12,12]:[13,15,15,17,17]);return r[Math.min(k,r.length-1)]}
function parseTex(tex,y,c,v){
 tex=String(tex||'');var qs=[],n=0,pos=0,sec='',k=0,lastSec=null;
 while(true){
  var s1=tex.indexOf('\\section{',pos),p1=tex.indexOf('\\begin{problem}',pos);
  if(p1<0)break;
  if(s1>=0&&s1<p1){sec=tex.slice(s1+9,tex.indexOf('}',s1));pos=s1+9;continue}
  var e1=tex.indexOf('\\end{problem}',p1);if(e1<0)break;
  var body=tex.slice(p1+15,e1);
  var nextP=tex.indexOf('\\begin{problem}',e1),nextS=tex.indexOf('\\section{',e1);
  var lim=Math.min(nextP<0?1e12:nextP,nextS<0?1e12:nextS);
  var tail=tex.slice(e1+13,lim);
  var am=/\\begin\{answer\}([\s\S]*?)\\end\{answer\}/.exec(tail),sm=/\\begin\{solution\}([\s\S]*?)\\end\{solution\}/.exec(tail);
  pos=e1+13;
  var opts=[],ci=body.indexOf('\\choices');
  if(ci>=0){
   var cb=body.slice(ci+8).replace(/\\\{/g,'&#123;').replace(/\\\}/g,'&#125;');
   var rm=/\{((?:[^{}]|\{(?:[^{}]|\{[^{}]*\})*\})*)\}/g,mm;
   while((mm=rm.exec(cb)))opts.push(mm[1].replace(/&#123;/g,'\\{').replace(/&#125;/g,'\\}').trim());
   body=body.slice(0,ci);
  }
  n++;if(sec!==lastSec){k=0;lastSec=sec}
  var stem=texFix(body);
  var q={_f:'x'+y,year:y,category:c,index:n,score:scoreOf(sec,k,y),question:n+'. '+stem,answer:'',analysis:''};
  k++;
  if(opts.length)q.question+='\n'+opts.map(function(o,i){return 'ABCD'[i]+'. '+texFix(o).replace(/\n+/g,' ')}).join('\n');
  if(am)q.answer=opts.length?texFix(am[1]).replace(/\$/g,'').replace(/\s+/g,''):texFix(am[1]);
  if(sm)q.analysis=texFix(sm[1]);
  q.t=/填空/.test(sec)?'fill':(opts.length?(/^[A-D]{2,4}$/.test(q.answer)?'mcm':'mc'):'sol');
  qs.push(q);
 }
 var sc=0,i;for(i=0;i<qs.length;i++){sc+=qs[i].score||0}
 return {y:y,c:c,v:v||'',qs:qs,n:qs.length,sc:sc,mc:0};
}
function fetchT(u,ms){return new Promise(function(res,rej){var c=new AbortController(),t=setTimeout(function(){c.abort();rej(new Error('timeout'))},ms||9000);fetch(u,{signal:c.signal}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(function(x){clearTimeout(t);if(/Package size exceeded/.test(x.slice(0,200)))throw new Error('mirror limit');res(x)},function(e){clearTimeout(t);rej(e)})})}
function cacheGet(key){if(!('caches' in root)||!root.caches||!root.caches.open)return Promise.resolve(null);return root.caches.open(CNAME).then(function(c){return c.match(key)}).then(function(r){return r?r.text():null}).catch(function(){return null})}
function cachePut(key,txt){if(!('caches' in root)||!root.caches||!root.caches.open)return;try{root.caches.open(CNAME).then(function(c){c.put(key,new Response(txt,{headers:{'Content-Type':'text/plain'}}))}).catch(function(){})}catch(e){}}
function raw(f){
 var key='gkx/'+f;
 return cacheGet(key).then(function(t){
  if(t)return t;
  return BASE.reduce(function(p,b){return p.catch(function(){return fetchT(b+f).then(function(x){cachePut(key,x);return x})})},Promise.reject(new Error('新课标卷镜像均无法访问')));
 });
}
function load(){
 return Promise.all(LIST.map(function(x){return raw(x.f).then(function(t){try{return parseTex(t,x.y,x.c,x.v)}catch(e){return null}}).catch(function(){return null})}))
  .then(function(a){return a.filter(function(p){return p&&p.n>=8})});
}
// 把题干/解析中的 [[IMG:相对路径]] 占位替换为站内 <img>，多镜像自动回退；全部失败则显示“（图略）”
function imgify(el){
 if(!el)return;
 var h=el.innerHTML.replace(/\[\[IMG:([^\]]+)\]\]/g,function(m,f){return '<img class="zfig" alt="题图" data-f="'+f+'" data-i="0" src="'+BASE[0]+f+'">'});
 if(h!==el.innerHTML)el.innerHTML=h;
}
function nextImg(img){var i=(+img.getAttribute('data-i')||0)+1;if(i<BASE.length){img.setAttribute('data-i',i);img.src=BASE[i]+img.getAttribute('data-f')}else{var t=document.createElement('span');t.className='zfigmiss';t.textContent='（图略）';img.parentNode&&img.parentNode.replaceChild(t,img)}}
if(root.document&&root.document.addEventListener&&!root.__ztxErr){root.__ztxErr=1;root.document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('zfig')){e.preventDefault();nextImg(t)}},true)}
root.ZTX={LIST:LIST,parseTex:parseTex,load:load,texFix:texFix,imgify:imgify};
if(typeof module!=='undefined'&&module.exports)module.exports={parseTex:parseTex,texFix:texFix,LIST:LIST};
})(typeof window!=='undefined'?window:this);
