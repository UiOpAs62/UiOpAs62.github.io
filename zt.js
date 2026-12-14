(function(){
// 题库：公开开源高考真题集（SmartGaokaoPastPapers，MIT 许可，2010–2022）；2023–2026 年数学新课标Ⅰ/Ⅱ卷由 ztx.js 从开源项目 Gaokao-Math-Problems-Compilation（CC BY-SA 4.0）载入并并入；2023–2026 年语文/英语新课标Ⅰ/Ⅱ卷由 zty.js 从开源项目 henan-gaokao-database（MIT 许可）载入并并入，英语逐题解析取自 ZhangYixuan-in-BUPT/gaokao-english-exam-database。多镜像依次尝试 + 浏览器缓存，解决国内访问慢/失败
var DIR='data/gaokao_bench/';
var MIRRORS=[
 'https://jsd.onmicrosoft.cn/gh/guorentao/SmartGaokaoPastPapers@HEAD/'+DIR,
 'https://fastly.jsdelivr.net/gh/guorentao/SmartGaokaoPastPapers@HEAD/'+DIR,
 'https://cdn.jsdelivr.net/gh/guorentao/SmartGaokaoPastPapers@HEAD/'+DIR,
 'https://gcore.jsdelivr.net/gh/guorentao/SmartGaokaoPastPapers@HEAD/'+DIR,
 'https://raw.githubusercontent.com/guorentao/SmartGaokaoPastPapers/HEAD/'+DIR
];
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
var CNAME='gk-zt-v1';
function fetchT(u,ms){return new Promise(function(res,rej){var c=new AbortController(),t=setTimeout(function(){c.abort();rej(new Error('timeout'))},ms||9000);fetch(u,{signal:c.signal}).then(function(r){clearTimeout(t);if(!r.ok)throw new Error('HTTP '+r.status);return r.text()}).then(function(x){res(x)},function(e){clearTimeout(t);rej(e)})})}
function cacheGet(key){if(!('caches' in window))return Promise.resolve(null);return caches.open(CNAME).then(function(c){return c.match(key)}).then(function(r){return r?r.text():null}).catch(function(){return null})}
function cachePut(key,txt){if(!('caches' in window))return;try{caches.open(CNAME).then(function(c){c.put(key,new Response(txt,{headers:{'Content-Type':'application/json'}}))}).catch(function(){})}catch(e){}}
function get(f){
 var key='gk/'+f;
 return cacheGet(key).then(function(txt){
  var chain=txt?Promise.resolve(txt):Promise.reject(new Error('no cache'));
  return chain.catch(function(){
   return MIRRORS.reduce(function(p,m){return p.catch(function(){return fetchT(m+f).then(function(x){cachePut(key,x);return x})})},Promise.reject(new Error('所有镜像均无法访问')));
  });
 }).then(JSON.parse);
}
function ld(f){
 if(C[f])return Promise.resolve(C[f]);
 return get(f).then(function(j){var a=(j.example||[]),i;for(i=0;i<a.length;i++)a[i]._f=f;C[f]=a;return a});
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
  var m=L[i].match(/^\s*([A-G])[.、．)]\s*(.*)$/);
  if(m){cur={k:m[1],t:m[2]};opts.push(cur)}
  else if(cur)cur.t+=' '+L[i];
  else stem.push(L[i]);
 }
 return {stem:stem.join('\n').trim(),opts:opts};
}
function ANS(q){return Array.isArray(q.answer)?q.answer:(q.answer==null||q.answer===''?[]:String(q.answer).split(/[;；\n]/))}
function isMC(q,p){var a=ANS(q);return p.opts.length>=2&&a.length===1&&/^[A-D]$/.test(a[0])}
// 多项选择题：参考答案为 2–4 个字母（如 BC、ACD）
function isMulti(q,p){var a=ANS(q);return p.opts.length>=2&&a.length===1&&/^[A-D]{2,4}$/.test(a[0])}
// ---- 考点归类（按题型与题干关键词自动判定；英语按数据集文件名判定） ----
var KP_RULES={
'数学':[['导数',/导数|f'|\\prime|切线方程|极值|单调递增且|\\lim/],['概率统计',/概率|随机变量|分布列|期望|方差|频率|抽样|回归|相关系数|二项分布|正态分布|超几何|百分位|平均数|中位数|众数|茎叶图/],['计数原理',/排列|组合数|二项式|计数|种方法|种不同的|分配到/],['解析几何',/椭圆|双曲线|抛物线|离心率|焦点|准线|渐近线/],['立体几何',/棱锥|棱柱|球的体积|表面积|二面角|异面直线|三视图|空间直角坐标系|法向量|正方体|正三棱/],['数列',/数列|等差|等比|通项公式|前\s*n\s*项|\\\{a_|a_\{n\}|S_\{n\}/],['三角函数与解三角形',/\\sin|\\cos|\\tan|三角函数|正弦定理|余弦定理|诱导公式|\\vec\{a\}\s*\\cdot/],['平面向量',/向量|\\overrightarrow/],['不等式',/不等式|线性规划|\\leqslant|\\geqslant/],['复数',/复数|虚数|共轭|\\mathrm\{i\}|z=.*\\d+i/],['集合与逻辑',/集合|\\cap|\\cup|\\subseteq|充要条件|命题|量词|全称|存在/],['函数',/函数|f\(x\)|定义域|值域|单调|奇偶|零点|指数|对数|\\log|\\ln|图象|图像/]],
'物理':[['功和能、动量',/动能|机械能|动量|冲量|碰撞|做功|功\b|功率/],['静电场',/电场|电势|电容|库仑|电荷量|电场线/],['磁场与电磁感应',/磁场|安培力|洛伦兹力|楞次|感应电流|感应电动势|磁通量/],['恒定电流',/电路|电阻|电流|电压|电动势|电表|欧姆定律|电源/],['近代物理',/原子|原子核|光电效应|能级|半衰期|核反应|氢原子/],['振动和波、光',/简谐|振动|波的|折射|干涉|衍射|光的|波长/],['热学',/热学|气体|内能|热力学|分子|活塞/],['力与运动',/牛顿|摩擦力|匀变速|加速度|受力|重力|速度|位移|抛体|圆周运动|斜面/]],
'化学':[['电化学',/原电池|电解|电极|电化学|电解池/],['化学实验',/实验|装置|滴定|沉淀|过滤|萃取|灼烧|检验/],['有机化学',/有机|烷|烯烃|醇|羧酸|酯|苯环|官能团|同分异构/],['反应速率与平衡',/速率|平衡|转化率|焓|ΔH|热化学|分解率/],['氧化还原',/氧化还原|电子转移|化合价|被氧化|被还原/],['电解质溶液',/离子共存|水解|电离|pH|离子浓度|溶度积/],['物质结构与周期律',/周期表|周期律|化学键|电负性|原子半径|元素/],['物质的量与溶液',/物质的量|mol|浓度|溶液|离子方程式|溶解度/],['化学计量与NA',/NA|阿伏加德罗/]],
'生物':[['遗传与进化',/遗传|基因|DNA|RNA|染色体|杂交|表现型|等位基因|F1|F₂|F2/],['神经-体液-免疫调节',/神经|激素|调节|免疫|体温|血糖|抗利尿|突触/],['生态系统',/种群|群落|生态|能量流动|物质循环|食物链|丰富度/],['细胞代谢',/酶|ATP|呼吸作用|光合作用|呼吸链/],['细胞结构与生命历程',/细胞器|细胞膜|有丝分裂|减数分裂|细胞核|线粒体|叶绿体/],['教材实验',/实验|显微镜|调查|样方法|标记重捕/]],
'历史':[['中国古代史',/古代|秦|汉|唐|宋|明|清|科举|农业|手工业|春秋|战国/],['中国近代史',/鸦片|洋务|辛亥|五四|抗战|解放战争|近代|新文化|维新/],['中国现代史',/新中国|社会主义|改革开放|一五计划|三大改造/],['世界史',/世界|罗马|希腊|文艺复兴|工业革命|资产阶级|冷战|苏联|美国|英国|法国|启蒙/]],
'地理':[['地球运动',/地球运动|自转|公转|太阳高度|昼夜|时区/],['大气与气候',/大气|气候|气压|风带|降水|气温|环流/],['水文',/洋流|海水|河流|水循环|水文|径流/],['地貌与地质',/地形|地质|地貌|岩石|板块|火山|地震|喀斯特/],['人文地理',/人口|城市|城市化|产业|工业|农业|交通|区位|旅游/],['区域发展与生态',/区域|可持续发展|生态|荒漠化|水土流失|国土整治/]],
'政治':[['经济生活',/价格|供求|通货膨胀|GDP|市场|企业|消费|财政|税收/],['政治生活',/政府|公民|人大|中国共产党|政协|民主|权利|主权|国际社会/],['文化生活',/文化|精神|价值观|社会主义核心价值观/],['生活与哲学',/哲学|矛盾|物质|意识|实践|认识|规律|辩证|运动/]],
'语文':[['文言文阅读',/文言文|加点|翻译|断句|节选自/],['古代诗歌鉴赏',/诗|词|鉴赏|颔联|颈联|尾联|抒发/],['写作',/作文|写作|不少于\s*800|不得少于/],['语言文字运用',/成语|病句|补写|衔接|得体|词语|标点/],['论述类/实用类文本',/论述类|论证|作者观点|下列说法|材料一|访谈|图表/],['文学类文本',/小说|散文|赏析|人物形象|下列对文本/]]
};
function kp(q){
 if(q.kp)return q.kp;
 var f=String(q._f||''),t=String(q.question||'').slice(0,600);
 if(SUB==='英语'){if(/Reading_Comp/.test(f))return '阅读理解';if(/Fill_in_Blanks/.test(f))return '七选五';if(/Cloze_Test/.test(f))return '完形填空';if(/Language_Cloze/.test(f))return '语法填空';if(/Error_Correction/.test(f))return '短文改错';if(/Language_and_Writing/.test(f))return '书面表达';return '单项选择'}
 var R=KP_RULES[SUB];if(!R)return '综合';
 for(var i=0;i<R.length;i++)if(R[i][1].test(t))return R[i][0];
 return '综合';
}
function kpLink(){var map={'数学':'math','物理':'physics','化学':'chemistry','生物':'biology','历史':'history','地理':'geography','政治':'politics','语文':'chinese','英语':'english'};return map[SUB]?'./index.html#paper='+map[SUB]:'./index.html'}
var SG={};
function hist(){try{return JSON.parse(localStorage.getItem('zt_hist')||'[]')}catch(e){return []}}
function histAdd(r){var h=hist();h.push(r);if(h.length>300)h=h.slice(-300);try{localStorage.setItem('zt_hist',JSON.stringify(h))}catch(e){}}
function qno(q){var m=String(q||'').match(/^\s*(\d{1,2})\s*[.、．]/);return m?+m[1]:999}
function nz(q){return String(q||'').replace(/\s+/g,'').slice(0,60)}
function build(items){
 var g={},i;
 for(i=0;i<items.length;i++){
  var it=items[i];if(!it||!it.question)continue;
  var y=+it.year;if(!(y>=2010))continue;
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
 var h=myMastery()+'<div class="zti">'+SUB+' · 共 '+P.length+' 套 · 覆盖 '+yl[0]+'–'+yl[yl.length-1]+' 年 · 点一套直接开考<br><span style="font-weight:400;opacity:.75">题库来自公开开源高考真题集（MIT 许可，2010–2022 年部分卷别）；'+(SUB==='数学'?'2023–2026 年新课标Ⅰ/Ⅱ卷（含完整解析）整理自开源项目 Gaokao-Math-Problems-Compilation（CC BY-SA 4.0，题目上游 deekur/gaokaomath，CC BY 4.0）；':(SUB==='语文'||SUB==='英语')?'2023–2026 年新课标Ⅰ/Ⅱ卷（整卷、含参考答案'+(SUB==='英语'?'，2023–2025 年含逐题解析':'')+'）整理自开源项目 henan-gaokao-database（MIT 许可，试题版权归命题方）'+(SUB==='英语'?'，英语逐题解析取自开源项目 gaokao-english-exam-database；':'')+'':'')+'按「年份+卷别」成套、按原卷题号排序；部分年份/科目公开数据不全，套内已标注实际题量与满分。</span></div>';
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
 var base=Promise.all(M[sub].map(ld)).then(function(rs){
  var all=[],i;for(i=0;i<rs.length;i++)all=all.concat(rs[i]);
  P=build(all);
  var ext=(sub==='数学'&&window.ZTX)?ZTX.load():((sub==='语文'||sub==='英语')&&window.ZTY)?ZTY.load(sub):null;
  if(!ext)return P;
  return ext.catch(function(){return []}).then(function(xp){
   if(xp&&xp.length){P=P.concat(xp);P.sort(function(a,b){return b.y-a.y||(a.v||'').localeCompare(b.v||'')})}
   return P;
  });
 });
 return base.then(function(){renderList()});
};
window.ztPage=function(p){PAGE=+p||1;renderList();window.scrollTo(0,0)};
// ===== 原卷视图（像看纸质卷一样整卷呈现，逐题作答、逐题看解析） =====
function qType(q,p){ if(q.t==='fill'||q.t==='mc'||q.t==='mcm'||q.t==='sol')return q.t; if(isMC(q,p))return 'mc'; if(isMulti(q,p))return 'mcm'; var f=String(q._f||''); if(/Fill-in-the-Blank|Fill_in_Blanks|Dictation/.test(f))return 'fill'; var a=String(ANS(q).join('')).replace(/\s+/g,''); if(a.length<=12&&(+q.score||0)<=5)return 'fill'; return 'sol' }
var SEC={'mc':'单项选择题','mcm':'多项选择题','fill':'填空题','sol':'解答题'};
function nrm(s){return String(s==null?'':s).toLowerCase().replace(/[\s，,。．.；;：:]/g,'').replace(/[（）()]/g,'').replace(/＋/g,'+').replace(/−/g,'-')}
function ansBlock(q){var a=String(ANS(q).join('；')).trim();return '<div class="zans">参考答案：<b>'+E(a||'见解析')+'</b></div>'+(q.analysis?'<div class="zana">'+E(q.analysis)+'</div>':'')}
function qHtml(k){
 var q=CUR.qs[k],p=parseQ(q.question),t=qType(q,p),n=qno(q.question);
 var cols=p.opts.length&&p.opts.every(function(o){return o.t.length<=16})?'cols4':(p.opts.length&&p.opts.every(function(o){return o.t.length<=40})?'cols2':'');
 var h='<div class="zpq" data-k="'+k+'"><div class="zpn">'+(n<999?n:(k+1))+'</div><div class="zpc">'+(q.mat?'<div class="zmatw">'+q.mat+'</div>':'')+'<div class="zqs">'+E(p.stem)+'</div>';
 if(t==='mc'||t==='mcm'){h+='<div class="zops '+cols+(t==='mcm'?' multi':'')+'">'+p.opts.map(function(o){return '<button class="zop" data-k="'+k+'" data-o="'+o.k+'"><b>'+o.k+'.</b> '+E(o.t)+'</button>'}).join('')+'</div>'+(t==='mcm'?'<div class="zmhint">多项选择：可点选多个选项，再点一次取消；全部选对得满分，部分选对得部分分，有选错不得分。</div>':'')}
 else if(t==='fill'){var na=Math.max(1,ANS(q).length);h+='<div class="zfill">';for(var j=0;j<na;j++)h+='<span class="zfbox">'+(na>1?'第 '+(j+1)+' 空：':'答：')+'<input class="zin2" data-k="'+k+'" data-j="'+j+'" autocomplete="off"></span>';h+='</div>'}
 else{h+='<textarea class="zin" data-k="'+k+'" rows="4" placeholder="在此作答（写出关键步骤即可，交卷后对照解析自评）"></textarea>'}
 h+='<div class="zpqf"><span class="zkp">考点：'+kp(q)+'</span><span class="zsc">'+(q.score||0)+' 分</span><button class="zexp" data-k="'+k+'">看解析</button></div><div class="zr" data-r="'+k+'"></div></div></div>';
 return h;
}
function zsel(){var h='<select id="zSel">';for(var i=0;i<P.length;i++){var p=P[i];h+='<option value="'+i+'"'+(p===CUR?' selected':'')+'>'+p.y+' 年 · '+(p.c||'高考真题')+(p.v?' · '+p.v:'')+' · '+p.n+' 题</option>'}return h+'</select>'}
window.ztOpen=function(i){
 CUR=P[i];AN={};SG={};GR={};window.scrollTo(0,0);
 var byKp=(SUB==='英语'||SUB==='语文')&&!CUR.ordered,secs=[],map={},k;
 for(k=0;k<CUR.qs.length;k++){var q=CUR.qs[k],t=CUR.ordered?q.sec:(byKp?kp(q):qType(q,parseQ(q.question)));if(!map[t]){map[t]=[];secs.push(t)}map[t].push(k)}
 var h='<div class="zwrap"><div class="zmain"><div class="zptool"><button class="ztback">‹ 全部卷子</button>'+zsel()+'<button class="zall">显示全部解析</button><button class="zgo">交卷判分</button></div>';
 h+='<div class="zpaper"><div class="zph"><div class="zpht">'+CUR.y+' 年普通高等学校招生全国统一考试</div><div class="zphs">'+(CUR.c||'高考真题')+(CUR.v?' · '+CUR.v:'')+' · '+SUB+'</div><div class="zmeta"><span>年份 '+CUR.y+'</span>'+(CUR.c?'<span>卷别 '+CUR.c+'</span>':'')+(CUR.v?'<span>'+CUR.v+'</span>':'')+'<span>科目 '+SUB+'</span><span>收录 '+CUR.n+' 题</span><span>合计 '+CUR.sc+' 分</span>'+(CUR.regions&&CUR.regions.length?'<span>适用 '+CUR.regions.length+' 个省区市</span>':'')+'</div>'+(CUR.title?'<div class="zptt">原卷标题：'+E(CUR.title)+'</div>':'')+(CUR.note?'<div class="zpnote">'+E(CUR.note)+'</div>':'')+'<div class="zphi">选择题点选项自动判分；填空题填答案自动比对；解答题在卷面上直接写，交卷后对照解析自评。题目按原卷题号排列，原卷未收录的题不在本页。</div></div>';
 var sn=['一','二','三','四','五','六','七','八'];
 for(var s=0;s<secs.length;s++){
  h+='<div class="zsec">'+(byKp?secs[s]:(sn[s]+'、'+(CUR.ordered?secs[s]:(SEC[secs[s]]||secs[s]))))+'</div>';
  for(var z=0;z<map[secs[s]].length;z++)h+=qHtml(map[secs[s]][z]);
 }
 h+='<div class="zfoot"><button class="zgo2">交卷判分 · 看考点分析</button></div></div></div>';
 h+='<aside class="zside" id="zSide"><div class="zcard"><div class="zct"><span style="font-weight:700;color:#14457a;font-size:13.5px">答题卡 <span id="zProg" style="font-weight:400;font-size:12px;color:#6c7787"></span></span><button class="zsclose" id="zClose">×</button></div><div class="zgrid" id="zGrid"></div><div class="zleg"><span><i></i>未答</span><span><i class="lo"></i>已答</span><span><i class="lg"></i>对</span><span><i class="ly"></i>部分</span><span><i class="lr"></i>错</span></div></div>'
  +'<div class="zcard"><div class="ztimer" id="zTimer">00:00</div><div class="zhint" style="text-align:center;margin:2px 0 6px">本卷用时</div><button class="zgo3">交卷判分 · 看考点分析</button></div>'
  +'<div class="zcard zlinks"><div class="zct"><span style="font-weight:700;color:#14457a;font-size:13.5px">相关入口</span></div><a href="./gaokao.html">🎓 按省份 / 地区选真题卷</a><a href="./shijuan.html">📷 拍照批改手里的卷子</a><a href="'+kpLink()+'">✍️ 站内 '+SUB+' 同步套卷</a><a href="./index.html">📚 返回首页</a></div></aside></div>';
 h+='<div class="zmob" id="zMob"><span id="zMobP">答题卡</span><button class="zgo3">交卷判分</button></div>';
 $('ztBody').innerHTML=h;$('ztBody').style.display='block';$('ztList').style.display='none';
 if(window.ZTX&&ZTX.imgify)ZTX.imgify($('ztBody'));
 zcard();ztimer();math($('ztBody'));
};
var GR={},T0=0,TI=null;
function ztimer(){T0=Date.now();if(TI)clearInterval(TI);TI=setInterval(function(){var el=$('zTimer');if(!el){clearInterval(TI);TI=null;return}var s=Math.floor((Date.now()-T0)/1000);el.textContent=(s<600?'0':'')+Math.floor(s/60)+':'+('0'+s%60).slice(-2)},1000)}
function answered(k){var q=CUR.qs[k],t=qType(q,parseQ(q.question));if(t==='mc'||t==='mcm')return !!AN[k];var box=document.querySelector('.zpq[data-k="'+k+'"]');if(!box)return false;var ins=box.querySelectorAll('.zin2,.zin'),i;for(i=0;i<ins.length;i++)if(ins[i].value.trim())return true;return false}
function zcard(){
 var g=$('zGrid');if(!g||!CUR)return;var h='',n=0;
 for(var i=0;i<CUR.qs.length;i++){var nn=qno(CUR.qs[i].question),c='';
  if(GR[i]!==undefined){c=GR[i]===0?'g':GR[i]===1?'y':GR[i]===2?'r':'';if(GR[i]!==3)n++}
  else if(answered(i)){c='o';n++}
  h+='<button class="znum '+c+'" data-k="'+i+'">'+(nn<999?nn:i+1)+'</button>'}
 g.innerHTML=h;var p=$('zProg');if(p)p.textContent=n+' / '+CUR.n+' 已答';var mp=$('zMobP');if(mp)mp.textContent='答题卡 '+n+' / '+CUR.n;
}
window.ztBack=function(){if(TI){clearInterval(TI);TI=null}renderList();$('ztBody').innerHTML='';window.scrollTo(0,0)};
function radar(names,vals){
 var n=names.length;if(!n)return '';
 var h='<div class="zrad"><canvas id="ztRadar" width="640" height="420"></canvas><div class="zradl">'+names.map(function(a,i){return '<span><i style="background:'+(vals[i]>=80?'#1d7a3a':vals[i]>=60?'#14457a':'#a8201d')+'"></i>'+a+' '+Math.round(vals[i])+'%</span>'}).join('')+'</div></div>';
 setTimeout(function(){
  var c=document.getElementById('ztRadar');if(!c)return;var x=c.getContext('2d'),cx=320,cy=210,R=150;
  function pt(i,r){var a=-Math.PI/2+i*2*Math.PI/n;return [cx+Math.cos(a)*r,cy+Math.sin(a)*r]}
  x.clearRect(0,0,640,420);x.strokeStyle='#e2eaf4';x.fillStyle='#5b6b7d';x.font='13px sans-serif';x.textAlign='center';
  for(var g=1;g<=4;g++){x.beginPath();for(var i=0;i<n;i++){var p=pt(i,R*g/4);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.closePath();x.stroke()}
  for(var i=0;i<n;i++){var p=pt(i,R);x.beginPath();x.moveTo(cx,cy);x.lineTo(p[0],p[1]);x.stroke();var l=pt(i,R+26);x.fillText(names[i].length>7?names[i].slice(0,7)+'…':names[i],l[0],l[1]+4)}
  x.beginPath();for(var i=0;i<n;i++){var p=pt(i,R*vals[i]/100);i?x.lineTo(p[0],p[1]):x.moveTo(p[0],p[1])}x.closePath();
  x.fillStyle='rgba(168,32,29,.28)';x.fill();x.strokeStyle='#a8201d';x.lineWidth=2;x.stroke();
  x.fillStyle='#a8201d';for(var i=0;i<n;i++){var p=pt(i,R*vals[i]/100);x.beginPath();x.arc(p[0],p[1],4,0,7);x.fill()}
 },0);
 return h;
}
window.ztSubmit=function(){
 var un0=0,i0;for(i0=0;i0<CUR.qs.length;i0++){if(GR[i0]===undefined&&!answered(i0))un0++}
 if(un0&&typeof confirm==='function'){if(!confirm('还有 '+un0+' 题未作答，确定交卷判分吗？'))return}
 if(TI){clearInterval(TI);TI=null}
 var got=0,tot=0,ok=0,part=0,bad=0,un=0,K={},i;
 for(i=0;i<CUR.qs.length;i++){
  var q=CUR.qs[i],p=parseQ(q.question),t=qType(q,p),r=document.querySelector('.zr[data-r="'+i+'"]'),kn=kp(q),box=document.querySelector('.zpq[data-k="'+i+'"]');
  if(!K[kn])K[kn]=[0,0,0,0];
  var sc=+q.score||0,st=3,a=String(ANS(q).join('；')).trim(),head='',an=q.analysis?'<div class="zana">'+E(q.analysis)+'</div>':'';
  if(t==='mc'||t==='mcm'){
   tot+=sc;var pk=AN[i],key=String(ANS(q)[0]||'').replace(/[^A-G]/g,''),all=key.split('');
   if(!pk){st=3;head='<div class="zans">未作答 · 正确答案 <b>'+E(a)+'</b></div>'}
   else if(pk===key){st=0;got+=sc;head='<div class="zans ok">✓ 答对 · 答案 <b>'+E(a)+'</b> · 得 '+sc+' 分</div>'}
   else if(t==='mcm'&&pk.split('').every(function(c){return all.indexOf(c)>=0})){var ps=(CUR.y<=2023?2:Math.round(sc/2));st=1;got+=ps;head='<div class="zans ok">◐ 部分选对 · 你选 '+pk+'，完整答案 '+E(a)+' · 按卷面规则得 '+ps+' 分</div>'}
   else{st=2;head='<div class="zans no">✗ 答错 · 你选 '+pk+'，正确 '+E(a)+'</div>'}
  }else if(t==='fill'){
   tot+=sc;var ins=box?box.querySelectorAll('.zin2'):[],allOk=ins.length>0,any=false;
   for(var j=0;j<ins.length;j++){var v=ins[j].value,ref=String(ANS(q)[ins[j].getAttribute('data-j')]||''),alts=q.alt&&q.alt.length?q.alt:ref.split(/\s+\/\s+/);if(v.trim())any=true;if(!alts.some(function(a){return nrm(v)===nrm(a)}))allOk=false}
   if(!any){st=3;head='<div class="zans">未作答 · 参考答案 <b>'+E(a)+'</b></div>'}
   else if(allOk){st=0;got+=sc;head='<div class="zans ok">✓ 正确 · 得 '+sc+' 分</div>'}
   else{st=2;head='<div class="zans no">✗ 与参考答案不一致（参考 <b>'+E(a)+'</b>）；若是写法不同，可按下面自评</div><span class="zsg"><button class="zsb" data-k="'+i+'" data-g="1">✓ 实际对了</button></span>'}
  }else{
   tot+=sc;var g=SG[i];
   if(g===undefined){st=3;head='<div class="zans">对照下面解析给自己判：'
     +'<span class="zsg"><button class="zsb" data-k="'+i+'" data-g="1">✓ 对了</button><button class="zsb" data-k="'+i+'" data-g="0.5">◐ 部分对</button><button class="zsb" data-k="'+i+'" data-g="0">✗ 错了</button></span></div>'}
   else if(g===1){st=0;got+=sc;head='<div class="zans ok">✓ 自评：对了 · 得 '+sc+' 分</div>'}
   else if(g===0.5){st=1;got+=sc*0.5;head='<div class="zans ok">◐ 自评：部分对 · 得 '+(sc*0.5)+' 分</div>'}
   else{st=2;head='<div class="zans no">✗ 自评：错了 · 不得分</div>'}
  }
  K[kn][st]++;GR[i]=st;if(st===0)ok++;else if(st===1)part++;else if(st===2)bad++;else un++;
  if(box)box.className='zpq '+(st===0?'ok':st===2?'bad':st===1?'pt':'un');
  if(r){r.innerHTML='<div class="zans">参考答案：<b>'+E(a||'见解析')+'</b></div>'+head+an;if(window.ZTX&&ZTX.imgify)ZTX.imgify(r)}
 }
 var rate=tot?Math.round(got/tot*100):0;
 var names=Object.keys(K),rows='',vals=[];
 names.sort(function(a,b){var ra=K[a][0]+0.5*K[a][1],rb=K[b][0]+0.5*K[b][1];var ta=K[a][0]+K[a][1]+K[a][2]+K[a][3],tb=K[b][0]+K[b][1]+K[b][2]+K[b][3];return (ta?ra/ta:0)-(tb?rb/tb:0)});
 names.forEach(function(k){var v=K[k],t=v[0]+v[1]+v[2]+v[3],m=Math.round((v[0]+0.5*v[1])/t*100);vals.push(m);
  rows+='<tr><td><b>'+k+'</b></td><td>'+t+'</td><td class="zc-ok">'+v[0]+'</td><td class="zc-pt">'+v[1]+'</td><td class="zc-bd">'+v[2]+'</td><td class="zc-un">'+v[3]+'</td><td><div class="zbar"><i style="width:'+m+'%;background:'+(m>=80?'#1d7a3a':m>=60?'#14457a':'#a8201d')+'"></i></div><span class="zpv">'+m+'%</span></td><td>'+(m<60?'<a class="zfix" href="'+kpLink()+'">补这一课 ›</a>':'<span class="zok">已掌握</span>')+'</td></tr>';
 });
 var weak=names.filter(function(k,i){return vals[i]<60});
 var an='<div class="zan"><div class="zttl">📊 本卷考点分析</div>'
  +'<div class="zsum"><span>得分 <b>'+Math.round(got*10)/10+'</b> / '+Math.round(tot*10)/10+'</span><span>得分率 <b>'+rate+'%</b></span><span>答对 '+ok+'</span><span>部分对 '+part+'</span><span>答错 '+bad+'</span><span>未答/未判 '+un+'</span></div>'
  +'<table class="ztb"><tr><th>考点</th><th>题数</th><th>对</th><th>部分</th><th>错</th><th>未答</th><th>掌握度</th><th>建议</th></tr>'+rows+'</table>'
  +(weak.length?'<div class="zweak">⚠ 薄弱考点：'+weak.map(function(k){return '<a href="'+kpLink()+'">'+k+'</a>'}).join('、')+' —— 点名称进站内同科套卷，按考点专项练。</div>':'<div class="zweak" style="border-color:#1d7a3a;background:#eef9f2">✓ 本卷考点全部达到 60% 以上掌握度。</div>')
  +'<div class="zhint">考点由题干关键词与题型自动归类，仅供定位薄弱环节；如归类不准以老师讲解为准。</div>'
  +radar(names,vals)+'</div>';
 histAdd({t:Date.now(),s:SUB,y:CUR.y,c:CUR.c||'',v:CUR.v||'',got:Math.round(got*10)/10,tot:Math.round(tot*10)/10,rate:rate,sec:Math.floor((Date.now()-T0)/1000),kp:K});
 var s='<div class="zscore">本卷得分 <b>'+Math.round(got*10)/10+'</b> / '+Math.round(tot*10)/10+' 分 · 得分率 <b>'+rate+'%</b><br><span style="font-weight:400;font-size:13px;color:#6c7787">选择题、填空题自动判分；解答题按你的自评判分。结果已记入「我的掌握情况」。</span></div>';
 var olds=$('ztBody').querySelectorAll('.zscore,.zan');for(var o=0;o<olds.length;o++)olds[o].parentNode.removeChild(olds[o]);
 var ph=document.querySelector('.zph');if(ph)ph.insertAdjacentHTML('afterend',s+an);
 math($('ztBody'));zcard();window.scrollTo(0,0);
};

function myMastery(){
 var h=hist().filter(function(r){return r.s===SUB});if(!h.length)return '';
 var K={},i,k;for(i=0;i<h.length;i++)for(k in h[i].kp||{}){if(!K[k])K[k]=[0,0,0,0];for(var j=0;j<4;j++)K[k][j]+=h[i].kp[k][j]||0}
 var names=Object.keys(K).map(function(k){var v=K[k],t=v[0]+v[1]+v[2]+v[3];return {k:k,m:Math.round((v[0]+0.5*v[1])/t*100)}}).sort(function(a,b){return a.m-b.m});
 var bars=names.slice(0,6).map(function(o){return '<div class="zmb"><span class="zmn">'+o.k+'</span><div class="zbar"><i style="width:'+o.m+'%;background:'+(o.m>=80?'#1d7a3a':o.m>=60?'#14457a':'#a8201d')+'"></i></div><span class="zpv">'+o.m+'%</span><a class="zfix" href="'+kpLink()+'">补 ›</a></div>'}).join('');
 var rec=h.slice(-8).reverse().map(function(r){return '<div class="zrec">'+r.y+' '+(r.c||'')+(r.v?' '+r.v:'')+'<span style="color:'+(r.rate>=80?'#1d7a3a':r.rate>=60?'#14457a':'#a8201d')+'">'+r.rate+'%</span></div>'}).join('');
 return '<div class="zan"><div class="zttl">📈 我的掌握情况 · '+SUB+'（已做 '+h.length+' 套）</div><div class="zsum"><span>平均得分率 <b>'+Math.round(h.reduce(function(a,r){return a+r.rate},0)/h.length)+'%</b></span><span>最近一次 <b>'+h[h.length-1].rate+'%</b></span></div><div class="ztwo"><div><div class="zsub">最薄弱考点（按掌握度升序）</div>'+bars+'</div><div><div class="zsub">最近作答</div>'+rec+'</div></div></div>';
}
document.addEventListener('click',function(e){
 var t=e.target;if(!t.closest)return;
 var pg=t.closest('.ztpbtn');
 if(pg){if(pg.hasAttribute('disabled'))return;var v=+pg.getAttribute('data-p');if(v>=1)window.ztPage(v);return}
 var row=t.closest('.ztrow');if(row){window.ztOpen(+row.getAttribute('data-i'));return}
 if(t.closest('.ztback')){window.ztBack();return}
 var zn=t.closest('.znum');
 if(zn){var kz=zn.getAttribute('data-k'),el=document.querySelector('.zpq[data-k="'+kz+'"]');if(el){el.scrollIntoView({behavior:'smooth',block:'start'});el.classList.add('flash');setTimeout(function(){el.classList.remove('flash')},900)}var sd=$('zSide');if(sd)sd.classList.remove('open');return}
 var mp=t.closest('#zMobP');if(mp){var sd2=$('zSide');if(sd2)sd2.classList.toggle('open');return}
 if(t.closest('#zClose')){var sd3=$('zSide');if(sd3)sd3.classList.remove('open');return}
 if(t.closest('.zsubmit')||t.closest('.zgo')||t.closest('.zgo2')||t.closest('.zgo3')){var sd4=$('zSide');if(sd4)sd4.classList.remove('open');window.ztSubmit();return}
 var op=t.closest('.zop');
 if(op){var k=op.getAttribute('data-k'),o=op.getAttribute('data-o'),multi=op.parentNode.classList.contains('multi');
  if(multi){var cur=(AN[k]||'').split(''),ix=cur.indexOf(o);if(ix>=0)cur.splice(ix,1);else cur.push(o);cur.sort();AN[k]=cur.join('')||undefined;op.className='zop'+(ix>=0?'':' on')}
  else{AN[k]=o;var sib=op.parentNode.querySelectorAll('.zop');for(var j=0;j<sib.length;j++)sib[j].className='zop';op.className='zop on'}
  zcard();return}
 var al=t.closest('.zall');
 if(al){var rs=document.querySelectorAll('.zr[data-r]');for(var i=0;i<rs.length;i++){if(!rs[i].innerHTML){rs[i].innerHTML=ansBlock(CUR.qs[+rs[i].getAttribute('data-r')]);if(window.ZTX&&ZTX.imgify)ZTX.imgify(rs[i])}}math($('ztBody'));return}
 var ex=t.closest('.zexp');
 if(ex){var kx=ex.getAttribute('data-k'),rx=document.querySelector('.zr[data-r="'+kx+'"]');if(rx){if(rx.innerHTML){rx.innerHTML='';ex.textContent='看解析'}else{rx.innerHTML=ansBlock(CUR.qs[+kx]);if(window.ZTX&&ZTX.imgify)ZTX.imgify(rx);ex.textContent='收起解析';math(rx)}}return}
 var sb=t.closest('.zsb');
 if(sb){var kk=sb.getAttribute('data-k');SG[kk]=+sb.getAttribute('data-g');var wrap=sb.parentNode;wrap.innerHTML='<span class="zans '+(SG[kk]===0?'no':'ok')+'">已记录自评 · 再点「交卷判分」更新分数</span>';return}
 var ch=t.closest('.ztchip');
 if(ch){var cs=document.querySelectorAll('.ztchip');for(var m=0;m<cs.length;m++)cs[m].className='ztchip';ch.className='ztchip on';window.ztLoad(ch.getAttribute('data-s')).then(function(){window.ztOpen(0)});return}
},true);
document.addEventListener('change',function(e){if(e.target&&e.target.id==='zSel')window.ztOpen(+e.target.value)});
document.addEventListener('input',function(e){var el=e.target;if(el&&el.classList&&(el.classList.contains('zin2')||el.classList.contains('zin')))zcard()});
window.zk=function(){
 var s=['语文','数学','英语','物理','化学','生物','历史','地理','政治'];
 var Q=/[?&]s=([^&]+)/.exec(location.href),qs=Q?decodeURIComponent(Q[1]):'';
 if(s.indexOf(qs)>=0)SUB=qs;
 $('ztChips').innerHTML=s.map(function(x,i){return '<button class="ztchip'+(x===SUB?' on':'')+'" data-s="'+x+'">'+x+'</button>'}).join('');
 window.ztLoad(SUB).then(function(){
  var Y=/[?&]y=(\d{4})/.exec(location.href),CM=/[?&]c=([^&]+)/.exec(location.href),V=/[?&]v=([^&]+)/.exec(location.href);
  if(!Y){window.ztOpen(0);return}
  var y=+Y[1],c=CM?decodeURIComponent(CM[1]):'',v=V?decodeURIComponent(V[1]):'',idx=-1;
  for(var i=0;i<P.length;i++){if(P[i].y!==y)continue;if(c&&P[i].c&&P[i].c.indexOf(c)<0)continue;if(v&&P[i].v!==v)continue;idx=i;break}
  if(idx>=0)window.ztOpen(idx);
  else $('ztList').insertAdjacentHTML('afterbegin','<div class="zti" style="border-left:4px solid #a8201d">公开开源真题集里没有收录 '+y+' 年'+(c?'「'+c+'」':'')+(v?'·'+v:'')+' · '+SUB+' 的成套题目（站内已收录 2010–2022 年九科部分卷别'+(SUB==='数学'?'及 2023–2026 年数学新课标Ⅰ/Ⅱ卷':(SUB==='语文'||SUB==='英语')?'及 2023–2026 年'+SUB+'新课标Ⅰ/Ⅱ卷（2023 年仅Ⅰ卷）':'')+'）。下面是已收录的卷子。</div>');
 }).catch(function(err){$('ztList').innerHTML='<div class="zti">数据加载失败：'+E(err&&err.message||err)+'（检查网络后刷新）</div>'});
};
})();
