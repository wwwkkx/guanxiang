const el=id=>document.getElementById(id),params=new URLSearchParams(location.hash.slice(1));
let token=params.get('token')||'',action='login',verificationRequired=true,legalVersion='',accountBusy=false,sessionRequest=0,currentEmail='';
history.replaceState(null,'',location.pathname);
function notifyAccountChange(){try{localStorage.removeItem('guanxiang_token');localStorage.setItem('gx-account-change',String(Date.now()));}catch{}}
function message(value){el('status').textContent=value;}
function clearAccountErrors(form){form.querySelectorAll('.account-input-error').forEach(n=>n.remove());form.querySelectorAll('[aria-invalid]').forEach(n=>{n.removeAttribute('aria-invalid');const ids=(n.getAttribute('aria-describedby')||'').split(' ').filter(id=>id&&id!==n.id+'-error');if(ids.length)n.setAttribute('aria-describedby',ids.join(' '));else n.removeAttribute('aria-describedby');});}
function validateAccountForm(form){
 clearAccountErrors(form);const invalid=[];
 for(const input of form.elements){if(input.disabled||!input.willValidate||input.closest('[hidden]'))continue;let text='';const name=input.closest('label')?.childNodes[0]?.textContent?.trim()||'此项';
  if(input.required&&(input.type==='checkbox'?!input.checked:!input.value))text=input.type==='checkbox'?'请主动勾选同意这份协议。':'请填写'+name+'。';
  else if(input.type==='email'&&input.value&&input.validity.typeMismatch)text='请填写有效邮箱，例如 name@example.com。';
  else if(input.value&&input.minLength>0&&input.value.length<input.minLength)text='密码至少需要 '+input.minLength+' 位。';
  else if(input.maxLength>0&&input.value.length>input.maxLength)text=name+'最多可填写 '+input.maxLength+' 个字符。';
  else if(!input.validity.valid)text='请检查'+name+'的填写格式。';
  if(!text)continue;input.setAttribute('aria-invalid','true');const note=document.createElement('small');note.id=input.id+'-error';note.className='account-input-error';note.textContent=text;input.setAttribute('aria-describedby',[input.getAttribute('aria-describedby'),note.id].filter(Boolean).join(' '));(input.closest('.password-wrap')||input).after(note);invalid.push({input,text});
 }
 if(!invalid.length)return true;message(invalid.map(item=>item.text).join(' '));invalid[0].input.focus();return false;
}
document.querySelectorAll('form').forEach(form=>form.addEventListener('input',()=>clearAccountErrors(form)));
const titles={login:'登录观象',register:'创建观象账号','resend-verification':'重新发送验证邮件','forgot-password':'找回密码','verify-email':'验证邮箱','reset-password':'重置密码','change-password':'修改密码','confirm-email-change':'确认新邮箱'};
const submitTitles={login:'登录',register:'创建账号','resend-verification':'发送验证邮件','forgot-password':'发送重置邮件','verify-email':'完成邮箱验证','reset-password':'重置密码','change-password':'保存新密码','confirm-email-change':'确认新邮箱'};
const intros={login:'继续查看你保存的生辰档案与观察记录。',register:'一个账号，安放你的生辰档案与观察记录。','resend-verification':'输入注册邮箱，我们会重新发送验证链接。','forgot-password':'输入注册邮箱，我们会发送密码重置链接。','verify-email':'确认邮箱后，使用注册时设置的密码登录。','reset-password':'为账号设置一个新密码。','change-password':'更新密码后，其他设备将退出登录。','confirm-email-change':'确认后，你的账号将使用新邮箱登录。'};
function select(next){
 if(accountBusy)return;action=next;clearAccountErrors(el('account-form'));el('auth-view').hidden=false;el('form-title').textContent=titles[next];document.title=titles[next]+' · 观象';el('form-intro').textContent=intros[next];el('submit').textContent=submitTitles[next];message('');
 const main=['login','register'].includes(next);el('main-actions').hidden=!main;el('secondary-actions').hidden=next!=='login';el('back-to-login').hidden=main;
 const email=['login','register','resend-verification','forgot-password'].includes(next),pass=['login','register','reset-password','change-password'].includes(next),confirm=pass&&next!=='login';
 for(const [id,show]of [['email-field',email],['password-field',pass],['confirm-field',confirm],['old-field',next==='change-password'],['name-field',next==='register']]){const field=el(id);field.hidden=!show;field.querySelector('input').required=show&&id!=='name-field';}
 el('register-consent').hidden=next!=='register';for(const id of ['privacy-accepted','terms-accepted'])el(id).required=next==='register';
 el('password').value='';el('confirm-password').value='';el('old-password').value='';el('password').autocomplete=next==='login'?'current-password':'new-password';
 for(const id of ['password','confirm-password','old-password']){const input=el(id),button=document.querySelector('[data-toggle="'+id+'"]');input.type='password';button.textContent='显示';button.setAttribute('aria-label','显示'+(id==='old-password'?'当前密码':id==='confirm-password'?'确认密码':'密码'));}
 el('password-hint').hidden=next==='login'||!pass;
 el('help').textContent=next==='verify-email'?'点击下方按钮完成验证；链接不会自动生效。':next==='register'?(verificationRequired?'创建后请查收验证邮件，完成验证即可登录。':'创建后即可登录。'):next==='change-password'||next==='reset-password'?'修改成功后，所有设备需重新登录。':next==='confirm-email-change'?'确认后，所有设备需使用新邮箱重新登录。':'';
 document.querySelectorAll('[data-action]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.action===next)));
}
document.querySelectorAll('[data-action]').forEach(b=>b.onclick=()=>select(b.dataset.action));
document.querySelectorAll('[data-toggle]').forEach(button=>button.onclick=()=>{const input=el(button.dataset.toggle),show=input.type==='password';input.type=show?'text':'password';button.textContent=show?'隐藏':'显示';button.setAttribute('aria-label',(show?'隐藏':'显示')+(button.dataset.toggle==='old-password'?'当前密码':button.dataset.toggle==='confirm-password'?'确认密码':'密码'));});
el('back-to-login').onclick=()=>{select('login');if(currentEmail)refreshSession();};
el('change-password-action').onclick=()=>{el('session').hidden=true;select('change-password');};
async function request(path,method='GET',data){const r=await fetch(path,{method,credentials:'same-origin',headers:data===undefined?{}:{'Content-Type':'application/json'},...(data===undefined?{}:{body:JSON.stringify(data)})});let x;try{x=await r.json();}catch{throw Error('服务返回异常，请稍后重试');}if(!r.ok){const error=Error(x.error||'操作失败');error.status=r.status;throw error;}return x;}
const post=(route,data)=>request('/api/users/'+route,'POST',data);
function publishAccountNavigation(loggedIn){window.gxAccountState=Object.freeze({loggedIn,ready:true});window.dispatchEvent(new CustomEvent('gx-account-state',{detail:window.gxAccountState}));}
function showSession(user){el('auth-view').hidden=true;el('session').hidden=false;document.title='我的账号 · 观象';currentEmail=user.email;el('who').textContent=user.email;el('display-name').value=user.displayName??user.display_name??'';el('legal-refresh').hidden=user.legalCurrent!==false;publishAccountNavigation(true);}
async function refreshSession(){const ticket=++sessionRequest;try{const x=await request('/api/users/me');if(ticket===sessionRequest)showSession(x.user);}catch(error){if(ticket===sessionRequest){el('session').hidden=true;el('auth-view').hidden=false;if(error.status===401)publishAccountNavigation(false);}}}
el('account-form').onsubmit=async e=>{
 e.preventDefault();if(accountBusy||!validateAccountForm(e.currentTarget))return;
 if(!el('confirm-field').hidden&&el('password').value!==el('confirm-password').value)return message('两次密码不一致');
 if(action==='register'&&(!el('privacy-accepted').checked||!el('terms-accepted').checked))return message('请分别主动勾选隐私政策和用户服务协议');
 if(action==='register'&&!legalVersion)return message('协议版本尚未加载，请稍后重试');
 const current=action;accountBusy=true;sessionRequest++;el('submit').disabled=true;message('正在处理，请稍候…');
 try{const x=await post(current,{email:el('email').value,password:el('password').value,oldPassword:el('old-password').value,displayName:el('name').value,token,...(current==='register'?{privacyAccepted:el('privacy-accepted').checked,termsAccepted:el('terms-accepted').checked,legalVersion}:{})});
  if(current==='login'){notifyAccountChange();await refreshSession();}
  if(['verify-email','reset-password','change-password','confirm-email-change'].includes(current)){publishAccountNavigation(false);token='';el('session').hidden=true;notifyAccountChange();accountBusy=false;select('login');}
  if(['register','resend-verification','forgot-password'].includes(current)){accountBusy=false;select('login');}
  message(x.message||'登录成功。');el('password').value='';el('confirm-password').value='';el('old-password').value='';
 }catch(error){message(error.message);}finally{accountBusy=false;el('submit').disabled=false;}
};
el('logout').onclick=async()=>{try{sessionRequest++;await post('logout',{});notifyAccountChange();publishAccountNavigation(false);el('session').hidden=true;currentEmail='';select('login');message('已退出登录');}catch(error){message(error.message);}};
el('profile-form').onsubmit=async e=>{e.preventDefault();if(!validateAccountForm(e.currentTarget))return;try{await request('/api/users/me','PATCH',{displayName:el('display-name').value});message('称呼已更正。');notifyAccountChange();}catch(error){message(error.message);}};
el('email-change-form').onsubmit=async e=>{e.preventDefault();if(accountBusy||!validateAccountForm(e.currentTarget))return;accountBusy=true;try{const x=await post('change-email',{newEmail:el('new-email').value,password:el('email-password').value});el('email-password').value='';message(x.message||'已提交邮箱更正');if(x.message?.includes('所有设备已退出')){publishAccountNavigation(false);el('session').hidden=true;notifyAccountChange();}}catch(error){message(error.message);}finally{accountBusy=false;}};
el('export-data').onclick=async()=>{const button=el('export-data');button.disabled=true;try{const x=await request('/api/users/export');const blob=new Blob([JSON.stringify(x,null,2)],{type:'application/json;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='guanxiang-data-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);message('数据文件已开始下载，请妥善保管。');}catch(error){message(error.message);}finally{button.disabled=false;}};
el('save-consent').onclick=async()=>{if(!el('renew-privacy').checked||!el('renew-terms').checked)return message('请分别主动勾选两份最新协议');try{await post('consent',{privacyAccepted:true,termsAccepted:true,legalVersion});el('legal-refresh').hidden=true;message('最新协议同意已记录。');}catch(error){message(error.message);}};
el('delete-account').onclick=async()=>{if(accountBusy)return;if(el('delete-email').value.trim().toLowerCase()!==currentEmail.toLowerCase())return message('请输入当前账号邮箱确认');if(!el('delete-password').value)return message('请输入当前密码确认');if(!confirm('最终确认：永久注销账号，删除全部档案、观察记录和 AI 报告？活动数据库中的删除无法撤销。'))return;accountBusy=true;el('delete-account').disabled=true;sessionRequest++;try{const x=await request('/api/users/me','DELETE',{password:el('delete-password').value});notifyAccountChange();publishAccountNavigation(false);el('session').hidden=true;el('delete-email').value='';el('delete-password').value='';currentEmail='';accountBusy=false;select('login');message(x.message||'账号已注销。');}catch(error){message(error.message);}finally{accountBusy=false;el('delete-account').disabled=false;}};
select(token?(params.get('action')==='verify'?'verify-email':params.get('action')==='confirm-email-change'?'confirm-email-change':'reset-password'):'login');
request('/api/legal/config').then(x=>legalVersion=x.version).catch(()=>message('暂时无法读取协议版本，注册与更新同意不可用。'));
request('/api/users/config').then(x=>{verificationRequired=x.verificationRequired;el('mail-state').hidden=x.emailConfigured&&verificationRequired;el('mail-state').textContent=!verificationRequired?'当前注册后可直接登录。'+(!x.emailConfigured?' 找回密码邮件尚未启用，请妥善保存密码。':''):x.emailConfigured?'':'邮件服务暂不可用，注册和找回密码可能受影响。';document.querySelector('[data-action="resend-verification"]').hidden=!verificationRequired;document.querySelector('[data-action="forgot-password"]').hidden=!x.emailConfigured;if(action==='register')el('help').textContent=verificationRequired?'创建后请查收验证邮件，完成验证即可登录。':'创建后即可登录。';}).catch(()=>el('mail-state').textContent='无法连接账号服务，请稍后重试。');
if(!token)refreshSession();
