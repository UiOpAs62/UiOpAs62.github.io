(function(){
var B='https://cdn.jsdelivr.net/gh/guorentao/SmartGaokaoPastPapers@HEAD/data/gaokao_bench/';
var R='https://raw.githubusercontent.com/guorentao/SmartGaokaoPastPapers/HEAD/data/gaokao_bench/';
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
var C={},P=[],CUR=null,AN={},SUB='数学',PAGE=1,PER=20;
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function $(i){return document.getElementById(i)}
function get(u){return fetch(u,{cache:'force-cache'}).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(JSON.parse)}
function ld(f){
 if(C[f])return Promise.resolve(C[f]);
 return get(B+f).catch(function(){return get(R+f)}).then(function(j){var a=(j.example||[]),i;for(i=0;i<a.length;i++)a[i]._f=f;C[f]=a;return a});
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
function vr(f){if(/Math_I_/.test(f))return '理科数学';if(/Math_II_/.test(f))return '文科数学';return ''}
function parseQ(q){
 var L=String(q||'').split('\n'),stem=[],opts=[],cur=null;
 for(var i=0;i<L.length;i++){
  var m=L[i].match(/^\s*([A-D])[.、．)]\s*(.*)$/);
  if(m){cur={k:m[1],t:m[2]};opts.push(cur)}
  else if(cur)cur.t+=' '+L[i];
  else stem.push(L[i]);
 }
 return {stem:stem.join('\n').trim(),opts:opts};
}
function isMC(q,p){return p.opts.length>=2&&q.answer&&q.answer.length===1&&/^[A-D]$/.test(q.answer[0])}
function qno(q){var m=String(q||'').match(/^\s*(\d{1,2})\s*[.、．]/);return m?+m[1]:999}
function nz(q){return String(q||'').replace(/\s+/g,'').slice(0,60)}
function build(items){
 var g={},i;
 for(i=0;i<items.length;i++){
  var it=items[i];if(!it||!it.question)continue;
  var y=+it.year;if(!(y>=2013))continue;
  var k=y+'|'+cat(it.category)+'|'+vr(it._f||'');
  if(!g[k])g[k]={y:y,c:cat(it.category),v:vr(it._f||''),qs:[],s:{}};
  var nk=nz(it.question);if(g[k].s[nk])continue;g[k].s[nk]=1;
  g[k].qs.push(it);
 }
 var arr=[],k2;
 for(k2 in g){
  var p=g[k2];p.qs.sort(function(a,b){return (qno(a.question)-qno(b.question))||((a.index||0)-(b.index||0))});
  var sc=0,mc=0,j,q;
  for(j=0;j<p.qs.length;j++){q=p.qs[j];sc+=(+q.score||0);if(isMC(q,parseQ(q.question)))mc++}
  p.n=p.qs.length;p.sc=Math.round(sc*10)/10;p.mc=mc;arr.push(p);
 }
 arr.sort(function(a,b){return b.y-a.y||a.v.localeCompare(b.v)});
 return arr;
}
function math(n){if(window.renderMathInElement)try{renderMathInElement(n,{delimiters:[{left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false}],throwOnError:false})}catch(e){}}
function pager(total){
 var tp=Math.max(1,Math.ceil(total/PER));if(tp<=1)return '';
 var h='<div class="ztpg">';
 h+='<button class="ztpbtn" data-p="'+(PAGE-1)+'"'+(PAGE<=1?' disabled':'')+'>‹ 上一页</button>';
 var s=Math.max(1,PAGE-2),e2=Math.min(tp,s+4);s=Math.max(1,e2-4);
 if(s>1)h+='<button class="ztpbtn" data-p="1">1</button>'+(s>2?'<span class="ztpdot">…</span>':'');
 for(var i=s;i<=e2;i++)h+='<button class="ztpbtn'+(i===PAGE?' on':'')+'" data-p="'+i+'">'+i+'</button>';
 if(e2<tp)h+=(e2<tp-1?'<span class="ztpdot">…</span>':'')+'<button class="ztpbtn" data-p="'+tp+'">'+tp+'</button>';
 h+='<button class="ztpbtn" data-p="'+(PAGE+1)+'"'+(PAGE>=tp?' disabled':'')+'>下一页 ›</button>';
 h+='</div><div class="ztpinfo">共 '+total+' 套 · 第 '+PAGE+'/'+tp+' 页 · 每页 '+PER+' 套</div>';
 return h;
}
function renderList(){
 $('ztBody').style.display='none';$('ztList').style.display='block';
 var ys={},k;for(k=0;k<P.length;k++)ys[P[k].y]=1;
 var yl=Object.keys(ys).map(Number).sort(function(a,b){return a-b});
 var tp=Math.max(1,Math.ceil(P.length/PER));if(PAGE>tp)PAGE=tp;if(PAGE<1)PAGE=1;
 var st=(PAGE-1)*PER,en=Math.min(P.length,st+PER);
 var h='<div class="zti">'+SUB+' · 共 '+P.length+' 套 · 覆盖 '+yl[0]+'–'+yl[yl.length-1]+' 年 · 点一套直接开考<br><span style="font-weight:400;opacity:.75">题库来自公开开源高考真题集（2010–2022），按「年份+卷别」成套、按原卷题号排序；部分年份/科目公开数据不全，套内已标注实际题量与满分。</span></div>';
 h+='<div class="ztlistwrap">';
 for(var i=st;i<en;i++){var p=P[i];
  h+='<div class="ztrow" data-i="'+i+'"><div><div class="t">'+p.y+' 年 · '+(p.c||'高考真题')+(p.v?' · '+p.v:'')+'</div><div class="m">收录 '+p.n+' 题 · 满分 '+p.sc+' 分 · 选择题 '+p.mc+' 道自动判分</div></div><span class="go">开考 ›</span></div>';
 }
 h+='</div>'+pager(P.length);
 $('ztList').innerHTML=h;
}
window.ztLoad=function(sub){
 SUB=sub;PAGE=1;
 $('ztBody').style.display='none';$('ztList').style.display='block';
 $('ztList').innerHTML='<div class="zti">正在加载「'+sub+'」真题（首次约需几秒）…</div>';
 return Promise.all(M[sub].map(ld)).then(function(rs){
  var all=[],i;for(i=0;i<rs.length;i++)all=all.concat(rs[i]);
  P=build(all);renderList();
 });
};
window.ztPage=function(p){PAGE=+p||1;renderList();window.scrollTo(0,0)};
window.ztOpen=function(i){
 CUR=P[i];AN={};window.scrollTo(0,0);
 var h='<div class="zthd"><button class="ztback">‹ 返回列表</button><div class="ztttl">'+CUR.y+' 年 · '+(CUR.c||'高考真题')+(CUR.v?' · '+CUR.v:'')+' · '+CUR.n+' 题 · '+CUR.sc+' 分</div></div>';
 h+='<div class="ztip">直接在下面作答：选择题点选项，其他题写思路。做完点底部「交卷」，立刻出答案与解析。</div>';
 for(var k=0;k<CUR.qs.length;k++){
  var q=CUR.qs[k],p=parseQ(q.question),mc=isMC(q,p);
  h+='<div class="zq" data-k="'+k+'"><div class="zqh">第 '+(k+1)+' 题'+(qno(q.question)<999?'（原卷 '+qno(q.question)+' 题）':'')+' <b>'+(q.score||0)+' 分</b>'+(mc?' · 单选':'')+'</div><div class="zqs">'+E(p.stem)+'</div>';
  if(mc){h+='<div class="zops">'+p.opts.map(function(o){return '<button class="zop" data-k="'+k+'" data-o="'+o.k+'"><b>'+o.k+'.</b> '+E(o.t)+'</button>'}).join('')+'</div>'}
  else{h+='<textarea class="zin" data-k="'+k+'" rows="3" placeholder="在这里写你的答案或思路（对照解析自查）"></textarea>'}
  h+='<div class="zr" data-r="'+k+'"></div></div>';
 }
 h+='<div class="zfoot"><button class="zsubmit">交卷 · 看答案与解析</button></div>';
 $('ztBody').innerHTML=h;$('ztBody').style.display='block';$('ztList').style.display='none';
 math($('ztBody'));
};
window.ztBack=function(){renderList();$('ztBody').innerHTML='';window.scrollTo(0,0)};
window.ztSubmit=function(){
 var right=0,got=0,tot=0,un=0,i;
 for(i=0;i<CUR.qs.length;i++){
  var q=CUR.qs[i],p=parseQ(q.question),mc=isMC(q,p),r=document.querySelector('.zr[data-r="'+i+'"]');
  if(!r)continue;
  var a=String((q.answer||[]).join(' / ')).trim(),head='<div class="zans">参考答案：<b>'+E(a||'见解析')+'</b></div>';
  if(mc){tot+=(+q.score||0);var pk=AN[i];
   if(!pk){un++;head='<div class="zans">未作答 · 正确答案 <b>'+E(a)+'</b></div>'}
   else if(pk===q.answer[0]){right++;got+=(+q.score||0);head='<div class="zans ok">✓ 答对 · 答案 <b>'+E(a)+'</b> · 得 '+(q.score||0)+' 分</div>'}
   else head='<div class="zans no">✗ 答错 · 你选 '+pk+'，正确 '+E(a)+'</div>';
  }
  r.innerHTML=head+(q.analysis?'<div class="zana">'+E(q.analysis)+'</div>':'');
 }
 var s='<div class="zscore">选择题得分 <b>'+got+'</b> / '+tot+' 分 · 答对 '+right+' 题'+(un?' · 未答 '+un+' 题':'')+'<br><span style="font-weight:400;font-size:13px;color:#6c7787">其余为主观题，请对照答案解析自查</span></div>';
 $('ztBody').insertAdjacentHTML('afterbegin',s);
 math($('ztBody'));window.scrollTo(0,0);
};
document.addEventListener('click',function(e){
 var t=e.target;if(!t.closest)return;
 var pg=t.closest('.ztpbtn');
 if(pg){if(pg.hasAttribute('disabled'))return;var v=+pg.getAttribute('data-p');if(v>=1)window.ztPage(v);return}
 var row=t.closest('.ztrow');if(row){window.ztOpen(+row.getAttribute('data-i'));return}
 if(t.closest('.ztback')){window.ztBack();return}
 if(t.closest('.zsubmit')){window.ztSubmit();return}
 var op=t.closest('.zop');
 if(op){var k=op.getAttribute('data-k');AN[k]=op.getAttribute('data-o');var sib=op.parentNode.querySelectorAll('.zop');for(var j=0;j<sib.length;j++)sib[j].className='zop';op.className='zop on';return}
 var ch=t.closest('.ztchip');
 if(ch){var cs=document.querySelectorAll('.ztchip');for(var m=0;m<cs.length;m++)cs[m].className='ztchip';ch.className='ztchip on';window.ztLoad(ch.getAttribute('data-s'));}
},true);
window.zk=function(){
 var s=['语文','数学','英语','物理','化学','生物','历史','地理','政治'];
 $('ztChips').innerHTML=s.map(function(x,i){return '<button class="ztchip'+(x===SUB?' on':'')+'" data-s="'+x+'">'+x+'</button>'}).join('');
 window.ztLoad(SUB).catch(function(err){$('ztList').innerHTML='<div class="zti">数据加载失败：'+E(err&&err.message||err)+'（检查网络后刷新）</div>'});
};
})();
