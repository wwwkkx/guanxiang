/* Auxiliary stars and glossary: definitions, chart facts, and conditional examples. */
(function(){
 if(typeof GX_EDITORIAL_COPY==='undefined')return;
 const copy=GX_EDITORIAL_COPY,policy=window.GuanxiangEditorialPolicy;
 copy.shenSha ||= {};copy.glossary ||= {};
 const escape=value=>String(typeof readingObservationText==='function'?readingObservationText(value):value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const footer=()=>`<footer class="editorial-reading-footer"><p>${escape(policy?.disclaimer||'当前内容为免费内容，仅供娱乐中探索自我，不等于专业测评，不代表价值评判，无任何现实指导意义。')}</p></footer>`;
 const starKey=name=>({'桃花':'桃花（咸池）','亡神':'亡神劫煞','劫煞':'亡神劫煞'}[name]||name);
 const starsFor=(d,ch)=>chartStars(d,ch).flatMap((items,index)=>items.map(item=>({pillar:['年柱','月柱','日柱','时柱'][index]||`第${index+1}柱`,name:item.name,rule:item.rule})));
 window.editorialStarsFor=starsFor;
 const safeEntry=(module,name)=>{const source=copy[module]?.[name];return source?.policyVersion===policy?.version&&source?.plainMeaning?source:policy?.sanitizeEntry(module,name,source||{})||{plainMeaning:`${name}是传统内容标签。`,usefulWhen:'若实际条件已核实，可以提出对应的核对问题。',discountWhen:'若条件不符，应撤回这项解释。'};};
 let currentBirth=null,currentChart=null,activeGlossary='比肩';
 function starMarkup(item,pillar){
  const source=safeEntry('shenSha',starKey(item.name));
  return `<div class="editorial-star-copy"><h5>定义</h5><p>${escape(source.plainMeaning)}</p><h5>你的情况</h5><p>${escape(pillar)}按“${escape(item.rule||'本页查表规则')}”检出${escape(item.name)}。这只说明辅助标签的位置。</p><h5>分情况</h5><div class="editorial-conditions"><article><h6>A · 有对应的现实场景时</h6><p>${escape(source.usefulWhen)}</p></article><article><h6>B · 缺少相应条件时</h6><p>${escape(source.discountWhen)}</p></article></div><p class="guide-meta">${escape(source.misconception||'辅助神煞不能单独证明现实事件。')}神煞稀有度尚无统计资料，本页不显示人群百分比。</p>${footer()}</div>`;
 }
 function starDetails(d,ch){
  chartStars(d,ch).slice(0,4).forEach((items,index)=>{
   const host=document.getElementById(`star-${index}`);if(!host)return;
   host.querySelectorAll(':scope > details').forEach((node,position)=>{
    const item=items[position];if(!item)return;
    node.querySelector('.editorial-star-copy')?.remove();node.insertAdjacentHTML('beforeend',starMarkup(item,['年柱','月柱','日柱','时柱'][index]));
   });
  });
 }
 function glossaryMarkup(name){
  const entry=safeEntry('glossary',name),signals=currentChart&&policy?.tenGods[name]?guideSignals(currentChart)[name]||[]:[];
  const situation=policy?.tenGods[name]?signals.length?`${name}见于${signals.map(item=>item.label).join('、')}；现实表现尚未核实。`:`本盘原局未检出${name}；这不表示缺少某种能力。`:`你正在查阅“${name}”的词义；选择这个词不会改变排盘结果。`;
  return `<h4>${escape(name)} · 先把词义说清楚</h4><h5>定义</h5><p>${escape(entry.plainMeaning)}</p><h5>你的情况</h5><p>${escape(situation)}</p><h5>分情况</h5><div class="editorial-conditions"><article><h6>A · 采用这一取法时</h6><p>若本页实际位置和采用的规则一致，可以据此理解术语。${escape(entry.lifeExample||'请用具体字和位置核对。')}</p></article><article><h6>B · 资料或取法不符时</h6><p>若取法不同，或现实记录与例子不符，应回到定义核对，不把词义例子套成你的经历。</p></article></div><p><b>容易误读：</b>${escape(entry.misconception||'传统标签不能单独推出性格、能力或事件。')}</p>${footer()}`;
 }
 function renderGlossary(){
  const host=document.getElementById('evidence');if(!host)return;
  const previous=document.getElementById('editorial-language'),open=previous?.querySelector('details')?.open;
  previous?.remove();const keys=Object.keys(copy.glossary);if(!keys.length)keys.push(...Object.keys(policy?.tenGods||{}),...Object.keys(policy?.terms||{}));
  if(!keys.includes(activeGlossary))activeGlossary=keys[0]||'比肩';
  host.insertAdjacentHTML('beforeend',`<section class="panel editorial-module-section" id="editorial-language"><div class="editorial-pair-kicker">术语翻译</div><h3>看到术语，先翻译成人话</h3><p>先看定义，再核对实际位置。生活例子用于说明词义。</p><label>选择术语 <select id="editorial-language-select">${keys.map(name=>`<option value="${escape(name)}">${escape(name)}</option>`).join('')}</select></label><article id="editorial-language-detail" class="editorial-module-card" aria-live="polite"></article><details class="guide-proof"${open?' open':''}><summary>证据不足时怎么读</summary><p>若缺少位置、成立条件或现实资料，应提出具体核对问题；若经历不符，应撤回解释。</p></details></section>`);
  const select=host.querySelector('#editorial-language-select'),detail=host.querySelector('#editorial-language-detail');select.value=activeGlossary;let request=0;
  const update=async()=>{const name=select.value,id=++request;activeGlossary=name;detail.innerHTML=glossaryMarkup(name);try{await window.GuanxiangEditorial?.ensure('glossary',[name]);if(id===request&&detail.isConnected)detail.innerHTML=glossaryMarkup(name);}catch{if(id===request&&detail.isConnected)detail.insertAdjacentHTML('beforeend','<p role="status">延伸词典暂时离线，当前显示基础定义。重新选择可重试。</p>');}};
  select.addEventListener('change',update);update();
 }
 const beforeGuideArticle=guideArticle;
 guideArticle=function(d,ch,w,temp,topic){const main=beforeGuideArticle(d,ch,w,temp,topic),names=topicEvidence(ch,topic).slice(0,2).map(item=>item.god);return main+(names.length?`<details class="guide-proof editorial-article-terms"><summary>把本篇的${names.map(escape).join('、')}翻译成白话</summary>${names.map(name=>`<p><b>${escape(name)}：</b>${escape(safeEntry('glossary',name).plainMeaning)}</p>`).join('')}</details>`:'');};
 const beforeSnapshot=window.editorialSnapshot;
 if(typeof beforeSnapshot==='function')window.editorialSnapshot=ch=>({...beforeSnapshot(ch),auxiliaryStars:currentBirth?starsFor(currentBirth,ch):[]});
 const beforeNeeds=window.editorialLoadNeeds;
 window.editorialLoadNeeds=(ch,d,w,temp)=>({...beforeNeeds?.(ch,d,w,temp),shenSha:[...new Set(starsFor(d,ch).map(item=>starKey(item.name)))],glossary:[...new Set([activeGlossary,...Object.keys(guideSignals(ch)).filter(name=>guideSignals(ch)[name]?.length)])]});
 const beforeRender=render;
 render=function(d,ch,w,temp){currentBirth=d;currentChart=ch;const answer=beforeRender(d,ch,w,temp);starDetails(d,ch);renderGlossary();if(typeof latestAiContext!=='undefined'&&latestAiContext?.chartSnapshot?.editorialSignals)latestAiContext.chartSnapshot.editorialSignals.auxiliaryStars=starsFor(d,ch);return answer;};
 window.addEventListener('gx:editorial-loaded',event=>{if(event.detail?.module==='shenSha'&&currentBirth&&currentChart)starDetails(currentBirth,currentChart);});
})();
