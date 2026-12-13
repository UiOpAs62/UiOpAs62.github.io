function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;')}
function aLes(){return aG(AU.LK,[])}
function aQs(){return aG(AU.QK,[])}
function aNewId(){return 'c'+Date.now()+Math.floor(Math.random()*900+100)}
function aRenderAdmin(){
 if(!aIsAdmin()){aShow('p-auth');aAuthMode('login');aMsg('请先用管理员账号登录',false);return}
 aShow('p-admin');aTab('users');
}
function aTab(name){
 var bar=document.getElementById('admTabs');if(!bar)return;
 var T=[['users','用户管理'],['les','讲义管理'],['qs','题库管理']],i,h='';
 for(i=0;i<T.length;i++)h+='<button data-t="'+T[i][0]+'" class="'+(name===T[i][0]?'on':'')+'">'+T[i][1]+'</button>';
 bar.innerHTML=h;
 var bs=bar.querySelectorAll('button');for(i=0;i<bs.length;i++)bs[i].onclick=function(){aTab(this.getAttribute('data-t'))};
 var box=document.getElementById('admBody');
 box.innerHTML=name==='users'?admUsers():(name==='les'?admLessions():admQuestions());
 admBind();
}
function admUsers(){
 var us=aUsers(),me=aMe(),h='<table class="atb"><tr><th>用户名</th><th>昵称</th><th>角色</th><th>状态</th><th>操作</th></tr>',i;
 for(i=0;i<us.length;i++){var x=us[i];
  h+='<tr><td>'+esc(x.u)+'</td><td>'+esc(x.n)+'</td><td>'+(x.r==='admin'?'管理员':'普通')+'</td><td>'+(x.d?'停用':'正常')+'</td><td>'+
  '<button data-act="role" data-u="'+esc(x.u)+'">'+(x.r==='admin'?'设为普通':'设为管理员')+'</button>'+
  '<button data-act="toggle" data-u="'+esc(x.u)+'">'+(x.d?'启用':'停用')+'</button>'+
  '<button data-act="reset" data-u="'+esc(x.u)+'">重置密码</button>'+
  (x.u===me.u?'':'<button data-act="del" data-u="'+esc(x.u)+'">删除</button>')+'</td></tr>';}
 return h+'</table><p class="atip">新增用户不用审核，直接在登录页点「注册」即可创建。</p>';
}
function admLessions(){
 var ls=aLes(),i,h='<div class="af"><div class="arow"><label>学段<select id="lesS"><option value="primary">小学</option><option value="junior">初中</option><option value="senior">高中</option></select></label><label>学科<select id="lesJ"><option>语文</option><option>数学</option><option>英语</option><option>物理</option><option>化学</option><option>生物</option><option>历史</option><option>地理</option><option>政治</option></select></label></div>'+
 '<label>讲义标题<input id="lesT" placeholder="例：高一函数单调性一步通"></label>'+
 '<label>讲义正文<textarea id="lesB" rows="6" placeholder="正文、例题、口诀都可以"></textarea></label>'+
 '<button class="btn" data-act="addles">保存讲义</button></div>';
 h+='<h3>已创建的讲义（'+ls.length+'）</h3>';
 if(!ls.length)h+='<p class="atip">还没有自建讲义。</p>';
 for(i=0;i<ls.length;i++){var l=ls[i];h+='<div class="aitem"><b>'+esc(l.t)+'</b><span>'+esc(l.j)+' · '+(l.s==='primary'?'小学':l.s==='junior'?'初中':'高中')+'</span><div class="atext">'+esc(l.b).slice(0,120)+'</div><button data-act="delles" data-id="'+l.id+'">删除</button></div>';}
 return h;
}
function admQuestions(){
 var qs=aQs(),i,h='<div class="af"><div class="arow"><label>学段<select id="qsS"><option value="primary">小学</option><option value="junior">初中</option><option value="senior">高中</option></select></label><label>学科<select id="qsJ"><option>语文</option><option>数学</option><option>英语</option><option>物理</option><option>化学</option><option>生物</option></select></label><label>答案<select id="qsA"><option value="0">A</option><option value="1">B</option><option value="2">C</option><option value="3">D</option></select></label></div>'+
 '<label>题干<input id="qsQ" placeholder="题目内容"></label>'+
 '<div class="arow"><label>A<input id="qsO0"></label><label>B<input id="qsO1"></label></div>'+
 '<div class="arow"><label>C<input id="qsO2"></label><label>D<input id="qsO3"></label></div>'+
 '<label>解析<textarea id="qsE" rows="3"></textarea></label>'+
 '<button class="btn" data-act="addqs">保存题目</button></div>';
 h+='<h3>已创建的题目（'+qs.length+'）</h3>';
 for(i=0;i<qs.length;i++){var q=qs[i];h+='<div class="aitem"><b>'+esc(q.q)+'</b><span>'+esc(q.j)+'</span><div class="atext">答案 '+('ABCD'[q.a]||'A')+' · '+esc(q.e).slice(0,80)+'</div><button data-act="delqs" data-id="'+q.id+'">删除</button></div>';}
 return h;
}
function admBind(){
 var box=document.getElementById('admBody');if(!box||box.getAttribute('data-b'))return;
 box.setAttribute('data-b','1');
 box.addEventListener('click',function(e){
  var b=e.target.closest('button');if(!b)return;var act=b.getAttribute('data-act'),u=b.getAttribute('data-u'),id=b.getAttribute('data-id'),us=aUsers(),i;
  if(act==='role'){for(i=0;i<us.length;i++)if(us[i].u===u)us[i].r=us[i].r==='admin'?'user':'admin';aSaveU(us);aHead();aTab('users');return}
  if(act==='toggle'){for(i=0;i<us.length;i++)if(us[i].u===u)us[i].d=us[i].d?0:1;aSaveU(us);aTab('users');return}
  if(act==='reset'){var np=prompt('给 '+u+' 设置新密码（至少6位）','123456');if(!np||np.length<6)return alert('密码太短，已取消');for(i=0;i<us.length;i++)if(us[i].u===u)us[i].p=aH(np);aSaveU(us);alert('已重置');return}
  if(act==='del'){if(!confirm('删除用户 '+u+'？'))return;aSaveU(us.filter(function(x){return x.u!==u}));aTab('users');return}
  if(act==='addles'){var t=(document.getElementById('lesT').value||'').trim(),bd=(document.getElementById('lesB').value||'').trim();if(!t||!bd)return alert('标题和正文都要填');var ls=aLes();ls.push({id:aNewId(),s:document.getElementById('lesS').value,j:document.getElementById('lesJ').value,t:t,b:bd});aS(AU.LK,ls);aTab('les');return}
  if(act==='delles'){if(!confirm('删除这篇讲义？'))return;aS(AU.LK,aLes().filter(function(x){return x.id!==id}));aTab('les');return}
  if(act==='addqs'){var q=(document.getElementById('qsQ').value||'').trim(),o=[0,1,2,3].map(function(k){return (document.getElementById('qsO'+k).value||'').trim()});if(!q||!o[0]||!o[1])return alert('题干和至少A、B两个选项要填');var qs=aQs();qs.push({id:aNewId(),s:document.getElementById('qsS').value,j:document.getElementById('qsJ').value,q:q,o:o,a:+document.getElementById('qsA').value,e:(document.getElementById('qsE').value||'见教材对应知识点。').trim()});aS(AU.QK,qs);aTab('qs');return}
  if(act==='delqs'){if(!confirm('删除这道题？'))return;aS(AU.QK,aQs().filter(function(x){return x.id!==id}));aTab('qs');return}
 });
}
function aRenderMine(){
 var box=document.getElementById('myBox');if(!box)return;
 var ls=aLes(),qs=aQs(),h='',i;
 if(!ls.length&&!qs.length){box.innerHTML='';return}
 h='<div class="mytitle">本站新增内容</div>';
 if(ls.length){h+='<div class="sub2">教师新增讲义 '+ls.length+' 篇</div>';for(i=0;i<ls.length;i++)h+='<div class="mles"><b data-tg="'+i+'">'+esc(ls[i].t)+' ▾</b><div id="mles'+i+'" class="hide">'+esc(ls[i].b).replace(/\n/g,'<br>')+'</div></div>';}
 if(qs.length)h+='<button class="btn" data-cq="1">练自建题（'+qs.length+' 道）</button>';
 box.innerHTML=h;
 var tg=box.querySelectorAll('[data-tg]');for(i=0;i<tg.length;i++)tg[i].onclick=function(){aToggleLes(+this.getAttribute('data-tg'))};
 var cb=box.querySelector('[data-cq]');if(cb)cb.onclick=aStartCustom;
}
function aToggleLes(i){var e=document.getElementById('mles'+i);if(e)e.className=e.className==='hide'?'':'hide'}
function aStartCustom(){
 var qs=aQs();if(!qs.length)return alert('还没有自建题');
 var box=document.getElementById('cqBody');if(!box)return;
 var pick=[],src=qs.slice(),i,j;
 while(pick.length<10&&src.length)pick.push(src.splice(Math.floor(Math.random()*src.length),1)[0]);
 var h='<h3>自建题练习</h3>';
 for(i=0;i<pick.length;i++){var q=pick[i];h+='<div class="cq"><div class="cqh">'+(i+1)+'. '+esc(q.q)+'</div>';
  for(j=0;j<q.o.length;j++)if(q.o[j])h+='<div class="copt" data-q="'+i+'" data-o="'+j+'">'+'ABCD'[j]+'. '+esc(q.o[j])+'</div>';
  h+='<div class="cexp hide" id="cexp'+i+'"></div></div>';}
 box.innerHTML=h;
 var done={},nodes=box.querySelectorAll('.copt');
 for(i=0;i<nodes.length;i++)nodes[i].onclick=function(){
  var qi=+this.getAttribute('data-q'),oi=+this.getAttribute('data-o');if(done[qi])return;done[qi]=1;
  var q=pick[qi],ok=oi===q.a;
  this.className='copt '+(ok?'right':'wrong');
  var ex=document.getElementById('cexp'+qi);
  if(ex){ex.className='cexp';ex.innerHTML='<b>'+(ok?'✅ 答对了':'❌ 答错了')+'</b>　正确答案：'+('ABCD'[q.a]||'A')+'<br>AI 老师解析：'+esc(q.e);}
 };
 aShow('p-cq');
}
setInterval(function(){
 var b=document.getElementById('myBox');if(!b)return;
 var k=aLes().length+'_'+aQs().length;
 if(window.__mx!==k){window.__mx=k;aRenderMine();}
},700);