/* Shared public navigation. No readable credentials or personal records stored. */
(function(){
 'use strict';
 const header=document.querySelector('header')||document.querySelector('body.legal-page main > nav');
 let account=header?.querySelector('a.account-entry,a[href="/account.html"]');
 if(header&&!account){account=document.createElement('a');account.href='/account.html';account.className='account-entry';header.append(account);}
 const paint=loggedIn=>{if(!account)return;account.textContent=loggedIn?'账号中心':'登录 / 注册';account.setAttribute('aria-label',loggedIn?'打开账号中心':'登录或注册观象账号');};
 const member=document.getElementById('session');
 if(member){paint(window.gxAccountState?.loggedIn===true);window.addEventListener('gx-account-state',e=>paint(e.detail?.loggedIn===true));}
 else if(window.gxAccountState){paint(window.gxAccountState.loggedIn);window.addEventListener('gx-account-state',e=>paint(e.detail?.loggedIn===true));}
 else{paint(false);let revision=0;const sync=async()=>{const ticket=++revision;try{const response=await fetch('/api/users/me',{credentials:'same-origin',cache:'no-store'});if(ticket!==revision)return;if(response.status===401)paint(false);else if(response.ok)paint(true);}catch{/* Network loss does not prove an existing session was revoked. */}};sync();window.addEventListener('focus',sync);window.addEventListener('storage',e=>{if(e.key==='gx-account-change')sync();});}
 document.querySelectorAll('footer:not(.editorial-reading-footer)').forEach(footer=>{if(footer.closest('#result')||footer.querySelector('a[href^="mailto:"]'))return;const link=document.createElement('a');link.href='mailto:bot_ares@163.com';link.className='gx-contact-email';link.textContent='联系邮箱：bot_ares@163.com';if(getComputedStyle(footer).display!=='flex'){const sep=document.createElement('span');sep.className='gx-sep';sep.setAttribute('aria-hidden','true');sep.textContent=' · ';footer.append(sep);}footer.append(link);});
 const info=document.getElementById('gx-location-info');if(info){document.addEventListener('click',e=>{if(!info.contains(e.target))info.open=false;});info.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();info.open=false;info.querySelector('summary').focus();}});}
 const openTechnical=()=>{if(location.hash==='#gx-technical-notes'){const note=document.getElementById('gx-technical-notes');if(note)note.open=true;}};window.addEventListener('hashchange',openTechnical);openTechnical();
})();
