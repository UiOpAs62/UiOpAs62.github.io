(function(){
var BASE='https://cdn.jsdelivr.net/gh/guorentao/SmartGaokaoPastPapers@HEAD/data/gaokao_bench/';
var ALT='https://raw.githubusercontent.com/guorentao/SmartGaokaoPastPapers/HEAD/data/gaokao_bench/';
var M={
 '语文':['2010-2022_Chinese_Modern_Lit.json','2010-2022_Chinese_Language_Classical_Chinese_Reading.json','2010-2022_Chinese_Language_Ancient_Poetry_Reading.json','2010-2022_Chinese_Language_Literary_Text_Reading.json','2010-2022_Chinese_Language_Practical_Text_Reading.json','2010-2022_Chinese_Lang_and_Usage_MCQs.json','2010-2022_Chinese_Language_Famous_Passages_and_Sentences_Dictation.json','2010-2022_Chinese_Language_Language_and_Writing_Skills_Open-ended_Questions.json'],
 '数学':['2010-2022_Math_I_MCQs.json','2010-2022_Math_I_Fill-in-the-Blank.json','2010-2022_Math_I_Open-ended_Questions.json','2010-2022_Math_II_MCQs.json','2010-2022_Math_II_Open-ended_Questions.json'],
 '英语':['2010-2013_English_MCQs.json','2010-2022_English_Reading_Comp.json','2010-2022_English_Fill_in_Blanks.json','2012-2022_English_Cloze_Test.json','2014-2022_English_Language_Cloze_Passage.json','2012-2022_English_Language_Error_Correction.json'],
 '物理':['2010-2022_Physics_MCQs.json'],
 '化学':['2010-2022_Chemistry_MCQs.json','2010-2022_Chemistry_Open-ended_Questions.json'],
 '生物':['2010-2022_Biology_MCQs.json','2010-2022_Biology_Open-ended_Questions.json'],
 '历史':['2010-2022_History_MCQs.json','2010-2022_History_Open-ended_Questions.json'],
 '地理':['2010-2022_Geography_MCQs.json','2010-2022_Geography_Open-ended_Questions.json'],
 '政治':['2010-2022_Political_Science_MCQs.json','2010-2022_Political_Science_Open-ended_Questions.json']
};
var CACHE={},PAPERS=[],CUR=null,ANS={};
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function el(id){return document.getElementById(id)}
function get(url){return fetch(url,{cache:'force-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(JSON.parse)}
function loadFile(f){
 if(CACHE[f])return Promise.resolve(CACHE[f]);
 return get(BASE+f).catch(function(){return get(ALT+f)}).then(function(j){
  var a=(j.example||[]),i;for(i=0;i<a.length;i++)a[i]._f=f;
  CACHE[f]=a;return a;
 });
}
function cat(c){
 var s=String(c||'').toLowerCase().replace(/\s/g,'');
 if(/甲/.test(s))return '全国甲卷';
 if(/乙/.test(s))return '全国乙卷';
 if(/ⅲ|iii/.test(s))return '全国III卷';
 if(/ⅱ|ii/.test(s))return '全国II卷';
 if(/ⅰ|i/.test(s))return '全国I卷';
 if(/新课标/.test(s))return '全国I卷';
 return '';
}
function varOf(f){
 if(/Math_I_/.test(f))return '理科数学';
 if(/Math_II_/.test(f))return '文科数学';
 return '';
}
function parseQ(q){
 var lines=String(q||'').split('\n'),stem=[],opts=[],cur=null;
 for(var i=0;i<lines.length;i++){
  var m=lines[i].match(/^\s*([A-D])[.、．)]\s*(.*)$/);
  if(m){cur={k:m[1],t:m[2]};opts.push(cur)}
  else if(cur)cur.t+=' '+lines[i];
  else stem.push(lines[i]);
 }
 return {stem:stem.join('\n').trim(),opts:opts};
}
function isMC(q,p){return p.opts.length>=2&&q.answer&&q.answer.length===1&&/^[A-D]$/.test(q.answer[0])}
function build(items){
 var g={},i;
 for(i=0;i<items.length;i++){
  var it=items[i];if(!it||!it.question)continue;
  var y=+it.year;if(!(y>=2013))continue;
  var c=cat(it.category),v=varOf(it._f||''),k=y+'|'+c+'|'+v;
  if(!g[k])g[k]={y:y,c:c,v:v,qs:[]};
  g[k].qs.push(it);
 }
 var arr=[];for(var k in g){
  var p=g[k];p.qs.sort(function(a,b){return (a.index||0)-(b.index||0)});
  p.n=p.qs.length;var sc=0,mc=0,j,q,pp;
  for(j=0;j<p.qs.length;j++){q=p.qs[j];pp=parseQ(q.question);sc+=(+q.score||0);if(isMC(q,pp))mc++}
  p.sc=Math.round(sc*10)/10;p.mc=mc;p.id=k;arr.push(p);
 }
 arr.sort(function(a,b){return b.y-a.y||a.v.localeCompare(b.v)});
 return arr;
}
window.ztLoad=function(sub){
 el('ztBody').style.display='none';el('ztList').style.display='block';
 el('ztList').innerHTML='<div class="zti">正在加载「'+sub+'」真题（首次约需几秒）…</div>';
 return Promise.all(M[sub].map(loadFile)).then(function(rs){
  var all=[],i;for(i=0;i<rs.length;i++)all=all.concat(rs[i]);
  PAPERS=build(all);
  var ys={},k;for(k=0;k<PAPERS.length;k++)ys[PAPERS[k].y]=1;
  var yl=Object.keys(ys).map(Number).sort(function(a,b){return a-b});
  var h='<div class="zti">'+sub+' · 共 '+PAPERS.length+' 套 · 覆盖 '+yl[0]+'–'+yl[yl.length-1]+' 年（含近十年）· 点一套直接开考</div>';
  h+=PAPERS.map(function(p,idx){
   return '<div class="ztrow" data-i="'+idx+'"><div><div class="t">'+p.y+' 年 · '+(p.c||'高考真题')+(p.v?' · '+p.v:'')+'</div><div class="m">收录 '+p.n+' 题 · 满分 '+p.sc+' 分 · 选择题 '+p.mc+' 道自动判分</div></div><span class="go">开考 ›</span></div>';
  }).join('');
  el('ztList').innerHTML=h;
 });
};
window.ztOpen=function(i){
 CUR=PAPERS[i];ANS={};window.scrollTo(0,0);
 var h='<div class="zthd"><button class="ztback">‹ 返回列表</button><div class="ztttl">'+CUR.y+' 年 · '+(CUR.c||'高考真题')+(CUR.v?' · '+CUR.v:'')+' · '+CUR.n+' 题 · '+CUR.sc+' 分</div></div>';
 h+='<div class="ztip">直接在下面作答：选择题点选项，其他题写思路。做完点底部「交卷」，立刻出答案与解析。</div>';
 for(var k=0;k<CUR.qs.length;k++){
  var q=CUR.qs[k],p=parseQ(q.question),mc=isMC(q,p);
  h+='<div class="zq" data-k="'+k+'"><div class="zqh">第 '+(k+1)+' 题 <b>'+(q.score||0)+' 分</b>'+(mc?' · 单选':'')+'</div><div class="zqs">'+E(p.stem)+'</div>';
  if(mc){h+='<div class="zops">'+p.opts.map(function(o){return '<button class="zop" data-k="'+k+'" data-o="'+o.k+'"><b>'+o.k+'.</b> '+E(o.t)+'</button>'}).join('')+'</div>'}
  else{h+='<textarea class="zin" data-k="'+k+'" rows="3" placeholder="在这里写你的答案或思路（对照解析自查）"></textarea>'}
  h+='<div class="zr" data-r="'+k+'"></div></div>';
 }
 h+='<div class="zfoot"><button class="zsubmit">交卷 · 看答案与解析</button></div>';
 el('ztBody').innerHTML=h;el('ztBody').style.display='block';el('ztList').style.display='none';
 if(window.renderMathInElement)renderMathInElement(el('ztBody'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
};
window.ztBack=function(){el('ztBody').style.display='none';el('ztBody').innerHTML='';el('ztList').style.display='block'};
window.ztSubmit=function(){
 var right=0,got=0,tot=0,un=0,i;
 for(i=0;i<CUR.qs.length;i++){
  var q=CUR.qs[i],p=parseQ(q.question),mc=isMC(q,p),r=document.querySelector('.zr[data-r="'+i+'"]');
  if(!r)continue;
  var ans=String((q.answer||[]).join(' / ')).trim(),head='<div class="zans">参考答案：<b>'+E(ans||'见解析')+'</b></div>';
  if(mc){
   tot+=(+q.score||0);var pick=ANS[i];
   if(!pick){un++;head='<div class="zans">未作答 · 正确答案 <b>'+E(ans)+'</b></div>'}
   else if(pick===q.answer[0]){right++;got+=(+q.score||0);head='<div class="zans ok">✓ 答对 · 答案 <b>'+E(ans)+'</b> · 得 '+(q.score||0)+' 分</div>'}
   else head='<div class="zans no">✗ 答错 · 你选 '+pick+'，正确 '+E(ans)+'</div>';
  }
  r.innerHTML=head+(q.analysis?'<div class="zana">'+E(q.analysis)+'</div>':'');
 }
 var sc='<div class="zscore">选择题得分 <b>'+got+'</b> / '+tot+' 分 · 答对 '+right+' 题'+(un?(' · 未答 '+un+' 题'):'')+'<br><span style="font-weight:400;font-size:13px;color:#6c7787">其余为主观题，请对照答案解析自查</span></div>';
 el('ztBody').insertAdjacentHTML('afterbegin',sc);
 if(window.renderMathInElement)renderMathInElement(el('ztBody'),{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false});
 window.scrollTo(0,0);
};
document.addEventListener('click',function(e){
 var t=e.target;if(!t.closest)return;
 var row=t.closest('.ztrow');if(row){ztOpen(+row.getAttribute('data-i'));return}
 if(t.closest('.ztback')){ztBack();return}
 if(t.closest('.zsubmit')){ztSubmit();return}
 var op=t.closest('.zop');
 if(op){
  var k=op.getAttribute('data-k');ANS[k]=op.getAttribute('data-o');
  var sib=op.parentNode.querySelectorAll('.zop');for(var j=0;j<sib.length;j++)sib[j].className='zop';
  op.className='zop on';return;
 }
 var chip=t.closest('.ztchip');
 if(chip){var cs=document.querySelectorAll('.ztchip');for(var m=0;m<cs.length;m++)cs[m].className='ztchip';
  chip.className='ztchip on';ztLoad(chip.getAttribute('data-s'));}
},true);
window.zk=function(){
 var s=['语文','数学','英语','物理','化学','生物','历史','地理','政治'];
 el('ztChips').innerHTML=s.map(function(x,i){return '<button class="ztchip'+(i===0?' on':'')+'" data-s="'+x+'">'+x+'</button>'}).join('');
 ztLoad('语文').catch(function(e){el('ztList').innerHTML='<div class="zti">数据加载失败：'+E(e&&e.message||e)+'（检查网络后刷新）</div>'});
};
})();