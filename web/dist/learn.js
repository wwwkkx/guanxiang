(function(){
 'use strict';
 const $=id=>document.getElementById(id),esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const categories={tenGods:'十神',shenSha:'神煞',patterns:'格局'},aliases={'桃花':'桃花（咸池）','亡神':'亡神劫煞','劫煞':'亡神劫煞'};
 const implementedStars=['天乙贵人','太极贵人','文昌贵人','国印贵人','月德贵人','德秀贵人','驿马','劫煞','亡神','红鸾','红艳','元辰','阴差阳错','禄神','羊刃','桃花','华盖','将星','天喜'];
 let epoch=0,pendingKey='',pendingLoad=null;
 const text=(...values)=>values.find(value=>typeof value==='string'&&value.trim())||'';
 function keys(kind){return kind==='shenSha'?[...new Set([...implementedStars,...GuanxiangEditorial.catalogs.shenSha])]:GuanxiangEditorial.catalogs[kind]||[];}
 function populate(kind,selected){$('learn-key').replaceChildren(...keys(kind).map(key=>{const option=document.createElement('option');option.value=key;option.textContent=key;return option;}));if(keys(kind).includes(selected))$('learn-key').value=selected;directory();}
 /* Concept directory + filter + previous/next (20261016-ui-1). Public catalogue only. */
 const dir=document.createElement('section');dir.className='gx-learn-directory';dir.setAttribute('aria-label','概念目录');
 dir.innerHTML='<div class="gx-learn-dir-head"><label for="learn-filter">在本分类中查找</label><input id="learn-filter" type="search" autocomplete="off" spellcheck="false" placeholder="输入概念名，例如 正官、驿马、食神"><small id="learn-count" aria-live="polite"></small></div><div class="gx-learn-chips" id="learn-chips"></div>';
 document.querySelector('.gx-learn-toolbar').after(dir);
 function directory(){const kind=$('learn-kind').value,current=$('learn-key').value,q=($('learn-filter')?.value||'').trim(),list=keys(kind),shown=list.filter(key=>!q||key.includes(q));
  $('learn-chips').replaceChildren(...shown.map(key=>{const b=document.createElement('button');b.type='button';b.textContent=key;b.dataset.key=key;if(key===current)b.setAttribute('aria-current','true');return b;}));
  $('learn-count').textContent=q?('找到 '+shown.length+' 个'):('共 '+list.length+' 个'+categories[kind]+'概念');
  if(!shown.length){const empty=document.createElement('p');empty.className='gx-learn-empty';empty.textContent='没有找到「'+q+'」。可以换个写法，或切换上方分类。';$('learn-chips').append(empty);}}
 function go(key){if(!key||key===$('learn-key').value)return;$('learn-key').value=key;directory();load().then(()=>{$('learn-title').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});});}
 dir.addEventListener('click',e=>{const b=e.target.closest('button[data-key]');if(b)go(b.dataset.key);});
 dir.addEventListener('input',e=>{if(e.target.id==='learn-filter')directory();});
 dir.addEventListener('keydown',e=>{if(e.target.id==='learn-filter'&&e.key==='Enter'){e.preventDefault();const first=$('learn-chips').querySelector('button[data-key]');if(first)go(first.dataset.key);}});
 function pager(kind,key){const list=keys(kind),i=list.indexOf(key);if(i<0||list.length<2)return '';const prev=list[(i-1+list.length)%list.length],next=list[(i+1)%list.length];
  return '<nav class="gx-learn-pager" aria-label="相邻概念"><a href="'+esc(canonical(kind,prev).pathname+canonical(kind,prev).search)+'" data-key="'+esc(prev)+'"><small>上一篇</small><span>← '+esc(prev)+'</span></a><a href="'+esc(canonical(kind,next).pathname+canonical(kind,next).search)+'" data-key="'+esc(next)+'"><small>下一篇</small><span>'+esc(next)+' →</span></a></nav>';}
 $('learn-article').addEventListener('click',e=>{const a=e.target.closest('.gx-learn-pager a[data-key]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey)return;e.preventDefault();go(a.dataset.key);});
 function canonical(kind,key){const url=new URL(location.href);url.search='';url.hash='';url.searchParams.set('kind',kind);url.searchParams.set('key',key);return url;}
 function section(title,body,cls=''){const m=/^(\d+)\s*·\s*(.*)$/.exec(title);const head=m?'<span class="gx-num">'+esc(m[1])+'</span>'+esc(m[2]):esc(title);return '<section><h2>'+head+'</h2><p class="'+cls+'">'+esc(body)+'</p></section>';}
 function status(message,state){
  $('learn-status').replaceChildren();$('learn-status').dataset.state=state;
  const label=document.createElement('span');label.textContent=message;$('learn-status').append(label);
 }
 function load(){
  const id=$('learn-kind').value+'\0'+$('learn-key').value;
  if(pendingLoad&&id===pendingKey)return pendingLoad;
  pendingKey=id;
  const task=loadArticle();pendingLoad=task;
  task.finally(()=>{if(task===pendingLoad){pendingLoad=null;pendingKey='';}});return task;
 }
 async function loadArticle(){
  const ticket=++epoch,kind=$('learn-kind').value,key=$('learn-key').value;
  history.replaceState(null,'',canonical(kind,key));$('learn-title').textContent=key+' · '+categories[kind];document.title=key+' · 观象小课堂';
  status('正在加载本篇内容…','loading');$('learn-article').setAttribute('aria-busy','true');$('learn-article').replaceChildren();
  const busy=document.createElement('button');busy.type='button';busy.id='learn-retry';busy.disabled=true;busy.setAttribute('aria-busy','true');busy.textContent='正在加载…';$('learn-status').append(busy);
  const policy=window.GuanxiangEditorialPolicy,lookup=kind==='shenSha'?(aliases[key]||key):key;
  try{
   if(GuanxiangEditorial.catalogs[kind].includes(lookup))await GuanxiangEditorial.ensure(kind,[lookup]);
   if(ticket!==epoch)return;
   const entry=GX_EDITORIAL_COPY[kind]?.[lookup]||{},god=policy?.tenGods?.[key],star=policy?.starData?.[key]||policy?.starData?.[lookup],schema=entry.reading||entry.schema||entry;
   const definition=text(god?.definition,star?.definition,Array.isArray(star)?star[0]:'',schema.definition,entry.plainDefinition,entry.plainMeaning,entry.formationConditions,entry.structure,'这是传统查表体系中的辅助标签。名称本身不是性格、能力或现实经历的证明。');
   const metaphor=text(god?.metaphor,star?.metaphor,schema.metaphor,entry.lifeExample,entry.scope,'可以把它看成书里的一个索引：先找到查法对应的结构，再决定是否有必要继续阅读，而不是把索引当成结果。');
   const supported=text(schema.conditions?.[0]?.when&&schema.conditions[0].when+'，'+schema.conditions[0].text,schema.favorable,entry.wellUsed,entry.favorableConditions,entry.usefulWhen,'若查法与实际干支对应，且相关结构有接应，可以把这条线索作为自我观察的问题；仍须用真实记录核对。');
   const limited=text(schema.conditions?.[1]?.when&&schema.conditions[1].when+'，'+schema.conditions[1].text,schema.adverse,entry.failureConditions,entry.discountWhen,entry.notApplicable,'若取法不同、接应不足或现实经历不符，就降低这条线索的解释优先级，不为了符合标签而勉强解释自己。');
   const label=typeof god?.tag==='string'?god.tag:god?.tag?.label||policy?.starTags?.[key]?.label||star?.tag?.label||'条件观察';
   $('learn-article').innerHTML='<span class="learn-tag">'+esc(label)+'</span>'+section('01 · 定义',definition,'learn-definition')+section('02 · 用一个场景理解',metaphor)+section('03 · 分情况看','条件到位：'+supported)+section('04 · 什么时候不套用','条件不足或现实不符：'+limited)+section('05 · 放到你的情况，先核对什么','这是一篇公开概念小课堂，没有读取你的生日或命盘。回到排盘页，分别核对这个符号出现的位置、采用的查法与接应条件。没有个人资料，不能在这里断定你属于哪种表现。')+pager(kind,key);
   status((GuanxiangEditorial.articleSource?.(kind,lookup)==='cache'?'本篇已从本机缓存加载。':'本篇已加载。')+'可单独分享此概念页，不含个人出生资料。','success');
  }catch(error){
   if(ticket!==epoch)return;
   const message=String(error.message||'请稍后重试').trim().replace(/[。.!！?？\s]+$/u,'');
   status('本篇暂未加载：'+message+'。'+(navigator.onLine===false?'若尚未阅读过本篇，请联网后重试。':''),'error');
   const retry=document.createElement('button');retry.type='button';retry.id='learn-retry';retry.textContent='重试本篇';retry.onclick=()=>{if(retry.disabled)return;retry.disabled=true;load();};$('learn-status').append(retry);
  }finally{if(ticket===epoch)$('learn-article').setAttribute('aria-busy','false');}
 }
 const query=new URL(location.href).searchParams,kind=Object.hasOwn(categories,query.get('kind'))?query.get('kind'):'tenGods';
 $('learn-kind').value=kind;populate(kind,query.get('key'));$('learn-kind').onchange=()=>{if($('learn-filter'))$('learn-filter').value='';populate($('learn-kind').value);load();};$('learn-key').onchange=()=>{directory();load();};
 $('learn-share').onclick=async()=>{try{await navigator.clipboard.writeText(canonical($('learn-kind').value,$('learn-key').value).href);$('learn-status').textContent='已复制本篇链接，不包含个人出生资料。';}catch{$('learn-status').textContent='无法自动复制，请复制浏览器地址栏中的本篇链接。';}};
 GuanxiangEditorial.ready.then(load).catch(error=>{$('learn-status').textContent='小课堂目录暂不可用：'+error.message;});
})();
