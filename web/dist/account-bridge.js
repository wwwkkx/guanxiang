/* Navigation plus cross-tab session refresh; never cache a readable session secret. */
try{localStorage.removeItem('guanxiang_token');}catch{}
const accountHeader=document.querySelector('header');
const accountLink=accountHeader.querySelector('a.account-entry, a[href="/account.html"]')||document.createElement('a');accountLink.href='/account.html';accountLink.classList.add('account-entry');accountLink.textContent=window.gxAccountState?.loggedIn?'账号中心':'登录 / 注册';if(!accountLink.isConnected)accountHeader.appendChild(accountLink);
window.addEventListener('gx-account-state',e=>accountLink.textContent=e.detail?.loggedIn?'账号中心':'登录 / 注册');
window.addEventListener('focus',aiRefreshSession);
window.addEventListener('storage',e=>{if(e.key==='gx-account-change'){aiClearSession('账号状态已变化，正在检查…');aiRefreshSession();}});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)aiRefreshSession();});
aiRefreshSession();
