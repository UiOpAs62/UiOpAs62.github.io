var AU={UK:'zx5_users',SK:'zx5_sess',LK:'zx5_les',QK:'zx5_qs'};
function aG(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function aS(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function aH(s){var h=5381,i;for(i=0;i<s.length;i++)h=((h<<5)+h+s.charCodeAt(i))>>>0;return 'x'+h.toString(16)+s.length}
function aUsers(){var u=aG(AU.UK,null);if(!u||!u.length){u=[{u:'admin',n:'管理员',r:'admin',p:aH('admin888'),t:Date.now(),d:0}];aS(AU.UK,u)}return u}
function aSaveU(u){aS(AU.UK,u)}
function aMe(){var s=aG(AU.SK,null);if(!s)return null;var us=aUsers(),i;for(i=0;i<us.length;i++)if(us[i].u===s.u)return us[i].d?null:us[i];return null}
function aIsAdmin(){var m=aMe();return !!m&&m.r==='admin'}
function aShow(sec){
 var secs=document.querySelectorAll('main > section'),i;
 for(i=0;i<secs.length;i++)secs[i].className=secs[i].id===sec?'':'hide';
 var tabs=document.querySelectorAll('#nav div');for(i=0;i<tabs.length;i++)tabs[i].className='';
 window.scrollTo(0,0);
}
function aHead(){
 var h=document.getElementById('aHead');if(!h)return;
 var m=aMe();
 if(m){
  h.innerHTML='<span class="ahi">'+m.n+'</span>'+(m.r==='admin'?'<button id="aAdminBtn">后台</button>':'')+'<button id="aOutBtn">退出</button>';
  var b1=document.getElementById('aOutBtn');if(b1)b1.onclick=aOut;
  var b2=document.getElementById('aAdminBtn');if(b2)b2.onclick=function(){if(typeof aRenderAdmin==='function')aRenderAdmin();};
 }else{
  h.innerHTML='<button id="aLoginBtn">登录</button><button id="aRegBtn">注册</button>';
  var c1=document.getElementById('aLoginBtn');if(c1)c1.onclick=function(){aShow('p-auth');aAuthMode('login');};
  var c2=document.getElementById('aRegBtn');if(c2)c2.onclick=function(){aShow('p-auth');aAuthMode('reg');};
 }
}
function aAuthMode(mode){
 var box=document.getElementById('authBox');if(!box)return;
 box.innerHTML='<div class="aTabs"><button id="tabLogin" class="'+(mode==='login'?'on':'')+'">登录</button><button id="tabReg" class="'+(mode==='reg'?'on':'')+'">注册</button></div>'+
 (mode==='login'?'':'<label>昵称<input id="aNick" placeholder="显示给你的名字"></label>')+
 '<label>用户名<input id="aUser" placeholder="3-16位字母数字下划线"></label>'+
 '<label>密码<input id="aPass" type="password" placeholder="至少6位"></label>'+
 '<div id="aMsg" class="amsg"></div>'+
 '<button class="btn" id="aGo">'+(mode==='login'?'登录':'注册并登录')+'</button>'+
 '<p class="atip">账号存在本机浏览器（同一手机/电脑下次直接登录），管理后台默认账号 admin / admin888。</p>';
 document.getElementById('tabLogin').onclick=function(){aAuthMode('login')};
 document.getElementById('tabReg').onclick=function(){aAuthMode('reg')};
 document.getElementById('aGo').onclick=function(){
  var u=(document.getElementById('aUser').value||'').trim(),p=document.getElementById('aPass').value||'',n=(document.getElementById('aNick')||{}).value||'';
  var r=mode==='login'?aLoginF(u,p):aRegister(u,p,n);
  aMsg(r||'成功',!r);
  if(!r){setTimeout(function(){aHead();go('learn');if(typeof aRenderMine==='function')aRenderMine();},300)}
 };
}
function aLoginF(u,p){var us=aUsers(),i;for(i=0;i<us.length;i++){if(us[i].u===u){if(us[i].d)return '这个账号已被停用';if(us[i].p!==aH(p))return '密码不对';aS(AU.SK,{u:u});return ''}}return '没有这个用户'}
function aRegister(u,p,n){
 if(!/^[A-Za-z0-9_]{3,16}$/.test(u))return '用户名要 3-16 位字母、数字或下划线';
 if((p||'').length<6)return '密码至少 6 位';
 var us=aUsers(),i;
 for(i=0;i<us.length;i++)if(us[i].u===u)return '用户名已被占用';
 us.push({u:u,n:n||u,r:'user',p:aH(p),t:Date.now(),d:0});aSaveU(us);aS(AU.SK,{u:u});return '';
}
function aOut(){try{localStorage.removeItem(AU.SK)}catch(e){}aHead();go('learn')}
function aMsg(t,ok){var e=document.getElementById('aMsg');if(e){e.textContent=t;e.className='amsg '+(ok?'ok':'bad')}}
var aT=setInterval(function(){
 if(document.getElementById('aHead')){clearInterval(aT);aHead();}
},200);
