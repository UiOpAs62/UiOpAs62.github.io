/* zty.js — 2023–2026 年语文 / 英语新课标全国卷（站内整卷作答）
   来源：开源项目 mattochxueii/henan-gaokao-database（MIT 许可），题目、分值、参考答案与解析均取自该项目 data/papers 下的 JSON，未作改动；
   2023–2025 年英语卷的逐题解析（阅读、七选五、完形、语法填空、写作）取自开源项目 ZhangYixuan-in-BUPT/gaokao-english-exam-database 的「解析卷」文本，按原卷题号对应，内容未改动；2026 年英语卷及部分语文卷上游仅有参考答案、无逐题解析——这部分题目的解析由 AI 模型补写（见 ztya.js），页面上标注“〔AI 解析〕”。
   zt.js 在 window.ZTY 存在时自动把卷子并入「语文」「英语」列表；本文件只做格式转换。 */
(function(root){
var REPO='mattochxueii/henan-gaokao-database';
var BASE=[
 'https://jsd.onmicrosoft.cn/gh/'+REPO+'@HEAD/data/papers/',
 'https://fastly.jsdelivr.net/gh/'+REPO+'@HEAD/data/papers/',
 'https://gcore.jsdelivr.net/gh/'+REPO+'@HEAD/data/papers/',
 'https://cdn.jsdelivr.net/gh/'+REPO+'@HEAD/data/papers/',
 'https://raw.githubusercontent.com/'+REPO+'/HEAD/data/papers/'
];
var LIST=[
 {s:'语文',y:2023,v:'Ⅰ卷',f:'chinese/2023-cn-chinese-national-1.json'},
 {s:'语文',y:2024,v:'Ⅰ卷',f:'chinese/2024-cn-chinese-national-1.json'},
 {s:'语文',y:2024,v:'Ⅱ卷',f:'chinese/2024-cn-chinese-national-2.json'},
 {s:'语文',y:2025,v:'Ⅰ卷',f:'chinese/2025-cn-chinese-national-1.json'},
 {s:'语文',y:2025,v:'Ⅱ卷',f:'chinese/2025-cn-chinese-national-2.json'},
 {s:'语文',y:2026,v:'Ⅰ卷',f:'chinese/2026-cn-chinese-national-1.json'},
 {s:'语文',y:2026,v:'Ⅱ卷',f:'chinese/2026-cn-chinese-national-2.json'},
 {s:'英语',y:2023,v:'Ⅰ卷',f:'english/2023-cn-english-national-1.json',x:'2023·高考英语真题/2023年高考英语试卷（新课标Ⅰ卷）（解析卷）.docx.txt'},
 {s:'英语',y:2024,v:'Ⅰ卷',f:'english/2024-cn-english-national-1.json',x:'2024·高考英语真题/2024年高考英语试卷（新课标Ⅰ卷）（解析卷）.docx.txt'},
 {s:'英语',y:2024,v:'Ⅱ卷',f:'english/2024-cn-english-national-2.json',x:'2024·高考英语真题/2024年高考英语试卷（新课标Ⅱ卷）（解析卷）.docx.txt'},
 {s:'英语',y:2025,v:'Ⅰ卷',f:'english/2025-cn-english-national-1.json',x:'2025·高考英语真题/2025年高考英语试卷（全国Ⅰ卷）（解析卷）.docx.txt'},
 {s:'英语',y:2025,v:'Ⅱ卷',f:'english/2025-cn-english-national-2.json',x:'2025·高考英语真题/2025年高考英语试卷（全国Ⅱ卷）（解析卷）.docx.txt'},
 {s:'英语',y:2026,v:'Ⅰ卷',f:'english/2026-cn-english-national-1.json'},
 {s:'英语',y:2026,v:'Ⅱ卷',f:'english/2026-cn-english-national-2.json'}
];
var XBASE='https://jsd.onmicrosoft.cn/gh/ZhangYixuan-in-BUPT/gaokao-english-exam-database@HEAD/extracted-text/';
var XREPO='ZhangYixuan-in-BUPT/gaokao-english-exam-database';
var XB=[
 'https://jsd.onmicrosoft.cn/gh/'+XREPO+'@HEAD/extracted-text/',
 'https://fastly.jsdelivr.net/gh/'+XREPO+'@HEAD/extracted-text/',
 'https://gcore.jsdelivr.net/gh/'+XREPO+'@HEAD/extracted-text/',
 'https://raw.githubusercontent.com/'+XREPO+'/HEAD/extracted-text/'
];
var CNAME='gk-zt-v1';
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
// 短文正文：去掉 <u> 标签，换行转 <br>，空格标记 ___21___ / _56_ 加粗
function passageHtml(t){
 t=String(t||'').replace(/<\/?u>/g,'').replace(/\r/g,'');
 var m=t.match(/_{2,}\s*\d{1,2}\s*_{2,}|(?:^|[^_\d])_\d{1,2}_(?!\d)/g)||[];
 t=E(t).replace(/_{2,}\s*(\d{1,2})\s*_{2,}/g,function(a,n){return '<b class="zblank">___'+n+'___</b>'})
      .replace(/(^|[^_\d])_(\d{1,2})_(?!\d)/g,function(a,p,n){return p+'<b class="zblank">_'+n+'_</b>'})
      .replace(/\n/g,'<br>');
 return {html:t,marks:m};
}
// 短文中的空格序号（按出现顺序），用于把题目与卷面空格对上
function marksOf(t){var s=String(t||'').replace(/<\/?u>/g,'').replace(/_{2,}/g,'_'),r=[],m,re=/_(\d{1,2})_/g;while((m=re.exec(s)))r.push(m[1]);return r}
function figHtml(subj,refs,dir){
 var h='',i;for(i=0;i<(refs||[]).length;i++){var p=refs[i].path||'';if(/\.png|\.jpe?g|\.gif|\.webp/i.test(p))h+='<img class="zyfig" alt="题图" data-f="'+dir+'/'+p.replace(/^\.\//,'')+'" data-i="0" src="'+BASE[0]+dir+'/'+p.replace(/^\.\//,'')+'">'}
 return h;
}
// 解析卷文本：【21题详解】后紧跟该题解析，直到下一个【N题详解】或【答案】
function parseExpl(t){var m={},re=/【(\d{1,2})题详解】/g,a=[],x;while((x=re.exec(t)))a.push([+x[1],x.index,x.index+x[0].length]);
 for(var i=0;i<a.length;i++){var end=i+1<a.length?a[i+1][1]:t.length;var body=t.slice(a[i][2],end).replace(/\n【(?:答案|导语|解析)[^】]*】[\s\S]*$/,'').trim();if(body&&!m[a[i][0]])m[a[i][0]]=body}
 return m}
function fetchX(p){return XB.reduce(function(pr,b){return pr.catch(function(){return fetchT(b+encodeURI(p.x)).then(function(x){cachePut('gkyx/'+p.x,x);return x})})},Promise.reject(new Error('x')))}
// 把一份 JSON 卷转成站内卷子结构：{y,c,v,qs,n,sc,mc,ordered}
function conv(d,sub,y,v){
 if(!d||!d.questions||!d.questions.length)return null;
 var qs=[],seenP={},seenL={},i,secCnt={},secIdx={};
 for(i=0;i<d.questions.length;i++){
  var q=d.questions[i],sec=q.topic||'其他',k=q.kind,t,stem='',opts=[];
  var key=sec;secCnt[key]=(secCnt[key]||0)+1;
  var pk=Object.keys(q.options||{}).sort();if(pk.length>=2){t='mc';opts=pk.map(function(o){return o+'. '+q.options[o]})}
  else if(k==='grammar_gap')t='fill';
  else t='sol';
  var blank=/七选五|完形填空|语法填空/.test(sec);
  if(blank){stem=/七选五/.test(sec)?'选出能填入短文中这一空的句子':(/完形/.test(sec)?'从选项中选出能填入短文中这一空的最佳词语':'在空白处填入 1 个适当的单词或括号内单词的正确形式')}
  else stem=String(q.stem||'').replace(/^\s*\d{1,2}\s*[.、．]\s*/,'');
  // 短文 / 听力原文只挂在同一材料的第一题上
  var mat='',pid=q.passage||'';
  if(pid&&d.passages&&d.passages[pid]&&!seenP[pid]){seenP[pid]=1;mat='<div class="zmat"><div class="zmat-t">阅读材料</div><div class="zmat-b">'+passageHtml(d.passages[pid]).html+'</div>'+(q.asset_refs&&q.asset_refs.length?'<div class="zmat-f">'+figHtml(sub,q.asset_refs,sub==='语文'?'chinese':'english')+'</div>':'')+'</div>'}
  else if(pid&&q.asset_refs&&q.asset_refs.length&&!seenP[pid+'#']){seenP[pid+'#']=1;mat=figHtml(sub,q.asset_refs,sub==='语文'?'chinese':'english')}
  else if(q.asset_refs&&q.asset_refs.length&&!pid)mat=figHtml(sub,q.asset_refs,sub==='语文'?'chinese':'english');
  if(q.listen_group&&d.listening_transcript&&!seenL[q.listen_group]){seenL[q.listen_group]=1;mat+='<details class="zlisten"><summary>听力原文（本站无音频，可展开阅读后作答）</summary><div class="zmat-b">'+passageHtml(d.listening_transcript[q.listen_group]).html+'</div></details>'}
  // 空格题：用卷面空格序号作题号，保证与短文一致
  var no=q.number;
  if(blank&&pid&&d.passages&&d.passages[pid]){var mk=marksOf(d.passages[pid]);var idx=secCnt[key]-1;if(mk.length>=secCnt[key]&&mk[idx])no=+mk[idx]}
  var ans=String(q.answer==null?'':q.answer).replace(/^【答案】\s*/,'').trim();
  var o={year:y,category:'新课标'+v,index:qs.length+1,score:+q.points||0,question:no+'. '+stem+(opts.length?'\n'+opts.join('\n'):''),answer:ans,analysis:q.explanation||'',t:t,kp:sec,sec:sec,sn:q.source_number||q.number};
  // 2024 年起解析卷按笔试部分单独编号：阅读 1–15、七选五 16–20、完形 21–35、语法 36–45、写作 46–47；2023 年按全卷编号（含听力 1–20）
  if(sub==='英语'&&y>=2024){var rel=sec==='阅读理解'?(secCnt[key]):sec==='七选五'?(15+secCnt[key]):sec==='完形填空'?(20+secCnt[key]):sec==='语法填空'?(35+secCnt[key]):sec==='应用文'?46:sec==='读后续写'?47:null;if(rel)o.sn=rel}
  if(mat)o.mat=mat;
  if(t==='fill'&&/\s+\/\s+/.test(ans))o.alt=ans.split(/\s+\/\s+/);
  qs.push(o);
 }
 var sc=0,mc=0;for(i=0;i<qs.length;i++){sc+=qs[i].score;if(qs[i].t==='mc')mc++}
 var note='';
 if(sub==='英语')note=qs[0]&&/听力/.test(qs[0].sec)?'本卷含听力 20 题（30 分），站内无音频，各题下方提供听力原文；笔试部分可正常作答。':'本卷为笔试部分（不含听力，满分 120 分）。';
 if(/Ⅱ卷/.test(v)&&y>=2025)note+=' 新疆 2025 年起使用此卷。';
 else if(y===2024&&v==='Ⅱ卷')note+=' 新疆 2024 年使用此卷。';
 return {y:y,c:'新课标'+v,v:v,title:d.title||'',regions:d.regions||[],qs:qs,n:qs.length,sc:Math.round(sc*10)/10,mc:mc,ordered:true,note:note,full:true};
}
function fetchT(u,ms){return new Promise(function(res,rej){var c=new AbortController(),t=setTimeout(function(){c.abort();rej(new Error('timeout'))},ms||9000);fetch(u,{signal:c.signal}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(function(x){clearTimeout(t);if(/Package size exceeded/.test(x.slice(0,200)))throw new Error('mirror limit');res(x)},function(e){clearTimeout(t);rej(e)})})}
function cacheGet(key){if(!('caches' in root)||!root.caches||!root.caches.open)return Promise.resolve(null);return root.caches.open(CNAME).then(function(c){return c.match(key)}).then(function(r){return r?r.text():null}).catch(function(){return null})}
function cachePut(key,txt){if(!('caches' in root)||!root.caches||!root.caches.open)return;try{root.caches.open(CNAME).then(function(c){c.put(key,new Response(txt,{headers:{'Content-Type':'text/plain'}}))}).catch(function(){})}catch(e){}}
function raw(f){
 var key='gky/'+f;
 return cacheGet(key).then(function(t){
  if(t)return t;
  return BASE.reduce(function(p,b){return p.catch(function(){return fetchT(b+f).then(function(x){cachePut(key,x);return x})})},Promise.reject(new Error('真题文件镜像均无法访问')));
 });
}
function load(sub){
 return Promise.all(LIST.filter(function(x){return x.s===sub}).map(function(x){
  return raw(x.f).then(function(t){try{return conv(JSON.parse(t),sub,x.y,x.v)}catch(e){return null}}).catch(function(){return null})
   .then(function(p){
    if(!p||sub!=='英语'||!x.x)return p;
    return cacheGet('gkyx/'+x.x).then(function(c){return c?Promise.resolve(c):fetchX(x)}).then(function(txt){
     var m=parseExpl(txt),k=0;for(var i=0;i<p.qs.length;i++){var q=p.qs[i];if(!q.analysis&&q.sec!=='听力'&&m[q.sn]){q.analysis=m[q.sn];k++}}
     return p;
    }).catch(function(){return p});
   })
   .then(function(p){ return applyAI(p,x); });
 }))
  .then(function(a){return a.filter(function(p){return p&&p.n>=5})});
}
// 补充：①上游只有参考答案的题补上 AI 解析（ztya.js）并标记 q.ai；②英语阅读题按 ztyk.js 标注细分考点（细节理解、推理判断……），阅读材料标题上标注篇目主题与难度
function applyAI(p,x){
 if(!p)return p;
 var a=(root&&root.ZTYA?root.ZTYA:(typeof globalThis!=='undefined'?globalThis.ZTYA:null))||{};a=a[x.f]||{};
 // 英语 2026 卷在 ztya.js 中按原卷笔试题号 21–67 存放，站内题号为 1–47，读取时 +20 对应
 var off=(x.s==='英语'&&x.y>=2026)?20:0;
 var K=(root&&root.ZTYK?root.ZTYK:(typeof globalThis!=='undefined'?globalThis.ZTYK:null))||{},k=K[x.f]||{},th=(K.__themes&&K.__themes[x.f])||[],ri=0;
 for(var i=0;i<p.qs.length;i++){var q=p.qs[i];if(!q.analysis&&q.sec!=='听力'&&a[q.sn+off]){q.analysis='〔AI 解析〕'+a[q.sn+off];q.ai=1}
  if(k[q.sn]&&q.sec==='阅读理解')q.kp='阅读理解 · '+k[q.sn];
  if(th[ri]&&q.sec==='阅读理解'&&q.mat&&/zmat-t/.test(q.mat)){q.mat=q.mat.replace('>阅读材料<','>阅读材料 · '+String.fromCharCode(65+ri)+' 篇'+(th[ri].t?' · 主题：'+th[ri].t:'')+(th[ri].d?' · 难度：'+th[ri].d:'')+'<');ri++}}
 return p;
}
function nextImg(img){var i=(+img.getAttribute('data-i')||0)+1;if(i<BASE.length){img.setAttribute('data-i',i);img.src=BASE[i]+img.getAttribute('data-f')}else{var t=document.createElement('span');t.className='zfigmiss';t.textContent='（题图暂缺）';img.parentNode&&img.parentNode.replaceChild(t,img)}}
if(root.document&&root.document.addEventListener&&!root.__ztyErr){root.__ztyErr=1;root.document.addEventListener('error',function(e){var t=e.target;if(t&&t.classList&&t.classList.contains('zyfig')){e.preventDefault();nextImg(t)}},true)}
root.ZTY={LIST:LIST,conv:conv,load:load,parseExpl:parseExpl};
if(typeof module!=='undefined'&&module.exports)module.exports={conv:conv,marksOf:marksOf,parseExpl:parseExpl,LIST:LIST,applyAI:applyAI};
})(typeof window!=='undefined'?window:this);
