/* 后台学情面板：学习分析 + 合理建议（依赖 stat.js） */
(function(){
function E(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function A(u){return window.sAgg(u)}
var F=window.sFmt,AG=window.sAgo,P=window.sPct;

function advice(u){
 var g=A(u),out=[],tag='',lv=0,i;
 if(g.q===0&&g.sec<120){return {tag:'未开始',lv:0,items:['这个账号还没有学习记录。先到「学习」页按年级点开一节讲义，再到「练习」做 20 题，系统就能生成学情。']}}
 if(g.q===0){tag='只看不做';lv=1;out.push('已经看了 '+F(g.sec)+' 的课，但一道题没做。看讲义只能记住三成，建议每看完一节课马上做 10 题巩固。')}
 if(g.q>0&&g.q<20){lv=Math.max(lv,1);out.push('目前只做了 '+g.q+' 题，样本太少。建议一周内累计做到 100 题以上，正确率才有参考价值。')}
 if(g.q>=10&&g.acc<0.6){lv=Math.max(lv,2);out.push('正确率只有 '+P(g.acc)+'，基础有明显漏洞。建议回到对应年级的讲义页，把这个单元每节课的“核心概念＋易错点”重看一遍，再到错题本重做错题。')}
 else if(g.q>=10&&g.acc<0.8){lv=Math.max(lv,1);out.push('正确率 '+P(g.acc)+'，中等水平。建议每天固定 20 题，专攻错题里的同类题，两周内可望过 80%。')}
 else if(g.q>=10){out.push('正确率 '+P(g.acc)+'，掌握得不错。可以整卷做「站内试卷」练速度，或做高一个年级的题拔高。')}
 var weak='',wr=9;
 for(i in g.sub){var s=g.sub[i];if(s.q>=5&&s.r/s.q<wr){wr=s.r/s.q;weak=i}}
 if(weak&&wr<0.8){lv=Math.max(lv,1);out.push('薄弱学科是「'+weak+'」，正确率 '+P(wr)+'。这一周把 '+weak+' 的练习占比提到一半以上，先补基础单元，再做综合题。')}
 if(g.sec7<600){lv=Math.max(lv,1);out.push('近 7 天只学了 '+F(g.sec7)+'，节奏偏散。建议每天固定一段 15 到 20 分钟（比如晚饭后），连续 21 天养成习惯。')}
 else if(g.sec7>7200){out.push('近 7 天学了 '+F(g.sec7)+'，强度偏大。注意每 40 分钟起身活动 5 分钟，保护视力。')}
 else {out.push('近 7 天学了 '+F(g.sec7)+'，节奏稳，保持这个频率就行。')}
 if(g.last&&Date.now()-g.last>3*86400000){lv=Math.max(lv,2);out.push('已经 '+Math.floor((Date.now()-g.last)/86400000)+' 天没来了，知识点会快速遗忘，建议今天先做 10 道旧题找回手感。')}
 if(!out.length)out.push('数据正常，暂无突出问题。');
 return {tag:tag||(lv>=2?'需重点关注':lv===1?'需加强':'状态良好'),lv:lv,items:out};
}
function bars(days){
 var mx=1,i;for(i=0;i<days.length;i++)if(days[i].s>mx)mx=days[i].s;
 var h='<div class="sbar">';
 for(i=0;i<days.length;i++){var p=Math.round(days[i].s/mx*100);
  h+='<div class="sb"><i style="height:'+(days[i].s?Math.max(6,p):0)+'%"></i><em>'+days[i].d.slice(5)+'</em></div>'}
 return h+'</div>';
}
function panel(u){
 var g=A(u),a=advice(u),c=a.lv>=2?'#a8201d':a.lv===1?'#c98300':'#0a7a3d',i,k;
 var h='<div class="saP"><div class="saGrid">';
 h+='<div><b>'+F(g.sec)+'</b><span>累计学习时长</span></div><div><b>'+F(g.sec7)+'</b><span>近 7 天时长</span></div><div><b>'+g.q+'</b><span>累计做题</span></div><div><b>'+(g.q?P(g.acc):'—')+'</b><span>总体正确率</span></div><div><b>'+(g.q7?P(g.acc7):'—')+'</b><span>近 7 天正确率</span></div><div><b>'+g.p+'</b><span>交卷试卷</span></div><div><b>'+AG(g.last)+'</b><span>最近学习</span></div></div>';
 h+='<div class="saT">近 7 天学习时长</div>'+bars(g.days);
 var ss='';for(k in g.sub){var s=g.sub[k];ss+='<div class="saS"><span>'+E(k)+'</span><em>'+s.q+' 题 · 正确率 '+P(s.r/s.q)+'</em><i style="width:'+Math.round(s.r/s.q*100)+'%"></i></div>'}
 if(ss)h+='<div class="saT">分学科表现</div><div class="saSub">'+ss+'</div>';
 h+='<div class="saT">分析与建议<span class="saTag" style="background:'+c+'">'+E(a.tag)+'</span></div><ol class="saList">';
 for(i=0;i<a.items.length;i++)h+='<li>'+E(a.items[i])+'</li>';
 return h+'</ol><div class="saFoot">时长按页面可见时间累计（30 秒落盘）；做题数、正确率取自站内练习与试卷；数据存本机浏览器，换设备不通。</div></div>';
}
function block(){
 var us=(typeof aUsers==='function')?aUsers():[],meU='';
 try{var ss=JSON.parse(localStorage.getItem('zx5_sess'));meU=ss&&ss.u?ss.u:''}catch(e){}
 var q=0,r=0,sec=0,act=0,i,g,h='';
 for(i=0;i<us.length;i++){g=A(us[i].u);q+=g.q;r+=g.r;sec+=g.sec;if(g.last&&Date.now()-g.last<86400000)act++}
 h='<div class="saOv"><div><b>'+us.length+'</b><span>注册用户</span></div><div><b>'+act+'</b><span>24 小时内活跃</span></div><div><b>'+F(sec)+'</b><span>累计学习时长</span></div><div><b>'+(q?Math.round(r/q*100)+'%':'—')+'</b><span>平均正确率</span></div><div><b>'+q+'</b><span>累计做题</span></div></div>';
 h+='<table class="atb"><tr><th>用户</th><th>学习时长</th><th>近7天</th><th>做题</th><th>正确率</th><th>最近学习</th><th>学情</th><th>操作</th></tr>';
 for(i=0;i<us.length;i++){
  var x=us[i];g=A(x.u);var a=advice(x.u),c=a.lv>=2?'#a8201d':a.lv===1?'#c98300':'#0a7a3d';
  h+='<tr><td>'+E(x.u)+'<br><span style="color:#999">'+E(x.n==='管理员'?'管理员':x.n)+(x.r==='admin'&&x.n!=='管理员'?' · 管理员':'')+(x.d?' · 已停用':'')+'</span></td>'+
  '<td>'+F(g.sec)+'</td><td>'+F(g.sec7)+'</td><td>'+g.q+'</td><td>'+(g.q?P(g.acc):'—')+'</td><td>'+AG(g.last)+'</td>'+
  '<td><span style="color:'+c+'">'+E(a.tag)+'</span></td><td><button data-act="anal" data-u="'+E(x.u)+'">学习分析</button>'+
  '<button data-act="role" data-u="'+E(x.u)+'">'+(x.r==='admin'?'设为普通':'设为管理员')+'</button>'+
  '<button data-act="toggle" data-u="'+E(x.u)+'">'+(x.d?'启用':'停用')+'</button>'+
  '<button data-act="reset" data-u="'+E(x.u)+'">重置密码</button>'+
  (x.u===meU?'':'<button data-act="del" data-u="'+E(x.u)+'">删除</button>')+'</td></tr>';
  h+='<tr class="saRow hide" id="sa_'+E(x.u)+'"><td colspan="8"></td></tr>';
 }
 return h+'</table><p class="atip">点某个用户的「学习分析」，可以看到时长、正确率、薄弱学科和针对性建议。新用户直接在登录页注册即可。</p>';
}
window.sPanel=panel;window.sAdvice=advice;window.sAdminBlock=block;

function hook(){if(window.__sAdm||typeof window.admUsers!=='function')return;window.__sAdm=1;window.admUsers=function(){return block()}}
setInterval(hook,600);
document.addEventListener('click',function(e){
 var b=(e.target&&e.target.closest)?e.target.closest('[data-act="anal"]'):null;if(!b)return;
 var u=b.getAttribute('data-u'),rw=document.getElementById('sa_'+u);if(!rw)return;
 if(rw.className.indexOf('hide')<0){rw.className='saRow hide';b.textContent='学习分析';return}
 rw.querySelector('td').innerHTML=panel(u);rw.className='saRow';b.textContent='收起分析';
},false);

var sty=document.createElement('style');
sty.textContent='.saOv{display:grid;grid-template-columns:repeat(auto-fit,minmax(104px,1fr));gap:8px;margin:0 0 12px}'+
'.saOv div{background:#f4f8fd;border:1px solid #e6edf5;border-radius:10px;padding:9px 6px;text-align:center}'+
'.saOv b{display:block;font-size:16px;color:#14457a}.saOv span{font-size:11px;color:#888}'+
'.saP{background:#fbfcfe;border:1px solid #e6edf5;border-radius:12px;padding:12px;text-align:left}'+
'.saGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:8px;margin:0 0 10px}'+
'.saGrid div{background:#fff;border:1px solid #eef2f7;border-radius:9px;padding:8px 4px;text-align:center}'+
'.saGrid b{display:block;font-size:14px;color:#14457a}.saGrid span{font-size:11px;color:#999}'+
'.saT{font-size:13px;font-weight:600;color:#14457a;margin:10px 0 6px}'+
'.sbar{display:flex;align-items:flex-end;gap:6px;height:66px;background:#fff;border:1px solid #eef2f7;border-radius:9px;padding:8px}'+
'.sb{flex:1;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;height:100%}'+
'.sb i{display:block;width:70%;background:linear-gradient(180deg,#4a86c4,#14457a);border-radius:3px 3px 0 0}'+
'.sb em{font-style:normal;font-size:9px;color:#999;margin-top:3px}'+
'.saSub{display:flex;flex-direction:column;gap:5px}'+
'.saS{position:relative;background:#fff;border:1px solid #eef2f7;border-radius:8px;padding:6px 9px;font-size:12px;color:#333;overflow:hidden}'+
'.saS em{float:right;font-style:normal;color:#666}.saS i{position:absolute;left:0;bottom:0;height:2px;background:#a8201d;opacity:.75}'+
'.saList{margin:6px 0 0;padding-left:18px;font-size:12.5px;line-height:1.85;color:#333}.saList li{margin:0 0 4px}'+
'.saTag{font-size:11px;font-weight:400;color:#fff;border-radius:999px;padding:1px 8px;margin-left:6px}'+
'.saFoot{font-size:11px;color:#999;margin-top:8px;line-height:1.6}.saRow.hide,.saRow.hide td{display:none}';
document.head.appendChild(sty);
})();