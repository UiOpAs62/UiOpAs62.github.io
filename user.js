/* 智学 K12 · 前台用户系统（放到网站根目录，各页在 site-nav.js 之后引入）
   <script src="user.js?v=1"></script>
   功能：导航栏右侧「登录 / 注册」按钮；弹窗内注册、登录；登录后显示账号与「退出」；
        登录后自动把本机做题记录（localStorage 的 zt_hist）与服务器双向同步：取两边并集，按时间排序。
   注意：K12_API 必须改成你服务器上 api.php 的完整地址；未修改前本脚本自动隐藏登录入口，不影响页面。 */
(function(root){
var K12_API='https://你的服务器地址/k12api/api.php';   // ← 部署后改成真实地址
var TKEY='k12_token',UKEY='k12_user';
function tk(){try{return localStorage.getItem(TKEY)||''}catch(e){return''}}
function user(){try{return JSON.parse(localStorage.getItem(UKEY)||'null')}catch(e){return null}}
function api(a,m,d){var h={'Content-Type':'application/json'};if(tk())h.Authorization='Bearer '+tk();return fetch(K12_API+(a?'?action='+a:''),{method:m||'GET',headers:h,body:d?JSON.stringify(d):undefined}).then(function(r){return r.json()})}
var css='.k12u{margin-left:auto;display:flex;gap:6px;align-items:center}.k12u button{border:1px solid #dbe6f2;background:#fff;color:#14457a;border-radius:8px;padding:6px 11px;font:600 12.5px/1 inherit;cursor:pointer;white-space:nowrap}.k12u button.pri{background:#a8201d;border-color:#a8201d;color:#fff}'
 +'.k12m{position:fixed;inset:0;background:rgba(20,30,45,.45);display:flex;align-items:center;justify-content:center;z-index:200;padding:14px;animation:k12f .26s ease}'
 +'.k12b{background:#fff;border-radius:14px;width:100%;max-width:380px;padding:22px 22px 18px;animation:k12f .26s ease}.k12b h3{margin:0 0 4px;font-size:17px;color:#14457a}.k12b p{margin:0 0 12px;font-size:12.5px;color:#6c7787}'
 +'.k12b label{display:block;font-size:12.5px;color:#14457a;font-weight:600;margin:10px 0 4px}.k12b input{width:100%;border:1px solid #d6e2f0;border-radius:9px;padding:10px 12px;font:15px/1.5 inherit;box-sizing:border-box}'
 +'.k12b .go{width:100%;margin-top:14px;background:#a8201d;color:#fff;border:0;border-radius:12px;padding:12px;font:600 15px/1 inherit;cursor:pointer}.k12b .sw{margin-top:10px;text-align:center;font-size:12.5px;color:#14457a}.k12b .sw a{color:#a8201d;font-weight:600;cursor:pointer;text-decoration:none}'
 +'.k12b .x{position:absolute}.k12e{font-size:12.5px;color:#a8201d;background:#fff6f5;border-left:3px solid #a8201d;border-radius:6px;padding:7px 10px;margin-top:10px;display:none}'
 +'@keyframes k12f{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}'
 +'@media(max-width:640px){.k12u button{padding:5px 8px;font-size:12px}}';
function style(){if(root.__k12css)return;root.__k12css=1;var s=document.createElement('style');s.textContent=css;document.head.appendChild(s)}
function nav(){if(/你的服务器地址/.test(K12_API))return;var bar=document.querySelector('.snav');if(!bar||bar.querySelector('.k12u'))return;var u=user();
 var d=document.createElement('div');d.className='k12u';
 d.innerHTML=u?'<span style="font-size:13px;color:#14457a;font-weight:600">'+esc(u.username)+(u.role==='admin'?' · 管理员':'')+'</span><button data-a="out">退出</button>':'<button data-a="login">登录</button><button class="pri" data-a="reg">注册</button>';
 bar.appendChild(d);
 d.onclick=function(e){var b=e.target.closest('button');if(!b)return;var a=b.getAttribute('data-a');if(a==='out')out();else modal(a==='reg')}
}
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')}
function close(){var m=document.querySelector('.k12m');if(m)m.remove()}
function modal(reg){
 close();style();var m=document.createElement('div');m.className='k12m';
 m.innerHTML='<div class="k12b"><h3>'+(reg?'注册账号':'登录')+'</h3><p>'+(reg?'注册后做题记录可在多台设备间同步':'用注册时的账号和密码登录')+'</p>'
 +'<label>账号</label><input id="k12u" autocomplete="username" placeholder="2–20 个字符，可用中文">'
 +(reg?'<label>邮箱（可选，用于找回密码）</label><input id="k12e" type="email" placeholder="选填">':'')
 +'<label>密码</label><input id="k12p" type="password" autocomplete="'+(reg?'new-password':'current-password')+'" placeholder="'+(reg?'至少 8 位':'')+'">'
 +'<div class="k12e" id="k12err"></div><button class="go" id="k12go">'+(reg?'注册并登录':'登录')+'</button>'
 +'<div class="sw">'+(reg?'已有账号？<a data-s="1">去登录</a>':'还没账号？<a data-s="1">去注册</a>')+'</div></div>';
 document.body.appendChild(m);
 m.onclick=function(e){if(e.target===m)close();var a=e.target.closest('[data-s]');if(a){close();modal(!reg)}};
 m.querySelector('#k12go').onclick=function(){var u=m.querySelector('#k12u').value.trim(),p=m.querySelector('#k12p').value,e=m.querySelector('#k12err');
  var d={username:u,password:p};if(reg)d.email=m.querySelector('#k12e').value.trim();
  api(reg?'register':'login','POST',d).then(function(j){if(!j.ok){e.textContent=j.error||'操作失败';e.style.display='';return}
   try{localStorage.setItem(TKEY,j.token);localStorage.setItem(UKEY,JSON.stringify(j.user))}catch(x){}
   close();nav();sync()}).catch(function(){e.textContent='无法连接服务器，请稍后再试';e.style.display=''})};
 setTimeout(function(){m.querySelector('#k12u').focus()},50)
}
function out(){api('logout','POST').catch(function(){});try{localStorage.removeItem(TKEY);localStorage.removeItem(UKEY)}catch(e){};var b=document.querySelector('.k12u');if(b)b.remove();nav()}
function hist(){try{return JSON.parse(localStorage.getItem('zt_hist')||'[]')}catch(e){return[]}}
function saveHist(h){try{localStorage.setItem('zt_hist',JSON.stringify(h.slice(-300)))}catch(e){}}
/* 记录同步：取本机与服务器并集（按时间戳 t 去重），再写回两边 */
function sync(){if(!tk())return;api('sync_pull').then(function(j){if(!j.ok)return;var remote=j.records||[],local=hist(),seen={},all=[];
 local.concat(remote).forEach(function(r){var k=String(r.t)+'|'+r.s+'|'+r.y+(r.v||'');if(!seen[k]){seen[k]=1;all.push(r)}});
 all.sort(function(a,b){return (a.t||0)-(b.t||0)});saveHist(all);
 if(all.length!==remote.length)return api('sync_push','POST',{records:all.slice(-300)}).catch(function(){})
}).catch(function(){})}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){nav();if(tk())api('me').then(function(j){if(!j.ok){try{localStorage.removeItem(TKEY);localStorage.removeItem(UKEY)}catch(e){};nav()}else sync()}).catch(function(){})});
else{nav()}
/* 让其他脚本在交卷后触发同步：window.K12SYNC && window.K12SYNC() */
root.K12SYNC=sync;
root.addEventListener('load',function(){nav();setTimeout(nav,1500)});
})(window);
