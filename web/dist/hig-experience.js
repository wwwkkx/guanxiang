/* Progressive disclosure on the established calculation/authentication stack. */
(function(){
 'use strict';
 const by=id=>document.getElementById(id),result=by('result'),reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 const icon=(path)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
 const gear=icon('<path d="m9 3-.6 2.1-2 .9-2-.5-2 3.4L4 10.5v2.4l-1.6 1.6 2 3.5 2-.5 2 .9L9 21h4l.7-2.6 2-.9 2 .5 2-3.5-1.7-1.6v-2.4l1.7-1.6-2-3.4-2 .5-2-.9L13 3Z"/><circle cx="11" cy="12" r="3"/>');
 const feature=document.createElement('section');feature.className='gx-before-preview';feature.setAttribute('aria-label','排盘后可以了解');
 feature.innerHTML=[['<circle cx="12" cy="12" r="8"/><path d="M12 6v6l4 2"/>','校正出生时空','对照钟表时刻、真太阳时与出生地节候。'],['<path d="m12 3 8 6-3 10H7L4 9Z M12 3v16M4 9l13 10M20 9 7 19"/>','看见结构变化','先看五行总览，再逐步探索所选时段。'],['<path d="M4 4h6l2 2 2-2h6v15h-6l-2 2-2-2H4Z M12 6v15"/>','每一步有据可循','展开规则与出处，分清计算、解释和边界。']].map(([path,title,text])=>'<article>'+icon(path)+'<h3>'+title+'</h3><p>'+text+'</p></article>').join('');
 document.querySelector('.workspace').after(feature);
 const sample=document.createElement('button');sample.type='button';sample.id='gx-load-example';sample.className='gx-example-button';sample.textContent='体验示例命盘';
 document.querySelector('.paper-head').append(sample);
 sample.onclick=async()=>{if(sample.disabled)return;sample.disabled=true;sample.textContent='正在展开示例…';try{by('form-error').hidden=true;await calculate(GX_EXAMPLE_BIRTH,{example:true});}catch(error){birthError(error.message);}finally{sample.disabled=false;sample.textContent='体验示例命盘';}};

 // Native dialogs own focus trapping, Escape and background inertness. No React
 // component library or custom div-based modal is introduced into this site.
 function makeDialog(id,title,description){
  const dialog=document.createElement('dialog');dialog.id=id;dialog.className='gx-sheet';dialog.setAttribute('aria-labelledby',id+'-title');
  dialog.innerHTML='<div class="gx-sheet-heading"><div><h2 id="'+id+'-title">'+title+'</h2><p>'+description+'</p></div><button class="gx-sheet-close" type="button" aria-label="关闭'+title+'">'+icon('<path d="m6 6 12 12M6 18 18 6"/>')+'</button></div><div class="gx-sheet-content"></div>';
  document.body.append(dialog);let opener;
  const close=()=>dialog.close();dialog.querySelector('.gx-sheet-close').onclick=close;
  dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)close();}});
  dialog.addEventListener('close',()=>{document.body.classList.remove('gx-sheet-open');opener?.focus({preventScroll:true});});
  return {dialog,body:dialog.querySelector('.gx-sheet-content'),open(trigger,event){if(dialog.open)return;opener=trigger;dialog.showModal();document.body.classList.add('gx-sheet-open');if(!reduced()&&event?.detail){dialog.animate([{opacity:0,transform:'translateX(24px)'},{opacity:1,transform:'translateX(0)'}],{duration:250,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});}}};
 }
 const settings=makeDialog('gx-settings-sheet','排盘口径与神煞','按你的阅读习惯调整，保存后应用到当前命盘。');
 const settingsNode=by('bw-settings');settings.body.classList.add('bw-tools');settingsNode.open=true;settings.body.append(settingsNode);
 settingsNode.querySelector(':scope > summary').hidden=true;
 const starHint=settingsNode.querySelector('details > p');if(starHint)starHint.textContent='选择想显示的辅助标签。关闭只隐藏标签，不改变格局与五行权重。';
 const settingsActions=document.createElement('div');settingsActions.className='gx-settings-footer';
 const settingsStatus=document.createElement('p');settingsStatus.className='gx-settings-status';settingsStatus.setAttribute('role','status');
 settingsStatus.textContent='设置仅保存在当前浏览器。';
 const settingsButtons=document.createElement('div');settingsButtons.className='gx-settings-actions';
 by('bw-settings-save').textContent='保存并应用';
 settingsButtons.append(by('bw-settings-reset'),by('bw-settings-save'));
 settingsActions.append(settingsStatus,settingsButtons);settings.dialog.append(settingsActions);
 settingsNode.addEventListener('change',()=>{by('bw-star-count').textContent='已开启 '+settingsNode.querySelectorAll('[data-bw-star]:checked').length+'/'+birthStarNames.length+' 项';settingsStatus.textContent='有未保存的调整，点击「保存并应用」后生效。';});
 const settingsButton=by('bw-settings-open');
 function countSettings(){settingsButton.innerHTML=gear+'<span>排盘设置 <small>已启 '+(birthStarNames.length-birthSettings.disabledStars.length)+' 项</small></span>';settingsButton.setAttribute('aria-haspopup','dialog');settingsButton.setAttribute('aria-controls','gx-settings-sheet');}
 countSettings();settingsButton.onclick=event=>{bwFillSettings();settingsStatus.textContent='设置仅保存在当前浏览器。';settings.open(settingsButton,event);};
 for(const id of ['bw-settings-save','bw-settings-reset']){const button=by(id),prior=button.onclick;button.onclick=event=>{prior(event);countSettings();if(id==='bw-settings-save')settings.dialog.close();else settingsStatus.textContent='已恢复并应用默认设置，没有删除档案。';};}
 const tools=document.querySelector('section.bw-tools');tools.classList.add('gx-result-tools');
 tools.querySelector(':scope > h2').textContent='你的命盘';tools.querySelector(':scope > p').textContent='查看或保存档案，也可以调整排盘设置。';
 const profiles=makeDialog('gx-profiles-sheet','我的生辰档案','主动载入时，将按已同意的协议处理所选出生资料并查询历史气象。');
 profiles.body.classList.add('bw-tools');const profileDetails=by('bw-profiles');profileDetails.open=true;profileDetails.querySelector(':scope > summary').hidden=true;profiles.body.append(profileDetails);
 const profileLegal=document.createElement('p');profileLegal.innerHTML='协议有更新。<a href="/account.html">到账号中心确认最新协议</a>后，可直接载入已保存档案。';profiles.body.prepend(profileLegal);
 const profileStatus=document.createElement('p');profileStatus.setAttribute('role','status');profileStatus.className='gx-profile-status';profiles.body.prepend(profileStatus);
 new MutationObserver(()=>{profileStatus.textContent=by('bw-notice').textContent;}).observe(by('bw-notice'),{childList:true,subtree:true,characterData:true});
 const profileEntry=document.createElement('button');profileEntry.type='button';profileEntry.className='gx-example-button';profileEntry.id='gx-profiles-before-chart';profileEntry.textContent='从我的档案载入';document.querySelector('.paper-head').append(profileEntry);
 const profileButton=by('bw-profiles-open'),openProfiles=event=>{profileLegal.hidden=window.gxAccountState?.user?.legalCurrent!==false;profileStatus.textContent='';profiles.open(event.currentTarget,event);bwLoadProfiles();};profileButton.onclick=openProfiles;profileEntry.onclick=openProfiles;
 const syncProfileAccess=()=>{profileEntry.hidden=window.gxAccountState?.loggedIn!==true;by('bw-profile-save').disabled=!bwCurrent||window.gxAccountState?.loggedIn!==true;};window.addEventListener('gx-account-state',syncProfileAccess);syncProfileAccess();
 const mini=document.querySelector('.mini-sky');if(mini)by('spacetime').append(mini);

 const groups=[{key:'overview',label:'命局总览',short:'总览',tabs:['overview','reading-guide','structure']},{key:'space',label:'时空与干支',short:'时空',tabs:['spacetime','calendar','fortune']},{key:'evidence',label:'推演溯源',short:'溯源',tabs:['evidence']},{key:'journal',label:'现实观察簿',short:'观察',tabs:['journal-page']}];
 const legacy=result.querySelector(':scope > .tabs'),nav=document.createElement('nav');nav.id='gx-result-groups';nav.className='gx-result-groups';nav.setAttribute('aria-label','解读分组');
 nav.innerHTML=groups.map(g=>'<button type="button" data-gx-group="'+g.key+'" aria-label="'+g.label+'" aria-pressed="false"><span class="gx-group-full">'+g.label+'</span><span class="gx-group-short" aria-hidden="true">'+g.short+'</span></button>').join('');legacy.before(nav);legacy.classList.add('gx-subnav');legacy.setAttribute('aria-label','当前分组的内容');
 const remembered={};let syncing=false;
 function syncNavigation(){
  if(syncing)return;syncing=true;
  const active=legacy.querySelector('.tab.active')?.dataset.tab||'overview',group=groups.find(g=>g.tabs.includes(active));
  if(group){remembered[group.key]=active;nav.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.gxGroup===group.key)));legacy.hidden=group.tabs.length===1;}
  legacy.querySelectorAll('.tab').forEach(button=>{
   const id=button.dataset.tab;button.hidden=!group?.tabs.includes(id);
   button.setAttribute('aria-pressed',String(button.classList.contains('active')));
  });
  syncing=false;
 }
 legacy.addEventListener('click',event=>{if(event.target.closest('.tab'))syncNavigation();});
 nav.querySelectorAll('button').forEach(button=>button.onclick=()=>{const group=groups.find(g=>g.key===button.dataset.gxGroup),tab=remembered[group.key]||group.tabs[0];legacy.querySelector('[data-tab="'+tab+'"]')?.click();syncNavigation();});
 nav.addEventListener('keydown',event=>{const buttons=[...nav.children],index=buttons.indexOf(document.activeElement),next=event.key==='ArrowRight'?(index+1)%buttons.length:event.key==='ArrowLeft'?(index-1+buttons.length)%buttons.length:event.key==='Home'?0:event.key==='End'?buttons.length-1:null;if(next!==null){event.preventDefault();buttons[next].click();buttons[next].focus();}});
 syncNavigation();
 // No placeholder, preview or subscription entry for a postponed feature.
 const originalAi=legacy.querySelector('[data-tab="ai-reading"]');
 if(originalAi){originalAi.hidden=true;originalAi.setAttribute('aria-hidden','true');}

 // Native searchable datalist, canonical IANA values retained for historic DST.
 const zone=by('tz'),zoneList=document.createElement('datalist');zoneList.id='gx-timezone-options';zone.setAttribute('list',zoneList.id);zone.setAttribute('placeholder','搜索城市，或选择时区');zone.setAttribute('autocomplete','off');zone.setAttribute('aria-describedby','manual-location-help gx-timezone-help');
 const zoneNames={'Asia/Shanghai':'中国标准时间 · 北京 / 上海','Asia/Hong_Kong':'中国香港','Asia/Macau':'中国澳门','Asia/Taipei':'中国台湾 · 台北','Asia/Tokyo':'日本 · 东京','Asia/Seoul':'韩国 · 首尔','Asia/Singapore':'新加坡','Europe/London':'英国 · 伦敦','Europe/Paris':'法国 · 巴黎','America/New_York':'美国 · 纽约','America/Los_Angeles':'美国 · 洛杉矶','America/Chicago':'美国 · 芝加哥','Australia/Sydney':'澳大利亚 · 悉尼','Pacific/Auckland':'新西兰 · 奥克兰','Asia/Kolkata':'印度 · 加尔各答','Asia/Kathmandu':'尼泊尔 · 加德满都','UTC':'协调世界时'};
 let zoneData=[];
 function fillZones(){
  const all=[...new Set([...Object.keys(zoneNames),...(Intl.supportedValuesOf?.('timeZone')||[])])],rawDate=normalizeBirthDate(by('date').value),date=rawDate?new Date(rawDate+'T12:00:00Z'):new Date();
  zoneData=all.map(value=>{let offset='';try{const raw=new Intl.DateTimeFormat('en',{timeZone:value,timeZoneName:'shortOffset'}).formatToParts(date).find(p=>p.type==='timeZoneName').value,match=raw.match(/GMT([+-])(\d+)(?::(\d+))?/);offset=match?'UTC'+match[1]+match[2].padStart(2,'0')+':'+(match[3]||'00'):'UTC+00:00';}catch{}return {value,label:offset+' · '+(zoneNames[value]||value.replaceAll('_',' '))};});
  zoneList.replaceChildren(...zoneData.map(item=>{const option=document.createElement('option');option.value=item.value;option.label=item.label;return option;}));
 }
 const zoneHelp=document.createElement('small');zoneHelp.id='gx-timezone-help';zoneHelp.textContent='可用城市中文名搜索建议项。偏移是所填日期的参考值；历史夏令时按实际出生时刻与时区规则计算。';zone.closest('details').append(zoneHelp,zoneList);zone.addEventListener('focus',fillZones);fillZones();
 // Also accept friendly Chinese names without requiring an IANA spelling.
 const resolveZone=()=>{const value=zone.value.trim();if(!value)return;const exact=zoneData.filter(item=>item.value===value||zoneNames[item.value]===value||item.label===value);if(exact.length===1)zone.value=exact[0].value;else{const aliases={'北京':'Asia/Shanghai','上海':'Asia/Shanghai','中国':'Asia/Shanghai','中国标准时间':'Asia/Shanghai','香港':'Asia/Hong_Kong','澳门':'Asia/Macau','台北':'Asia/Taipei','东京':'Asia/Tokyo','纽约':'America/New_York','洛杉矶':'America/Los_Angeles','伦敦':'Europe/London','巴黎':'Europe/Paris','悉尼':'Australia/Sydney'};if(aliases[value])zone.value=aliases[value];}};
 zone.addEventListener('change',resolveZone);zone.addEventListener('blur',resolveZone);by('birth-form').addEventListener('submit',resolveZone,true);

 const priorRender=render;let previousIdentity='';
 render=function(d,ch,w,temp){
  const identity=JSON.stringify([d.date,d.time,d.lat,d.lon,d.timezone,d.gender]),fresh=previousIdentity!==identity;
  const answer=priorRender(d,ch,w,temp);previousIdentity=identity;document.body.classList.add('gx-has-chart');if(profiles.dialog.open)profiles.dialog.close();syncProfileAccess();
  document.querySelector('.result-title').after(tools);syncNavigation();countSettings();window.gxRenderedBirthDate=d.date;updateSeasonPreview();
  document.querySelectorAll('.pillar > strong').forEach(node=>{const text=node.textContent.trim();if([...text].length===2)node.replaceChildren(...[...text].map(char=>{const cell=document.createElement('span');cell.textContent=char;return cell;}));});
  let banner=by('gx-example-banner');if(!banner){banner=document.createElement('aside');banner.id='gx-example-banner';banner.className='gx-example-banner';result.prepend(banner);}
  banner.hidden=window.gxBirthContext?.example!==true;banner.textContent='这是公开的虚构示例，不对应真实个人，也没有替你填写、保存或同意任何个人资料。';
  if(fresh&&!window.gxKeepReadingPosition){result.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});if(!reduced()&&!window.gxKeyboardAction)result.animate([{opacity:.3,transform:'translateY(8px)'},{opacity:1,transform:'translateY(0)'}],{duration:250,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});}
  return answer;
 };
 document.addEventListener('keydown',()=>window.gxKeyboardAction=true);document.addEventListener('pointerdown',()=>window.gxKeyboardAction=false);
})();
