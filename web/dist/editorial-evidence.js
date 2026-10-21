/* Apply the editor's evidence ladder and hidden-stem copy to calculated charts. */
(function(){
 if(typeof GX_EDITORIAL_COPY==='undefined'||!GX_EDITORIAL_COPY.eventTemplates||!GX_EDITORIAL_COPY.hiddenStemBranches)return;
 const policy=window.GuanxiangEditorialPolicy;
 const copy={...GX_EDITORIAL_COPY,...Object.fromEntries(['eventTemplates','evidenceLevels','hiddenStemBranches','exposureStates'].map(module=>[module,policy?.moduleView(module,GX_EDITORIAL_COPY[module]||{})||GX_EDITORIAL_COPY[module]||{}]))},esc=value=>guideEscape(typeof readingObservationText==='function'?readingObservationText(value):value);
 const events=Object.keys(copy.eventTemplates).length?Object.keys(copy.eventTemplates):['换工作或岗位变化'],branches=['年','月','日','时'];
 const footer=()=>`<footer class="editorial-reading-footer"><p>${esc(policy?.disclaimer||'当前内容为免费内容，仅供娱乐中探索自我，不等于专业测评，不代表价值评判，无任何现实指导意义。')}</p></footer>`;
 const paragraphs=value=>String(value||'').split(/\n{2,}/).filter(Boolean).map(part=>`<p>${esc(part)}</p>`).join('');
 const eventRules={
  换工作或岗位变化:{natal:['正官','七杀','食神','伤官'],year:['正官','七杀','食神','伤官'],place:['月柱','时柱']},
  升职或承担管理:{natal:['正官','七杀','正印','偏印'],year:['正官','七杀'],place:['年柱','月柱']},
  考试录取或资格取得:{natal:['正印','偏印','食神','伤官'],year:['正印','偏印','正官'],place:['年柱','月柱']},
  创业或项目启动:{natal:['食神','伤官','正财','偏财'],year:['食神','伤官','正财','偏财'],place:['时柱']},
  合作关系重组:{natal:['比肩','劫财','正财','偏财','正官'],year:['比肩','劫财','正官','七杀'],place:['月柱']},
  收入结构变化:{natal:['正财','偏财','食神','伤官'],year:['正财','偏财','食神','伤官'],place:['月柱','时柱']},
  大额支出:{natal:['正财','偏财','比肩','劫财','正印'],year:['比肩','劫财','正财','偏财'],place:['月柱','日柱']},
  交易波动:{natal:['偏财','七杀','劫财'],year:['偏财','七杀','劫财'],place:['年柱','月柱','日柱','时柱']},
  恋爱开始:{natal:['正财','偏财','正官','七杀','食神','伤官'],year:['偏财','七杀','正财','正官'],place:['日柱']},
  结婚或长期承诺:{natal:['正财','正官','正印'],year:['正财','正官','正印'],place:['日柱']},
  关系冲突或分离:{natal:['正财','正官','劫财','伤官'],year:['劫财','伤官','七杀'],place:['日柱']},
  搬迁出行:{natal:['偏财','七杀','伤官'],year:['偏财','七杀','伤官'],place:['年柱','日柱']},
  家庭照护责任增加:{natal:['正印','偏印','正财','偏财'],year:['偏印','七杀','正印'],place:['年柱','时柱']},
  子女教育投入:{natal:['食神','伤官','正官','七杀','正印'],year:['正财','偏财','正印'],place:['时柱']},
  公开评价或名誉变化:{natal:['正官','正印','伤官'],year:['正官','正印','伤官'],place:['年柱']}
 };
 const relationNames=new Set(['地支六冲','地支相刑','地支六合','天克地冲','天合地合','冲而发动','地支三合','地支三会']);
 const eventRelationRules={
  升职或承担管理:['地支六合','天合地合','地支三合','地支三会'],
  考试录取或资格取得:['地支六合','天合地合','地支三合','地支三会'],
  创业或项目启动:['冲开库气','冲而发动','地支三合','地支三会'],
  合作关系重组:['地支六冲','地支相刑','天克地冲'],
  大额支出:['地支六冲','天克地冲','冲开库气'],
  交易波动:['地支六冲','地支相刑','天克地冲'],
  恋爱开始:['地支六合','天合地合','地支三合','地支三会'],
  结婚或长期承诺:['地支六合','天合地合','地支三合','地支三会'],
  关系冲突或分离:['地支六冲','地支相刑','天克地冲'],
  搬迁出行:['地支六冲','天克地冲','冲而发动'],
  家庭照护责任增加:['地支六冲','地支相刑','天克地冲'],
  子女教育投入:['地支六合','地支六冲','地支相刑'],
 };
 const natalCues=ch=>{
  const dm=ch.p[2][0],out=[];
  ch.p.forEach(([g,z],index)=>{
   if(index!==2)out.push({god:god(dm,g),stem:G[g],place:`${branches[index]}干`,pillar:index,weight:2});
   H[z].forEach((h,qi)=>out.push({god:god(dm,GI[h]),stem:h,place:`${branches[index]}支${qi===0?'本气':qi===1?'中气':'余气'}`,pillar:index,weight:qi===0?1.4:qi===1?.65:.3}));
  });
  return out;
 };
 const selectedYear=()=>window.gxSelectedPeriodSnapshot?.year||'';
 function eventEvidence(ch,name,yearGz=selectedYear()){
  const rule=eventRules[name]||{natal:[],year:[],place:[]},cues=natalCues(ch).filter(item=>rule.natal.includes(item.god)&&item.weight>=.65);
  const unique=[];
  for(const cue of cues.sort((a,b)=>b.weight-a.weight))if(!unique.some(x=>x.god===cue.god))unique.push(cue);
  const yearGod=G.includes(yearGz?.[0])?god(ch.p[2][0],G.indexOf(yearGz[0])):'';
  const relations=yearGz&&typeof window.editorialPeriodSignal==='function'
   ?(window.editorialPeriodSignal(ch,yearGz,'流年',window.gxSelectedPeriodSnapshot?.decade||'')?.relations||[]):[];
  const allowedRelations=new Set(eventRelationRules[name]||relationNames);
  const targeted=relations.filter(item=>allowedRelations.has(item.name)&&item.evidence.some(text=>rule.place.some(place=>text.includes(place))));
  const channels=new Set(unique.map(item=>`${item.pillar}:${item.place.includes('支')?'支':'干'}`));
  const natalCount=Math.min(unique.length,channels.size),periodMatch=rule.year.includes(yearGod)&&targeted.length>0;
  const level=natalCount>=2&&periodMatch?'L3':natalCount>=2?'L2':natalCount>=1?'L1':'L0';
  return {name,level,yearGz,yearGod,natal:unique.slice(0,4).map(item=>`${item.place}${item.stem}·${item.god}`),period:targeted.slice(0,3).map(item=>`${item.name}：${item.evidence[0]}`),periodMatch,realityConfirmed:false};
 }
 let activeEvent=events[0],currentChart=null;
 function eventDetail(ch,name){
  const signal=eventEvidence(ch,name),source=copy.eventTemplates[name]||policy?.sanitizeEntry('eventTemplates',name,{})||{},level=copy.evidenceLevels[signal.level]||policy?.sanitizeEntry('evidenceLevels',signal.level,{})||{name:signal.level},hasYear=!!signal.yearGz;
  const lead=signal.level==='L3'
   ?`本盘有两条以上不同的原局线索，所选${esc(signal.yearGz)}流年又同时出现相关十神与目标柱位关系；这是这一主题的较强观察窗口，不等于事件已经发生。`
   :signal.level==='L2'?'原局有两条不同的相关十神线索，可讨论这一主题的长期倾向；当前所选流年尚未同时满足本页的双重触发门槛。'
   :signal.level==='L1'?'原局只检出一条主要线索，先核对现实载体，不推定具体事件。'
   :'这张盘在本页规则下未检出足够的原局线索，不套用具体事件文案。';
  return `<div class="editorial-version" data-editorial-source="${esc(source.id)}">${esc(level.name)}</div><h4>${esc(name)}</h4><h5>定义</h5><p>${esc(source.reading?.definition||`${name}是待核实的现实事件，符号线索不能证明它已发生。`)}</p><h5>你的情况</h5><p class="editorial-lead">${lead}</p><div class="editorial-evidence-grid"><div><b>原局线索</b><p>${signal.natal.length?signal.natal.map(esc).join('；'):'未检出本版设定的强线索'}</p></div><div><b>所选流年</b><p>${hasYear?`${esc(signal.yearGz)} · ${esc(signal.yearGod||'未取十神')}`:'尚未选择流年'}${signal.period.length?`<br>${signal.period.map(esc).join('；')}`:'；未见目标柱位关系'}</p></div><div><b>现实条件</b><p>尚未核实，本页不会自动达到 L4。</p></div></div><h5>分情况</h5><div class="editorial-conditions"><article><h6>A · 若相关安排和资料已有记录</h6><p>可以拿记录核对这个主题，但事件事实仍以现实资料为准。</p></article><article><h6>B · 若缺少资料或记录相反</h6><p>先补齐问题与反例，不能从符号推定事件，也不等待未来应验。</p></article></div><details class="guide-proof"><summary>最低证据、核对问题与反例</summary>${paragraphs(source.minimumEvidence)}${paragraphs(source.questionOnly)}${paragraphs(source.counterexamples)}</details><details class="guide-proof"><summary>五级证据是什么意思</summary>${Object.entries(copy.evidenceLevels).map(([key,value])=>`<p><b>${esc(value.name)}：</b>${esc(value.definition)}。${esc(value.scope)}</p>`).join('')}</details>${footer()}`;
 }
 function renderEvent(ch){
  const host=document.querySelector('#editorial-event-evidence');if(!host)return;
  const select=host.querySelector('select');if(!select)return;
  if(copy.eventTemplates[activeEvent])select.value=activeEvent;
  let request=0;
  const update=async()=>{
   const name=select.value,id=++request;activeEvent=name;const detail=host.querySelector('.editorial-event-detail');
   detail.innerHTML=eventDetail(ch,name);
   if(typeof latestAiContext!=='undefined'&&latestAiContext?.chartSnapshot?.editorialSignals)latestAiContext.chartSnapshot.editorialSignals.eventEvidence=eventEvidence(ch,activeEvent);
   try{await window.GuanxiangEditorial?.ensure('eventTemplates',[name]);if(id===request&&detail.isConnected)detail.innerHTML=eventDetail(ch,name);}catch{if(id===request&&detail.isConnected)detail.insertAdjacentHTML('beforeend','<p role="status">延伸事件条目暂时离线；重新选择可重试。</p>');}
  };
  select.onchange=update;update();
 }
 function stemSignals(ch,yearGz=selectedYear()){
  const stems=ch.p.map(p=>G[p[0]]),roots=new Map();
  ch.p.forEach(([,z])=>H[z].forEach(h=>roots.set(h,(roots.get(h)||0)+1)));
  return ch.p.map(([,z],pillar)=>({pillar:branches[pillar]+'柱',branch:Z[z],items:H[z].map((stem,qi)=>{
   const natalExposed=stems.includes(stem),yearExposed=!natalExposed&&yearGz?.[0]===stem;
   const base=qi===0?'本气':qi===1?'中气':'余气';
   const state=natalExposed?'十神透干且有根':`十神只藏不透（${base}）`;
   return {stem,god:god(ch.p[2][0],GI[stem]),qi:base,state,rootCount:roots.get(stem),yearExposed,exposed:natalExposed};
  })}));
 }
 function hiddenMarkup(ch){
  const signal=stemSignals(ch),yearGz=selectedYear();
  const exposedWithoutRoot=ch.p.map((p,i)=>({stem:G[p[0]],pillar:branches[i]+'干'})).filter(item=>!signal.some(p=>p.items.some(x=>x.stem===item.stem)));
  return `<section class="panel editorial-module-section" id="editorial-hidden-stems"><div class="editorial-pair-kicker">地支藏干 · 十神透藏</div><h3>藏在支里的字，何时走到台前</h3><p>按藏干表的本气、中气、余气次序读取四柱；“透”只说明同一个天干见于原局天干。所选流年引透只是一条时间线索，不自动兑现收入、头衔或其他事件。</p><div class="editorial-hidden-grid">${signal.map(p=>`<article><h4>${esc(p.pillar)} · ${esc(p.branch)}</h4>${p.items.map(item=>{const state=copy.exposureStates[item.state];return `<details><summary><b>${esc(item.stem)} · ${esc(item.god)}</b><span>${esc(item.qi)} · ${item.exposed?'原局已透':item.yearExposed?'所选流年引透':'原局未透'}</span></summary><p>${esc(state?.meaning||'')}</p>${item.rootCount>1?`<p>同字在 ${item.rootCount} 个地支有根；还须核对月令和是否受克。</p>`:''}${item.yearExposed?`<p>${esc(yearGz)}流年的天干见${esc(item.stem)}，与原局藏干形成“由藏转透”的核对线索。</p>`:''}<details class="guide-proof"><summary>力量判断条件与常见误判</summary>${paragraphs(state?.effect)}${paragraphs(state?.misconception)}</details></details>`}).join('')}</article>`).join('')}</div>${exposedWithoutRoot.length?`<p class="guide-meta">原局天干另见 ${exposedWithoutRoot.map(item=>`${esc(item.pillar)}${esc(item.stem)}`).join('、')}，在四支未找到同字根，按“透干但无同字根”另行核对；不能仅凭字面说它必定无力。</p>`:''}<details class="guide-proof"><summary>查阅十二地支藏干与九种透藏状态</summary><label>选择地支 <select id="editorial-hidden-select">${Object.keys(copy.hiddenStemBranches).map(name=>`<option>${esc(name)}</option>`).join('')}</select></label><div id="editorial-hidden-reference"></div><details class="guide-proof"><summary>九种透藏状态对照</summary>${Object.entries(copy.exposureStates).map(([name,item])=>`<p><b>${esc(name)}：</b>${esc(item.meaning)}</p>`).join('')}</details></details></section>`;
 }
 function bindHidden(){
  const select=document.querySelector('#editorial-hidden-select');if(!select)return;
  let request=0;select.onchange=async()=>{const name=select.value,id=++request,detail=document.querySelector('#editorial-hidden-reference'),show=()=>{const branch=copy.hiddenStemBranches[name]||policy?.sanitizeEntry('hiddenStemBranches',name,{})||{stems:[]};return `<div class="editorial-module-card"><h4>${esc(name)} · ${(branch.stems||[]).map(esc).join('、')}</h4><h5>定义</h5><p>${esc(branch.composition||branch.reading?.definition)}</p><h5>你的情况</h5><p>正在检索${esc(name)}支藏干；选择条目不会改变四柱。</p><h5>分情况</h5><div class="editorial-conditions"><article><h6>A · 若同字在天干出现</h6><p>按本页取法记录为原局已透，仍须核对位置与月令。</p></article><article><h6>B · 若同字没有出现在天干</h6><p>记录为原局未透；阶段引透与原局已透须分别核对。</p></article></div>${footer()}</div>`;};detail.innerHTML=show();try{await window.GuanxiangEditorial?.ensure('hiddenStemBranches',[name]);if(id===request&&detail.isConnected)detail.innerHTML=show();}catch{if(id===request&&detail.isConnected)detail.insertAdjacentHTML('beforeend','<p role="status">延伸藏干条目暂时离线；重新选择可重试。</p>');}};
  select.onchange();
 }
 function updateHidden(ch){
  const host=document.querySelector('#editorial-hidden-stems');if(!host)return;
  const open=new Set([...host.querySelectorAll('details[open]')].map(item=>item.querySelector(':scope > summary')?.textContent)),selected=host.querySelector('#editorial-hidden-select')?.value;
  host.outerHTML=hiddenMarkup(ch);const next=document.querySelector('#editorial-hidden-stems');for(const item of next?.querySelectorAll('details')||[])if(open.has(item.querySelector(':scope > summary')?.textContent))item.open=true;if(selected&&next?.querySelector('#editorial-hidden-select'))next.querySelector('#editorial-hidden-select').value=selected;bindHidden();
  if(typeof latestAiContext!=='undefined'&&latestAiContext?.chartSnapshot?.editorialSignals)latestAiContext.chartSnapshot.editorialSignals.hiddenStems=stemSignals(ch);
 }
 window.editorialEvidenceRefresh=(ch)=>{if(!ch)ch=currentChart;if(!ch)return;renderEvent(ch);updateHidden(ch);};
 const beforeSnapshot=window.editorialSnapshot;
 window.editorialSnapshot=ch=>({...beforeSnapshot(ch),hiddenStems:stemSignals(ch),eventEvidence:eventEvidence(ch,activeEvent)});
 const beforeRender=render;
 render=function(d,ch,w,temp){
  currentChart=ch;const result=beforeRender(d,ch,w,temp);
  document.querySelector('#editorial-hidden-stems')?.remove();
  document.querySelector('#editorial-event-evidence')?.remove();
  document.querySelector('#calendar')?.insertAdjacentHTML('beforeend',hiddenMarkup(ch));bindHidden();
  document.querySelector('#fortune-content')?.insertAdjacentHTML('beforeend',`<section class="panel editorial-module-section" id="editorial-event-evidence"><div class="editorial-pair-kicker">事件判断 · 证据分级</div><h3>这件事，证据够不够</h3><p>选一个现实主题，再看原局、所选流年和现实条件是否同向。L0 是计算事实，L1 是单一线索，L2 是多线索同向，L3 是原局与流年共振；L4 需要你确认现实资料，本页不会自动达到。</p><label>选择事件 <select>${events.map(name=>`<option>${esc(name)}</option>`).join('')}</select></label><article class="editorial-event-detail" aria-live="polite"></article></section>`);
  renderEvent(ch);
  if(typeof latestAiContext!=='undefined'&&latestAiContext?.chartSnapshot?.editorialSignals)latestAiContext.chartSnapshot.editorialSignals.hiddenStems=stemSignals(ch);
  return result;
 };
})();
