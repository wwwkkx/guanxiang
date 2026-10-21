/* Reorganize existing, server-authenticated account actions; no auth migration. */
(function(){
 'use strict';const get=id=>document.getElementById(id),session=get('session');
 const layout=document.createElement('div');layout.className='gx-account-layout';const nav=document.createElement('nav');nav.className='gx-account-nav';nav.setAttribute('aria-label','账号设置分类');
 const cards=document.querySelector('.rights'),sections=[...cards.children],names=['个人资料','安全与邮箱','导出与注销'];layout.append(nav,cards);session.append(layout);
 const priorDelete=document.querySelector('.delete-account'),deleteArea=document.createElement('section'),deleteDialog=document.createElement('dialog');deleteArea.className='delete-account';deleteDialog.className='gx-account-delete-dialog';deleteDialog.id='gx-account-delete-dialog';deleteDialog.setAttribute('aria-labelledby','gx-delete-title');
 deleteDialog.innerHTML='<h2 id="gx-delete-title">注销账号与删除数据</h2><p>请先导出需要保留的资料。注销后无法恢复活动数据库中的账号和关联记录。</p><button type="button" id="gx-delete-cancel">取消，保留账号</button>';
 [...priorDelete.children].filter(node=>node.tagName!=='SUMMARY').forEach(node=>deleteDialog.append(node));
 const deletionNote=[...deleteDialog.querySelectorAll('p')].at(-1);deletionNote.innerHTML='注销会删除活动数据库中的账号、档案、观察记录和报告，并退出所有设备。历史备份不会随之立即清除，处理方式见<a href="/privacy">隐私政策</a>。';
 sections[2].querySelector('p').textContent='下载账号资料、档案、观察记录与报告。文件含个人信息，请妥善保管。';
 priorDelete.replaceWith(deleteArea);const open=document.createElement('button');open.type='button';open.textContent='了解注销与删除';open.id='gx-delete-open';open.setAttribute('aria-haspopup','dialog');deleteArea.append(open);sections[2].append(deleteArea);document.body.append(deleteDialog);
 const clearDelete=()=>{get('delete-email').value='';get('delete-password').value='';},closeDelete=()=>{clearDelete();deleteDialog.close();};
 deleteDialog.addEventListener('cancel',clearDelete);deleteDialog.addEventListener('close',()=>{clearDelete();if(!session.hidden)open.focus();});open.onclick=()=>deleteDialog.showModal();get('gx-delete-cancel').onclick=closeDelete;
 function choose(index){sections.forEach((section,i)=>section.hidden=i!==index);nav.querySelectorAll('button').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));}
 names.forEach((name,index)=>{const button=document.createElement('button');button.type='button';button.textContent=name;button.onclick=()=>choose(index);nav.append(button);});choose(0);
 const refresh=()=>{session.inert=session.hidden;get('auth-view').inert=get('auth-view').hidden;if(session.hidden&&deleteDialog.open)closeDelete();};
 new MutationObserver(refresh).observe(session,{attributes:true,attributeFilter:['hidden']});new MutationObserver(refresh).observe(get('auth-view'),{attributes:true,attributeFilter:['hidden']});refresh();
})();
