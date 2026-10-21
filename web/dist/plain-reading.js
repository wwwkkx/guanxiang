/* A locally calculated, entertainment-first reading above the intact expert view. */
(function(){
 'use strict';
 const VERSION='GX-plain-2026.10.16-elements',by=id=>document.getElementById(id),result=by('result');
 const esc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
 const COPY=window.GuanxiangPlainCopy||{},ui=(id,fallback)=>typeof COPY.ui?.[id]==='string'&&COPY.ui[id].trim()?COPY.ui[id]:fallback;
 if(!result||!window.GuanxiangPlainModel||!window.GuanxiangOverview)return;
 const identity=d=>JSON.stringify([d.date,d.time,d.timezone,+d.lat,+d.lon,String(d.gender)]);
 const paths={work:'<path d="M8 7V5h8v2M4 7h16v13H4ZM4 12c5 3 11 3 16 0M11 12h2v3h-2Z"/>',relationships:'<path d="M20 5a5 5 0 0 0-8 1 5 5 0 0 0-8-1c-3 3 0 7 8 14 8-7 11-11 8-14Z"/>',resources:'<path d="M4 7h16v13H4ZM4 7l12-4v4M15 12h5v4h-5Z"/><circle cx="17" cy="14" r=".5"/>'};
 const icon=key=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(paths[key]||paths.work)+'</svg>';
 const periodCopy={
  比肩:['找回自己的节奏','更适合把主意说清楚，独立完成一件能代表自己的事。别把每次分歧都变成输赢。'],
  劫财:['一起做，也要分清楚','合作、人际和共同投入是这一段的阅读主题。先谈各自负责什么，热情才不容易变成彼此消耗。'],
  食神:['让作品替你说话','把已经会的东西做成看得见的成果，比一直准备更有满足感。给稳定练习留一点时间。'],
  伤官:['把新点子做成新办法','看见不合理，也拿出一个更好用的版本。你的表达有锋芒，具体成果会让它更有分量。'],
  偏财:['把机会连成一条线','人和新想法容易带来灵感。先挑一条最想推进的主线，其他选择不必同时开场。'],
  正财:['把日常经营得有声有色','稳定交付、时间安排和资源收支是这一段的阅读主题。小事有秩序，心里就多一点余地。'],
  七杀:['给挑战一个清楚的出口','遇到难题时，先拆出能完成的一步。行动力值得用，但不必把所有要求都一个人扛下来。'],
  正官:['让可靠被看见','认真负责是这一段的阅读主题。把标准、边界和进度讲清楚，比默默包办更容易被理解。'],
  偏印:['给独到的想法找个出口','可以深挖一个真正好奇的问题，也给它设一个交付点。别让反复琢磨占满所有行动。'],
  正印:['把吸收的东西长成自己','学习、整理和获得支持是这一段的阅读主题。读懂之后亲手试一次，才会更踏实。']
 };
 for(const name of Object.keys(periodCopy)){const row=COPY.periods?.[name];if(Array.isArray(row))row.forEach((value,i)=>{if(i<2&&typeof value==='string'&&value.trim())periodCopy[name][i]=value;});}
 let activeKey='',view='plain',committed=null,pending=null,settingsReturn=false;
 const bar=document.createElement('div');bar.className='gx-result-view-switch';bar.id='gx-reading-view-switch';
 bar.innerHTML='<div class="gx-view-intro"><b>'+esc(ui('TY-01','先读懂自己，再慢慢看细节'))+'</b><small id="gx-plain-status" role="status"></small></div><div class="gx-view-pills" role="group" aria-label="解读方式"><button type="button" data-gx-reading-view="plain" aria-pressed="true" aria-controls="gx-plain-reading">白话速览</button><button type="button" data-gx-reading-view="professional" aria-pressed="false" aria-controls="gx-result-groups">专业解读</button></div>';
 const host=document.createElement('section');host.id='gx-plain-reading';host.className='gx-plain-reading';host.setAttribute('aria-label','你的白话命盘速览');
 function mount(){result.querySelector('.result-title').after(bar);bar.after(host);}
 function setView(next,{focus=false}={}){
  if(next==='professional'&&pending)return;
  view=next==='professional'?'professional':'plain';result.dataset.readingView=view;
  bar.querySelectorAll('[data-gx-reading-view]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.gxReadingView===view)));
  if(committed&&!pending&&committed.key===activeKey)committed.view=view;
  if(focus){const target=view==='plain'?host.querySelector('.gx-persona-title'):by('gx-result-groups');if(target){target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}}
 }
 bar.querySelectorAll('button').forEach(button=>button.onclick=()=>setView(button.dataset.gxReadingView));
 bar.querySelector('.gx-view-pills').addEventListener('keydown',event=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(event.key))return;event.preventDefault();const buttons=[...bar.querySelectorAll('button:not(:disabled)')],index=buttons.indexOf(document.activeElement),next=event.key==='Home'?0:event.key==='End'?buttons.length-1:(index+(event.key==='ArrowRight'?1:-1)+buttons.length)%buttons.length;buttons[next]?.click();buttons[next]?.focus();});
 function professional(tab='overview',target){
  if(pending)return;setView('professional');
  window.GuanxiangOverview.tab(tab,target);
 }
 function hero(model,snapshot){
  return '<article class="gx-persona-hero"><div class="gx-persona-copy"><p class="gx-plain-eyebrow">'+esc(ui('TY-03','你的命盘人设'))+'</p><h3 class="gx-persona-title" tabindex="-1">'+esc(model.archetype.title)+'</h3><p class="gx-persona-subtitle">'+esc(snapshot.dayMaster)+'日主 · '+esc(snapshot.pattern)+'</p><p class="gx-persona-lead">'+esc(model.archetype.lead)+'</p><div class="gx-persona-traits">'+model.traits.map(item=>'<span title="'+esc(item.detail)+'">'+esc(item.label)+'</span>').join('')+'</div></div><aside class="gx-persona-seal" aria-label="'+esc(snapshot.dayMaster)+'日主"><b>'+esc(snapshot.dayMaster)+'</b><small>命盘底色</small></aside><p class="gx-plain-boundary">传统命理的娱乐画像，看看哪些描述像你；不是性格测评，也不预定人生。</p></article>';
 }
 function scenes(model){
  const feature=(kind,label,item)=>'<article class="gx-plain-card gx-persona-'+kind+'">'+(item.title?'<small>'+esc(label)+'</small><h3>'+esc(item.title)+'</h3>':'<h3>'+esc(label)+'</h3>')+'<p>'+esc(item.text)+'</p></article>';
  return '<div class="gx-persona-duo">'+feature('strength',ui('TY-04','你的拿手好戏'),model.strength)+feature('friction',ui('TY-05','容易卡住的地方'),model.friction)+'</div><section class="gx-plain-scenes"><div class="gx-plain-card-head"><h3>'+esc(ui('TY-06','放进生活里，更好懂'))+'</h3></div><div class="gx-plain-scene-grid'+(model.combination?' gx-combination-scenes':'')+'">'+model.scenes.map(scene=>'<article class="gx-plain-card"><span class="gx-scene-icon">'+icon(scene.id)+'</span>'+(scene.headline?'<small>'+esc(scene.title)+'</small><h4>'+esc(scene.headline)+'</h4>':'<h4 class="gx-combined-scene-title">'+esc(scene.title)+'</h4>')+'<p>'+esc(scene.text)+'</p></article>').join('')+'</div></section>';
 }
 function elements(snapshot,model){
  const values=snapshot.elements,top=[...values].sort((a,b)=>b.percent-a.percent)[0];let sum=0;
  const fallback={木:'木的意象是生长与伸展：让好奇心有方向，也给想法落地的时间。',火:'火的意象是热度与表达：愿意发光，也记得留一点安静恢复的空间。',土:'土的意象是承接与积累：重视实在的成果，也允许自己换一种走法。',金:'金的意象是秩序与打磨：你会注意标准和质感，留一点弹性会更轻松。',水:'水的意象是流动与思考：能顺着变化找路径，也需要一个稳定的落点。'};
  const description=typeof COPY.elementDescriptions?.[top.name]==='string'?COPY.elementDescriptions[top.name]:fallback[top.name];
  const keys={木:'wood',火:'fire',土:'earth',金:'metal',水:'water'},color=name=>'var(--plain-element-'+keys[name]+')';
  const gradient=values.map(item=>{const start=sum;sum+=item.percent;return color(item.name)+' '+start+'% '+sum+'%';}).join(',');
  const object=window.GuanxiangElementArt?.markup(top.name)||'';
  return '<section class="gx-plain-card gx-plain-elements"><div class="gx-plain-card-head"><h3>'+esc(ui('TY-07','你的五行底色'))+'</h3><small>命盘结构，不是能力分</small></div><div class="gx-plain-element-visual"><div class="gx-plain-element-ring" style="--plain-ring-gradient:conic-gradient('+gradient+')" role="img" aria-label="五行权重：'+esc(values.map(item=>item.name+item.percent+'%').join('，'))+'"><div class="gx-plain-ring-core"><span class="gx-plain-element-object" data-element-art="'+esc(top.name)+'" aria-hidden="true">'+object+'</span><span class="gx-plain-element-caption"><b>'+esc(top.name)+'</b><small>'+top.percent+'% · 较显</small></span></div></div><ul class="gx-plain-element-legend" aria-label="五行比例">'+values.map(item=>'<li data-element="'+esc(item.name)+'" data-percent="'+item.percent+'" style="--plain-row-color:'+color(item.name)+'"><span class="dot" aria-hidden="true"></span><b>'+esc(item.name)+'</b><strong>'+item.percent+'%</strong><span class="gx-plain-element-track" aria-hidden="true"><span class="gx-plain-element-fill" style="width:'+item.percent+'%"></span></span></li>').join('')+'</ul></div><p class="gx-plain-section-note">'+esc(description)+'</p>'+(model?.imagery?.text?'<p class="gx-plain-day-imagery"><b>'+esc(snapshot.dayMaster)+'日主意象</b>'+esc(model.imagery.text)+'</p>':'')+'<details><summary>这张图怎么看？</summary><p>来自专业解读同一套月令、地支和藏干权重，合计100%。它不是实测能量；少见的五行不等于你缺少某种性格，也不等于必须补足。这里的底色描述是传统意象的白话联想。</p></details></section>';
 }
 function periods(snapshot){
  const selected=snapshot.selected||{},rows=[['大运',selected.decade],['流年',selected.year]].map(([kind,gz])=>{
   const weights=window.GuanxiangOverview.periodShares(bwCurrent.ch,gz),name=weights?.stemGod,copy=periodCopy[name];
   if(!copy)return '<article><small>'+kind+'</small><h4>先走好眼前这一段</h4><p>当前尚在起运前，不虚构一段大运。流年与完整时间表可以单独查看。</p></article>';
   return '<article><small>'+kind+' · '+esc(gz)+(kind==='流年'&&selected.date?' · 查询 '+esc(selected.date):'')+'</small><h4>'+esc(copy[0])+'</h4><p>'+esc(copy[1])+'</p></article>';
  }).join('');
  return '<section class="gx-plain-card gx-plain-periods"><h3>'+esc(ui('TY-08','这一阶段，读什么主题？'))+'</h3><p class="gx-plain-section-note">'+esc(ui('TY-09','按当前查询时段提炼关键词，不给人生打高低分。'))+'</p><div class="gx-plain-period-list">'+rows+'</div><button type="button" class="gx-plain-link" data-gx-plain-go="fortune" data-gx-plain-target="#bw-periods">查看完整时间线 →</button></section>';
 }
 function evidence(model,snapshot){
  return '<details class="gx-plain-evidence"><summary>'+esc(ui('TY-11','为什么这样写？展开解读依据'))+'</summary><p>画像按本盘最突出的两类十神，依主次顺序选取对应组合文案；日主意象另作白话补充。相同结构会有相近描述，它不等于对真实人格的测量。</p><ol>'+model.evidence.map(item=>'<li><b>'+esc(item.label)+' · '+esc(item.value)+'</b><p>'+esc(item.detail)+'</p></li>').join('')+'</ol><p>实际格局：'+esc(snapshot.pattern)+'。配合核对：'+esc(snapshot.formation)+'。画像名称是娱乐化表达，不替代格局判断，也不宣布格局成败。</p><button type="button" class="gx-plain-link" data-gx-plain-go="structure" data-gx-plain-target=".fate-assessment">看完整格局判断 →</button></details>';
 }
 function draw(snapshot,{preview=false}={}){
  const model=window.GuanxiangPlainModel.build(snapshot),opened=host.querySelector('.gx-plain-evidence')?.open;
  host.innerHTML=hero(model,snapshot)+scenes(model)+(preview?'<section class="gx-plain-card gx-plain-pending"><h3>'+esc(ui('TY-15','白话速览已生成'))+'</h3><p>'+esc(ui('TY-16','五行图与专业细节正在补充，你可以先读上面的内容。'))+'</p></section>':'<div class="gx-plain-grid">'+elements(snapshot,model)+periods(snapshot)+'</div><section class="gx-plain-card gx-plain-action"><h3>'+esc(ui('TY-10','给今天一个小尝试'))+'</h3><p>'+esc(model.action.text)+'</p><div class="gx-plain-actions"><button type="button" class="gx-plain-button primary" data-gx-plain-share>'+esc(ui('TY-12','生成分享卡'))+'</button><button type="button" class="gx-plain-button" data-gx-plain-go="journal-page">'+esc(ui('TY-13','记录一条生活观察'))+'</button></div></section>'+evidence(model,snapshot)+'<div class="gx-plain-actions gx-plain-bottom"><button type="button" class="gx-plain-button" data-gx-plain-settings aria-haspopup="dialog" aria-controls="gx-settings-sheet">调整排盘口径</button><button type="button" class="gx-plain-button" data-gx-plain-go="overview">'+esc(ui('TY-14','进入专业解读 →'))+'</button></div><p class="gx-plain-footnote">出生资料在本机计算；只有主动保存才会写入账号。白话内容供文化娱乐与自我探索，不用于重大决策。</p>');
  if(opened)host.querySelector('.gx-plain-evidence')?.setAttribute('open','');
  bar.querySelector('[data-gx-reading-view=professional]').disabled=preview;
  by('gx-plain-status').textContent=preview?'先看你的特点，专业细节正在补齐':ui('TY-02','不用懂术语，先花一分钟认识这张盘');
  host.querySelectorAll('[data-gx-plain-go]').forEach(button=>button.onclick=()=>professional(button.dataset.gxPlainGo,button.dataset.gxPlainTarget));
  host.querySelector('[data-gx-plain-share]')?.addEventListener('click',()=>window.GuanxiangShare?.open({type:'persona'}));
  host.querySelector('[data-gx-plain-settings]')?.addEventListener('click',()=>{settingsReturn=true;by('bw-settings-open').click();});
  return model;
 }
 by('gx-settings-sheet')?.addEventListener('close',()=>{if(settingsReturn){settingsReturn=false;if(view==='plain')host.querySelector('[data-gx-plain-settings]')?.focus({preventScroll:true});}});
 function preview(d,ch,{example=false,ticket}={}){
  const snapshot=window.GuanxiangOverview.buildSnapshot(d,ch,{source:'时空结构已计算，历史气候待补充'},20);
  pending={key:identity(d),ticket,previousKey:activeKey};activeKey=pending.key;view='plain';
  document.body.classList.add('gx-has-chart','gx-plain-preview');result.hidden=false;
  by('result-name').textContent=(d.name?d.name+'的':'你的')+'时空命象';
  let banner=by('gx-example-banner');if(!banner){banner=document.createElement('aside');banner.id='gx-example-banner';banner.className='gx-example-banner';result.prepend(banner);}
  banner.hidden=!example;banner.textContent='这是公开的虚构示例，不对应真实个人，也没有替你填写、保存或同意任何个人资料。';
  mount();draw(snapshot,{preview:true});setView('plain');result.scrollIntoView({block:'start',behavior:'instant'});
 }
 function cancelPreview(ticket){
  if(!pending||pending.ticket!==ticket)return;pending=null;document.body.classList.remove('gx-plain-preview');by('loading').hidden=true;
  if(committed){activeKey=committed.key;by('result-name').textContent=committed.title;draw(committed.snapshot);setView(committed.view);by('gx-example-banner').hidden=!committed.example;}
  else{activeKey='';result.hidden=true;document.body.classList.remove('gx-has-chart');}
 }
 const previousRender=render;
 render=function(d,ch,w,temp){
  const key=identity(d),same=activeKey===key,priorFlag=window.gxKeepReadingPosition;
  window.gxKeepReadingPosition=same;
  let answer;try{answer=previousRender(d,ch,w,temp);}finally{window.gxKeepReadingPosition=priorFlag;}
  const snapshot=window.GuanxiangOverview.getSnapshot(),nextView=same?view:'plain';pending=null;activeKey=key;
  document.body.classList.remove('gx-plain-preview');mount();draw(snapshot);setView(nextView);
  committed={key,snapshot,view,title:by('result-name').textContent,example:window.gxBirthContext?.example===true};
  window.dispatchEvent(new CustomEvent('gx-plain-reading-ready',{detail:{version:VERSION}}));return answer;
 };
 by('birth-form').addEventListener('input',()=>{if(pending)cancelPreview(pending.ticket);});
 window.addEventListener('gx-period-changed',()=>queueMicrotask(()=>{const node=host.querySelector('.gx-plain-periods'),snapshot=window.GuanxiangOverview.getSnapshot();if(node&&snapshot&&!pending){if(committed&&committed.key===activeKey)committed.snapshot=snapshot;node.outerHTML=periods(snapshot);host.querySelector('.gx-plain-periods [data-gx-plain-go]').onclick=()=>professional('fortune','#bw-periods');}}));
 window.GuanxiangPlainReading={version:VERSION,preview,cancelPreview,showProfessional:professional,getView:()=>view,getModel:()=>committed?window.GuanxiangPlainModel.build(committed.snapshot):null,isPending:()=>!!pending};
 // Legacy modules were originally moved only on a completed full render. Mount
 // them in the expert result now so an early preview cannot reveal them above it.
 const tools=document.querySelector('section.gx-result-tools'),space=document.querySelector('section.element-space');
 if(tools&&tools.parentElement!==result)result.append(tools);
 if(space&&!space.closest('#result'))by('fortune-content').append(space);
 mount();setView('plain');
})();
