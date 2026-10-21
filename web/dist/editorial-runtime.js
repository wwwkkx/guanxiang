/* Connect the editor-authored copy library to every rule-based reading surface. */
// Preserve the author's raw reference data, but do not turn its concrete event
// stories into personal forecasts on the active reading surfaces.
function readingObservationText(value){
 if(typeof GuanxiangEditorialPolicy!=='undefined')return GuanxiangEditorialPolicy.guardText(value);
 const text=String(value??'');
 const outcome=/官司|诉讼|牢狱|入狱|刑罚|失业|丢饭碗|丢工作|被(?:辞退|开除)|辞退|降职|破产|身败名裂|横死|死亡|绝症|癌症|疾病|不孕|克夫|克妻|婚变|離婚|离婚|暴富|升官|晋升|尊荣/;
 const denial=/(?:不能|不可|不应|不宜|不要|不可以|不等于|不代表|不表示|不意味着|并非|不是|未必|不必)[^。！？；\n]{0,24}$/;
 const neutral='具体事件与结果需要事实核对，不能由命盘符号推出。';
 // Keep a sentence's closing quote with it, so neutralising a quoted example
 // does not leave an orphan quote in the next sentence.
 const sentences=[];let start=0;
 for(let i=0;i<text.length;i++)if('。！？；\n'.includes(text[i])){
  while(i+1<text.length&&'”’」』）)'.includes(text[i+1]))i++;
  sentences.push(text.slice(start,i+1));start=i+1;
 }
 if(start<text.length)sentences.push(text.slice(start));
 const observed=sentences.map(sentence=>{
  const match=outcome.exec(sentence);
  return match&&!denial.test(sentence.slice(0,match.index))?(sentence.match(/^\s*\d+[.、．]\s*/)?.[0]||'')+neutral:sentence;
 }).join('').replaceAll(neutral+neutral,neutral);
 // A quotation can span several sentences. Remove unmatched quote marks only;
 // legitimate paired quotations and all retained wording stay unchanged.
 const pairs={'“':'”','‘':'’','「':'」','『':'』'},closing=new Set(Object.values(pairs)),stack=[],remove=new Set();
 for(let i=0;i<observed.length;i++){
  if(pairs[observed[i]])stack.push({index:i,close:pairs[observed[i]]});
  else if(closing.has(observed[i])){if(stack.at(-1)?.close===observed[i])stack.pop();else remove.add(i);}
 }
 stack.forEach(item=>remove.add(item.index));
 return observed.split('').filter((_,i)=>!remove.has(i)).join('');
}
(function(){
 if(typeof GX_EDITORIAL_COPY==='undefined'||!GX_EDITORIAL_COPY.tenGods)return;
 const library=GX_EDITORIAL_COPY.tenGods;
 const policy=typeof GuanxiangEditorialPolicy!=='undefined'?GuanxiangEditorialPolicy:null;
 const footer=()=>`<footer class="editorial-reading-footer"><p>${guideEscape(policy?.disclaimer||'当前内容为免费内容，仅供娱乐中探索自我；不等于专业测评，不代表价值评判，无任何现实指导意义。')}</p></footer>`;
 const ensureGodCopy=()=>{if(policy)for(const name of Object.keys(policy.tenGods)){const entry=library[name]||(library[name]={});Object.assign(entry,policy.tenGodEntry(name));}};
 ensureGodCopy();
 const view=module=>policy?.moduleView(module,GX_EDITORIAL_COPY[module]||{})||GX_EDITORIAL_COPY[module]||{};
 const placementLibrary=view('placements');
 const statusLibrary=view('statusModifiers');
 const pairLibrary=view('tenGodPairs');
 const dayMasterLibrary=view('dayMasters');
 const monthCommandLibrary=view('monthCommands');
 const dayMasterMonthLibrary=view('dayMasterMonthPairs');
 const elementStateLibrary=view('elementStates');
 const elementFlowLibrary=view('elementFlows');
 const patternLibrary=view('patterns');
 const periodFrames={
  大运:{focus:'以十年时段作较长期的主题索引，核对该段干支与出生结构的关系及支持条件。阶段干支不改写出生四柱，也不代表承载已经增强。',parentRelation:'出生结构作为固定参照；大运用于组织较长时段的核对问题，不预先决定吉凶，也不限制现实中可能发生的变化。',suggestedLength:'较长时段仍需结合真实经历、资源与环境核对，不从符号推定职业、财富或健康结果。'},
  流年:{focus:'在所选大运背景下，核对这一年新增或重复的干支主题。相同主题出现不等于事件兑现，也不能据此给出发生日期。',parentRelation:'年度主题放回大运及出生结构一起看；二者的支持与牵制须分别核对，不以“好大运”或“坏流年”替代条件判断。',suggestedLength:'年度解读是观察问题清单，不是该年事件预测。'},
  小运:{focus:'以出生时柱顺逆推移得到的辅助年度干支作补充参照。小运不是该公历年的流年干支，二者必须分开核对。',parentRelation:'小运是出生结构派生的辅助索引，与流年、大运并列核对；不替代流年，也不单独定吉凶。',suggestedLength:'辅助年度线索不能用于推定具体事件或发生时间。'},
  流月:{focus:'比较这一月的节令、干支主题与年度背景；月份变化只增加一层观察线索。',parentRelation:'月份置于年度与大运背景中核对，不从某月符号推定立案、收入或其他具体事件。',suggestedLength:'短期线索不能替代长期背景或实际计划。'},
  流日:{focus:'核对这一日的干支关系，并与个人已经发生的日常记录比较；不从干支证明当天的情绪或遭遇。',parentRelation:'日级线索放回月、年与大运背景，只用于分层阅读，不据此决定签约、投资或其他重要安排。',suggestedLength:'日级文字只提供轻量核对问题，重大判断应依靠真实资料。'},
  流时:{focus:'识别所选时辰的干支与上层时段关系，不把时辰标签当作即时状态或行动指令。',parentRelation:'时辰是最短的阅读索引，应结合当天及更长时段核对；不自动触发或预告任何结果。',suggestedLength:'不使用时辰标签决定重大事项或交易时机。'}
 };
 const timeScaleLibrary=GX_EDITORIAL_COPY.timeScales||(GX_EDITORIAL_COPY.timeScales={});
 for(const [kind,frame] of Object.entries(periodFrames))Object.assign(timeScaleLibrary[kind]||(timeScaleLibrary[kind]={}),frame);
 const periodLibrary=view('periodGods');
 const godOrder=Object.keys(library);
 const e=value=>guideEscape(readingObservationText(value));
 const paragraphs=value=>String(value||'').split(/\n{2,}/).filter(Boolean).map(text=>`<p>${e(text)}</p>`).join('');
 // Several source fields can resolve to the same safe fallback paragraph.
 // Present that fallback as definition + A/B conditions once, rather than
 // repeating its entire payload under threshold, mechanism, primary and scene.
 // This is deliberately scoped to one pair card, not to the page or time layers.
 const pairReadingFields=copy=>{
   const schema=copy.reading,normal=value=>String(value||'').replace(/\s+/g,' ').trim();
   const fallback=schema?[schema.definition,...schema.conditions.map(item=>`${item.when}，${item.text}`)].join(' '):'';
   const seen=new Set(),take=(value,replacement='')=>{
     const candidate=fallback&&normal(value)===normal(fallback)?replacement:value,key=normal(candidate);
     if(!key||seen.has(key))return '';seen.add(key);return candidate;
   };
   return {schema,take};
 };
 const field=(godName,key)=>library[godName]?.[key]||'';
 const weightSummary=(ch,godName)=>{
   const signals=guideSignals(ch),list=signals[godName]||[],total=Object.values(signals).flat().reduce((sum,item)=>sum+item.weight,0)||1;
   const weight=list.reduce((sum,item)=>sum+item.weight,0),percent=Math.round(weight/total*100);
   const independent=new Set(list.map(item=>item.label.replace(/天干.*|藏.*$/,''))).size;
   const state=!list.length?'absent':percent>=24||list.length>=4?'overactive':independent>=2?'established':'single';
   return {list,percent,independent,state};
 };
 const schemaMarkup=(ch,name)=>{
  const reading=policy?.conditionalReading(name,{positions:weightSummary(ch,name).list.map(item=>item.label)});
  if(!reading)return '';
  return `<section class="guide-paragraph editorial-conditional-reading"><h4>定义</h4><p>${e(reading.definition)}</p><p class="guide-meta">${e(reading.metaphor)}</p><h4>你的情况</h4><p>${e(reading.situation)}</p><h4>分情况</h4><div class="editorial-conditions">${reading.conditions.map((branch,index)=>`<article><h5>${index?'B':'A'} · ${e(branch.when)}</h5><p>${e(branch.text)}</p></article>`).join('')}</div><p><b>用经历核对：</b>${e(reading.question)}</p></section>`;
 };
 const stateCopy=(copy,state)=>({
   absent:'原局没有对应位置线索；这不等于缺少某种能力或经历。阶段新增时仍须看支持与现实条件。',
   overactive:'这一主题在位置线索模型中较集中，不表示力量过旺，也不自动对应失衡。请分别核对支持到位和支持不足两种条件，不能只套用负面文案。',
   established:'不同位置重复出现同一主题，值得交叉核对；多处出现不等于配合成功，也不保证现实结果。',
   single:'目前只有单一位置线索，解释优先级较低；不据此把你归为用偏或失衡的类型。'
 }[state]);
 const stateLabel=state=>({absent:'原局未见',overactive:'位置线索集中',established:'多处出现',single:'单点出现'}[state]);
 const neutralThemes={比肩:'自主与同伴',劫财:'合作与资源边界',食神:'表达与技能积累',伤官:'创新与质疑',正财:'经营与稳定积累',偏财:'机会与资源调配',正官:'规则与责任',七杀:'压力与挑战',正印:'学习与支持',偏印:'独立探索'};
 const capacitySummary=ch=>{const a=analyze(ch,scores(ch,20));return {strength:a.strength,supportPercent:Math.round(a.ratio*100)};};
 const capacityMarkup=ch=>{const a=capacitySummary(ch),decision=patternAssessment(ch);return `<p class="editorial-capacity"><b>先核承载与配合：</b>五行结构模型提示${e(a.strength)}，同类与印星生扶占 ${a.supportPercent}%。${a.strength==='偏弱'?'先核对根气、学习支持与实际承受范围；新增财官或输出主题不直接等于机会或成就。':'仍须核对根气、位置、制化与现实条件，不能把某个十神单独判成好坏。'}本版命格结论：${e(decision.primary)}；${e(decision.formation.label)}。结构结论不等于现实成就。</p>`;};
 const topicFields={work:['工作事业','work'],relationship:['关系婚恋','relationship'],resources:['财富资源','wealth'],learning:['学习创作','learning']};
 const stemPairs=[[0,5],[1,6],[2,7],[3,8],[4,9]],branchPairs=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]];
 const clashPairs=[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]];
 const occurrenceSummary=(ch,godName)=>{
   const stems=[],hidden=[];
   ch.p.forEach(([g,z],pillar)=>{
     if(pillar!==2&&god(ch.p[2][0],g)===godName)stems.push({pillar,g,z});
     H[z].forEach((h,index)=>{if(god(ch.p[2][0],GI[h])===godName)hidden.push({pillar,g:GI[h],z,index});});
   });
   return {stems,hidden,all:[...stems,...hidden]};
 };
 const pairKey=(first,second)=>{
   const pair=[first,second].sort((a,b)=>godOrder.indexOf(a)-godOrder.indexOf(b));
   return pair.join('|');
 };
 const pairCopy=(first,second)=>pairLibrary[pairKey(first,second)];
 const pairPrimaryText=(copy,primary)=>copy?.byPrimary?.[primary]||Object.values(copy?.byPrimary||{})[0]||'';
 const topPairSignals=(ch,limit=6)=>{
   const present=godOrder.map(name=>({name,summary:weightSummary(ch,name),found:occurrenceSummary(ch,name)})).filter(item=>item.found.all.length);
   const patternGod=patternAssessment(ch).chosen.god,candidates=[];
   present.forEach((first,index)=>{
     if(first.found.all.length>=2&&pairCopy(first.name,first.name))candidates.push({
       key:pairKey(first.name,first.name),primary:first.name,secondary:first.name,
       score:first.summary.percent*2+(first.name===patternGod?24:0)+8,
       primaryLocations:first.summary.list.map(item=>item.label),secondaryLocations:first.summary.list.map(item=>item.label)
     });
     present.slice(index+1).forEach(second=>{
       const copy=pairCopy(first.name,second.name);
       if(!copy)return;
       const primary=(first.name===patternGod||first.summary.percent>=second.summary.percent)?first:second;
       const secondary=primary===first?second:first;
       candidates.push({
         key:pairKey(first.name,second.name),primary:primary.name,secondary:secondary.name,
         score:first.summary.percent+second.summary.percent+([first.name,second.name].includes(patternGod)?24:0)+(copy.grade==='A'?5:0),
         primaryLocations:primary.summary.list.map(item=>item.label),secondaryLocations:secondary.summary.list.map(item=>item.label)
       });
     });
   });
   return candidates.sort((a,b)=>b.score-a.score).slice(0,limit);
 };
 const pairMarkup=(ch,primary,secondary,{title='两股力量怎样一起起作用',context='原局组合线索',evidenceText=''}={})=>{
   const copy=pairCopy(primary,secondary);
   if(!copy)return '';
   const primarySummary=weightSummary(ch,primary),secondarySummary=weightSummary(ch,secondary);
   const repeated=primary===secondary;
   const locationText=evidenceText||(repeated
     ?`${primary}在${primarySummary.list.map(item=>item.label).join('、')||'当前阶段'}重复出现`
     :`${primary}见于${primarySummary.list.map(item=>item.label).join('、')||'当前阶段'}，${secondary}见于${secondarySummary.list.map(item=>item.label).join('、')||'当前阶段'}`);
   const {schema,take}=pairReadingFields(copy);
   const threshold=take(copy.threshold,'须先核对两者的实际位置、月令、根气与制化，不能仅凭同见认定配合完成。');
   const mechanism=take(copy.coreMechanism,schema?.definition||'');
   const primaryText=take(pairPrimaryText(copy,primary)),amplifier=repeated?take(copy.repeatAmplifier):'';
   const favorable=take(copy.favorableConditions),adverse=take(copy.adversePath),scene=take(copy.lifeScene),question=take(copy.checkQuestion);
   return `<section class="guide-paragraph editorial-pair" data-editorial-source="${e(copy.id)}"><div class="editorial-pair-kicker">${e(context)}</div><h4>${e(title)}：${e(primary)}${repeated?'':` × ${e(secondary)}`}</h4>${threshold?`<div class="editorial-pair-gate"><b>先核成立门槛：</b>${e(threshold)}</div>`:''}<p class="guide-meta">${e(locationText)}。目前检出的只是同见关系；以下机制和场景均以配合条件成立为前提，不是当前状态或事件结论。</p>${mechanism?`<p class="editorial-position-lead">${e(mechanism)}</p>`:''}${primaryText?`<h5>${repeated?`${e(primary)}重复出现时的观察方向`:`以${e(primary)}为主线时的观察方向`}</h5>${paragraphs(primaryText)}`:''}${paragraphs(amplifier)}<div class="editorial-conditions editorial-pair-paths"><article><h5>两股力量配合到位时</h5>${paragraphs(favorable)}</article><article><h5>两股力量配合不足时</h5>${paragraphs(adverse)}</article></div>${scene?`<details class="editorial-pair-scene"><summary>查看条件性场景例子</summary>${paragraphs(scene)}</details>`:''}${question?`<details class="guide-proof"><summary>用现实经历核对</summary>${paragraphs(question)}</details>`:''}</section>`;
 };
 const positionKey=(ch,label)=>{
   if(label==='全盘')return '';
   const stemMatch=String(label).match(/^([年月日时])干/);
   if(stemMatch)return stemMatch[1]+'干';
   const hiddenMatch=String(label).match(/^([年月日时])柱.*藏([甲乙丙丁戊己庚辛壬癸])/);
   if(!hiddenMatch)return '';
   const pillar={年:0,月:1,日:2,时:3}[hiddenMatch[1]],index=H[ch.p[pillar][1]].indexOf(hiddenMatch[2]);
   if(index<0)return '';
   if(hiddenMatch[1]==='月')return index===0?'月令本气':'月支中余气';
   return hiddenMatch[1]+'支'+(index===0?'本气':'中余气');
 };
 const placementCopy=(ch,godName,label)=>placementLibrary[godName]?.[positionKey(ch,label)];
 const actualPositionKeys=(ch,godName)=>{
   const found=occurrenceSummary(ch,godName),keys=[];
   found.stems.forEach(({pillar})=>{if(pillar!==2)keys.push(['年干','月干','日干','时干'][pillar]);});
   found.hidden.forEach(({pillar,index})=>{
     if(pillar===1)keys.push(index===0?'月令本气':'月支中余气');
     else keys.push(['年','月','日','时'][pillar]+'支'+(index===0?'本气':'中余气'));
   });
   return [...new Set(keys)];
 };
 const placementMarkup=(ch,godName,label)=>{
   const key=positionKey(ch,label),copy=placementCopy(ch,godName,label);
   if(!key||!copy||![copy.directConclusion,copy.wellUsed,copy.misused,copy.boundary].some(Boolean))return '';
   return `<section class="guide-paragraph editorial-placement"><h4>落在${e(key)}，会把重点推向哪里</h4>${copy.directConclusion?`<p class="editorial-position-lead">${e(copy.directConclusion)}</p>`:''}${copy.scope?`<p><b>默认观察范围：</b>${e(copy.scope)}</p>`:''}<div class="editorial-conditions">${copy.wellUsed?`<article><h5>状态顺畅时</h5>${paragraphs(copy.wellUsed)}</article>`:''}${copy.misused?`<article><h5>失衡或受制时</h5>${paragraphs(copy.misused)}</article>`:''}</div>${copy.boundary?`<details class="guide-proof"><summary>这一位置何时会反转</summary>${paragraphs(copy.boundary)}</details>`:''}</section>`;
 };
 const godElement=(ch,godName)=>{for(let i=0;i<G.length;i++)if(god(ch.p[2][0],i)===godName)return GE[i];return ''};
 const statusKeys=(ch,godName)=>{
   const found=occurrenceSummary(ch,godName),keys=[];
   if(!found.all.length)return keys;
   const monthMain=god(ch.p[2][0],GI[H[ch.p[1][1]][0]]);
   keys.push(monthMain===godName?'得月令':'失月令');
   if(found.stems.length&&found.hidden.length)keys.push('透干有根');
   else if(found.stems.length)keys.push('透干无根');
   else keys.push('只藏不透');
   if(found.hidden.some(x=>x.index===0))keys.push('藏于本气');
   if(found.hidden.some(x=>x.index===1))keys.push('藏于中气');
   if(found.hidden.some(x=>x.index>=2))keys.push('藏于余气');
   keys.push(found.all.length===1?'原局独现':'原局多现');
   if(found.stems.length>1)keys.push('天干重复');
   if(new Set(found.hidden.map(x=>x.pillar)).size>1)keys.push('地支重复');
   const stems=ch.p.map(x=>x[0]),branches=ch.p.map(x=>x[1]);
   if(found.stems.some(x=>stemPairs.some(pair=>pair.includes(x.g)&&pair.every(v=>stems.includes(v))))||found.hidden.some(x=>branchPairs.some(pair=>pair.includes(x.z)&&pair.every(v=>branches.includes(v)))))keys.push('被合');
   if(found.hidden.some(x=>clashPairs.some(pair=>pair.includes(x.z)&&pair.every(v=>branches.includes(v)))))keys.push('被冲');
   const target=E.indexOf(godElement(ch,godName)),weights=Array(5).fill(0);
   ch.p.forEach(([g,z])=>{weights[E.indexOf(GE[g])]+=1;H[z].forEach((h,index)=>weights[E.indexOf(GE[GI[h]])]+=[.8,.35,.2][index]||.2);});
   if(target>=0){
     const same=weights[target],producer=weights[mod(target-1,5)],controller=weights[mod(target+3,5)],total=weights.reduce((a,b)=>a+b,0)||1;
     if(same+producer>0)keys.push('受生扶');
     if(controller>0)keys.push('受克制');
     if((same+producer)/total>=.46)keys.push('生扶过度');
     if(controller/total>=.28&&(same+producer)/total<.25)keys.push('克制过度');
     if(controller>0)keys.push(weights[mod(target+4,5)]>0?'有通关':'无通关');
   }
   return [...new Set(keys)].filter(key=>statusLibrary[key]);
 };
 const preferredStatuses=keys=>{
   const groups=[['得月令','失月令'],['透干有根','透干无根','只藏不透'],['原局独现','原局多现','天干重复','地支重复'],['被合','被冲'],['生扶过度','克制过度','有通关','无通关','受生扶','受克制'],['藏于本气','藏于中气','藏于余气']];
   return groups.flatMap(group=>group.filter(x=>keys.includes(x)).slice(0,1)).slice(0,5);
 };
 const statusMarkup=(ch,godName,extra=[])=>{
   const keys=preferredStatuses([...extra,...statusKeys(ch,godName)]);
   if(!keys.length)return '';
   return `<section class="guide-paragraph editorial-status"><h4>状态修正：为什么同一个十神不是同一种表现</h4><div class="editorial-status-grid">${keys.map(key=>{const copy=statusLibrary[key];return `<details><summary>${e(key)}</summary>${paragraphs(copy.meaning)}<p><b>解读时应加强：</b>${e(copy.strengthen)}</p><p><b>需要减弱：</b>${e(copy.weaken)}</p><p class="guide-meta"><b>边界：</b>${e(copy.boundary)}</p></details>`}).join('')}</div></section>`;
 };
 const natalFoundation=ch=>{
   const dayMaster=G[ch.p[2][0]],monthCommand=Z[ch.p[1][1]],combinationKey=`${dayMaster}|${monthCommand}`;
   return {dayMaster,monthCommand,combinationKey,dayMasterCopy:dayMasterLibrary[dayMaster],monthCommandCopy:monthCommandLibrary[monthCommand],combination:dayMasterMonthLibrary[combinationKey]};
 };
 const natalFoundationCompact=ch=>{
   const base=natalFoundation(ch);
   if(!base.combination)return '';
   return `<aside class="editorial-foundation-compact"><b>${e(base.dayMaster)}日主 × ${e(base.monthCommand)}月底盘：</b>${e(base.combination.coreConflict)} <span>${e(base.combination.adjustment)}</span></aside>`;
 };
 const natalFoundationMarkup=(ch,{compact=false}={})=>{
   const base=natalFoundation(ch),day=base.dayMasterCopy,month=base.monthCommandCopy,pair=base.combination;
   if(!day||!month||!pair)return '';
   if(compact)return natalFoundationCompact(ch);
   return `<section class="guide-paragraph editorial-foundation-card"><div class="editorial-pair-kicker">出生底盘 · 先看承载，再叠加十神</div><h4>${e(base.dayMaster)}日主 × ${e(base.monthCommand)}月：${e(pair.label)}</h4><p class="editorial-position-lead">${e(pair.coreConflict)}</p><p class="guide-meta">日主说明基本承载方式，不等于固定性格；月令说明出生节令与环境底色，也不等于结果。下面的组合判断会先定气候与承载，再让十神、格局和岁运继续修正。</p><div class="editorial-foundation-grid"><article><h5>${e(base.dayMaster)}日主怎样承载事情</h5><p><b>核心意象：</b>${e(day.coreImage)}</p><p><b>行动方式：</b>${e(day.actionStyle)}</p><p><b>优势：</b>${e(day.strengths)}</p><p><b>失衡时：</b>${e(day.imbalance)}</p><p><b>寒暖偏好：</b>${e(day.temperaturePreference)}</p><p><b>最需条件：</b>${e(day.requirements)}</p></article><article><h5>${e(base.monthCommand)}月给了什么环境底色</h5><p><b>季节气候：</b>${e(month.seasonClimate)}</p><p><b>当令主气：</b>${e(month.rulingQi)}</p><p><b>核心偏向：</b>${e(month.coreBias)}</p><p><b>最需调节：</b>${e(month.adjustment)}</p><p><b>常见误判：</b>${e(month.misconception)}</p></article></div><div class="editorial-foundation-conclusion"><h5>两者合看后的关键结论</h5><p><b>气候与承载：</b>${e(pair.climateCapacity)}</p><p><b>核心矛盾：</b>${e(pair.coreConflict)}</p><p><b>优先调节：</b>${e(pair.adjustment)}</p><p><b>最容易误判：</b>${e(pair.misconception)}</p></div><details class="guide-proof"><summary>用现实经历核对这层底盘</summary><p><b>核对日主：</b>${e(day.checkQuestion)}</p><p><b>核对月令：</b>${e(month.checkQuestion)}</p></details></section>`;
 };
 const elementStateLabel=percent=>percent>=32?'过强':percent>=23?'偏强':percent<=6?'过弱或不现':percent<=13?'偏弱':'相对居中';
 const elementSnapshot=(ch,extraPillars=[])=>{
   const raw=scores(ch,20),values=E.map(name=>raw[name]);
   extraPillars.forEach(([g,z])=>{values[E.indexOf(GE[g])]++;values[E.indexOf(ZE[z])]++;});
   const total=values.reduce((sum,value)=>sum+value,0)||1;
   const states=E.map((name,index)=>{const percent=Math.round(values[index]/total*100),state=elementStateLabel(percent),key=state==='相对居中'?'':name+state;return {name,percent,state,key};});
   const flows=[];
   [['生',1],['克',2]].forEach(([mode,step])=>E.forEach((source,index)=>{const target=E[(index+step)%5],key=source+mode+target,sourceState=states[index],targetState=states[(index+step)%5];if(elementFlowLibrary[key]&&sourceState.percent>=7&&targetState.percent>=7)flows.push({key,mode,source,target,sourcePercent:sourceState.percent,targetPercent:targetState.percent,score:sourceState.percent+targetState.percent});}));
   return {thresholds:{overStrong:32,strong:23,weak:13,veryWeak:6},states,flows:flows.sort((a,b)=>b.score-a.score).slice(0,4).map(({score,...item})=>item)};
 };
 const elementStructureMarkup=ch=>{
   const snapshot=elementSnapshot(ch),notable=snapshot.states.filter(item=>item.key&&elementStateLibrary[item.key]).sort((a,b)=>Math.abs(b.percent-20)-Math.abs(a.percent-20)).slice(0,3);
   if(!notable.length)return `<section class="guide-paragraph editorial-elements"><h4>五行结构：本盘没有跨过本版观察阈值</h4><p class="guide-meta">${e(fiveElementWeightNote)}与下方十神线索模型的百分比分母、用途不同。</p><p>五行占比都落在本页的中间观察区，因此不强行套用“偏强”“偏弱”文案。仍需结合月令、日主承载与具体流转关系继续判断。</p><p class="guide-meta">本页公开阈值：32%及以上记过强，23%及以上记偏强，13%及以下记偏弱，6%及以下记过弱或不现。它们是产品组织文案的相对权重阈值，不是古籍常数或科学测量。</p></section>`;
   return `<section class="guide-paragraph editorial-elements"><div class="editorial-pair-kicker">五行结构模型 · 相对加权占比</div><h4>不是缺什么补什么，而是看力量怎样被使用</h4><p class="guide-meta">${e(fiveElementWeightNote)}与下方十神线索模型的百分比分母、用途不同。</p><div class="editorial-element-grid">${notable.map(item=>{const copy=elementStateLibrary[item.key];return `<article><div class="editorial-element-title"><b style="color:${C[item.name]}">${e(item.name)} ${item.percent}%</b><span>${e(item.state)}</span></div><p class="editorial-position-lead">${e(copy.directConclusion)}</p><p>${e(copy.behavior)}</p><h5>条件配合得当时</h5><p>${e(copy.favorableConditions)}</p><h5>支持不足时的核对事项</h5><p>${e(copy.risk)}</p><p class="guide-meta"><b>不能直接推出：</b>${e(copy.boundary)}</p></article>`}).join('')}</div><p class="guide-meta">本页公开阈值：32%及以上记过强，23%及以上记偏强，13%及以下记偏弱，6%及以下记过弱或不现。占比只描述这套模型里的相对结构，不是吉凶、体质、能力或现实能量的测量。</p></section>`;
 };
 const patternName=assessment=>assessment.primary==='建禄格'?'比肩格':assessment.primary;
 const patternCopyMarkup=(name,{catalog=false}={})=>{
   const copy=patternLibrary[name];
   if(!copy)return '';
   const formation=copy.formationConditions?`<article><h5>成立条件</h5>${paragraphs(copy.formationConditions)}</article>`:'';
   return `<div class="editorial-pattern-copy" data-editorial-source="${e(copy.id)}"><div class="editorial-pair-kicker">${e(name)}${catalog?' · 资料检索':''}</div><div class="editorial-conditions ${formation?'':'editorial-condition-single'}">${formation}<article><h5>不成立或需要改判</h5>${paragraphs(copy.failureConditions)}</article></div><p class="guide-meta">先核上述条件。下面是这个类型的传统解释素材，不是已验证的个人结论。</p><p class="editorial-position-lead">${e(copy.plainDefinition)}</p><p>${e(copy.directConclusion)}</p><div class="editorial-conditions"><article><h5>条件配合较顺时的观察方向</h5>${paragraphs(copy.wellUsed)}</article><article><h5>条件不足时的核对事项</h5>${paragraphs(copy.misused)}</article></div><details class="guide-proof"><summary>事业学习、关系家庭与岁运触发</summary><h5>事业与学习</h5>${paragraphs(copy.workAndLearning)}<h5>关系与家庭</h5>${paragraphs(copy.relationshipAndFamily)}<h5>大运流年怎样引动</h5>${paragraphs(copy.periodTrigger)}</details><details class="guide-proof"><summary>用经历核对，遇到反例怎样修正</summary>${paragraphs(copy.checkAndCounterexample)}</details></div>`;
 };
 const patternStructureMarkup=(ch,{catalog=false}={})=>{
   const assessment=patternAssessment(ch),name=patternName(assessment),copy=patternLibrary[name];
   if(!copy)return '';
   const names=[...new Set([...assessment.pairings.map(item=>item.name),...assessment.concerns.flatMap(text=>['官杀混杂','伤官见官','枭神夺食'].filter(item=>text.startsWith(item)))])].filter(item=>item!==name&&patternLibrary[item]);
   const catalogMarkup=catalog?`<details class="editorial-pattern-catalog"><summary>查看全部 ${Object.keys(patternLibrary).length} 种格局与组合文案</summary><p class="guide-meta">此处是文案资料检索；选择名称不会改变当前命盘的主格局。</p><label>选择格局或组合 <select id="editorial-pattern-select">${Object.keys(patternLibrary).map(item=>`<option value="${e(item)}">${e(item)}</option>`).join('')}</select></label><div id="editorial-pattern-reference"></div></details>`:'';
   return `<section class="guide-paragraph editorial-pattern"><h4>命格结论：${e(assessment.primary)}</h4><p class="pattern-formation-status">${e(assessment.formation.summary)}</p><p class="guide-meta">${e(assessment.formation.boundary)}${assessment.primary==='建禄格'?'资料中“比肩格”条目以建禄为成立条件，本页据此对应。':''}</p><details class="guide-proof"><summary>传统资料对照：${e(name)}的常见条件与解释</summary><p class="guide-meta">本段为传统资料的条件说明，不覆盖上方本盘逐项核验结论；未满足的配合不套用“条件较顺”文案。</p>${patternCopyMarkup(name)}</details>${names.length?`<div class="editorial-pattern-clues"><h5>本盘条件通过的组合资料</h5>${names.map(item=>`<details><summary>${e(item)} · 查看传统资料</summary>${patternCopyMarkup(item)}</details>`).join('')}</div>`:''}${catalogMarkup}</section>`;
 };
 window.editorialPatternMarkup=ch=>patternStructureMarkup(ch,{catalog:true});
 window.editorialPeriodSignal=(ch,gz,kind)=>{
   if(!gz||!timeScaleLibrary[kind])return null;
   const stemIndex=GI[gz[0]],branchIndex=Z.indexOf(gz[1]);
   if(stemIndex===undefined||branchIndex<0)return null;
   const stemGod=god(ch.p[2][0],stemIndex),branchGod=god(ch.p[2][0],GI[H[branchIndex][0]]);
   return {kind,gz,stemGod,branchGod,headline:neutralThemes[stemGod]+(stemGod===branchGod?'':' × '+neutralThemes[branchGod]),capacity:capacitySummary(ch),originHas:occurrenceSummary(ch,stemGod).all.length>0};
 };
 window.editorialElementFlow=(source,target)=>elementFlowLibrary[source+'生'+target]||elementFlowLibrary[source+'克'+target]||null;
 window.editorialElementState=(ch,element)=>{const item=elementSnapshot(ch).states.find(state=>state.name===element);return item?{...item,copy:item.key?elementStateLibrary[item.key]||null:null}:null;};
 window.editorialElementSnapshot=elementSnapshot;
 window.editorialSnapshot=ch=>{
   const gods=Object.keys(library).filter(name=>occurrenceSummary(ch,name).all.length);
   const decision=patternAssessment(ch);
   return {
     statuses:Object.fromEntries(gods.map(name=>[name,statusKeys(ch,name)])),
     placements:Object.fromEntries(gods.map(name=>[name,Object.fromEntries(actualPositionKeys(ch,name).filter(key=>placementLibrary[name]?.[key]).map(key=>[key,placementLibrary[name][key]]))])),
     pairs:topPairSignals(ch,6).map(({key,primary,secondary,primaryLocations,secondaryLocations})=>({key,primary,secondary,primaryLocations,secondaryLocations})),
     natalFoundation:natalFoundation(ch),
     elements:elementSnapshot(ch),
     pattern:{version:decision.version,primary:decision.primary,base:decision.base,selection:decision.selection,formation:decision.formation,sources:decision.sources,documentName:patternName(decision),combinationClues:decision.pairings.map(item=>item.name).filter(name=>patternLibrary[name])}
   };
 };

 function hydrateReadingCopy(){
  ensureGodCopy();
  for(const [godName,copy] of Object.entries(library)){
   if(typeof directReadings==='undefined'||!directReadings[godName]||typeof specificGods==='undefined'||!specificGods[godName])continue;
   Object.assign(directReadings[godName],{
     title:neutralThemes[godName],
     scene:readingObservationText(copy.directConclusion+' '+copy.outerBehavior),
     good:readingObservationText(copy.wellUsed),
     hard:readingObservationText(copy.misused+' '+copy.overactive),
     family:readingObservationText(copy.family)
   });
   Object.assign(specificGods[godName],directReadings[godName]);
   // Keep the neutral, reflection-oriented prompts from reading.js. A source
   // paragraph is not a personalized plan merely because a symbol appeared.
   if(typeof topicText!=='undefined'&&topicText[godName])topicText[godName]=[neutralThemes[godName],policy?.neutralPrompts[godName]?.[1]||policy?.tenGods[godName]?.question||topicText[godName][1]];
  }
 }
 hydrateReadingCopy();
 window.addEventListener('gx:editorial-loaded',hydrateReadingCopy);

 const originalPlainReading=plainReading;
 plainReading=function(d,ch,w,temp){
   const candidate=patternAssessment(ch).chosen.god,copy=library[candidate],summary=weightSummary(ch,candidate),base=originalPlainReading(d,ch,w,temp);
   const evidence=summary.list.length?summary.list.map(item=>item.label).join('、'):'月令格局取用';
   const pairSignal=topPairSignals(ch,8).find(item=>item.primary===candidate||item.secondary===candidate);
   const pairSection=pairSignal?pairMarkup(ch,candidate,pairSignal.primary===candidate?pairSignal.secondary:pairSignal.primary,{title:'命格主线与另一股力量怎样互相改写'}):'';
   return `<div class="editorial-version">本地规则解读</div><h3>${e(neutralThemes[candidate])} · ${e(candidate)}线索</h3>${schemaMarkup(ch,candidate)}${capacityMarkup(ch)}${natalFoundationMarkup(ch)}${elementStructureMarkup(ch)}${patternStructureMarkup(ch)}<article class="reading-section"><h4>为什么这张盘先读这一条</h4><p class="guide-meta">${e(tenGodWeightNote)}</p><p>月令类型取到${e(candidate)}，本盘相关位置为${e(evidence)}；十神线索模型中的阅读占比约 ${summary.percent}%。位置线索为“${stateLabel(summary.state)}”，并未验证现实经历。</p>${paragraphs(stateCopy(copy,summary.state))}</article>${pairSection}<details class="guide-proof editorial-foundation"><summary>查看基础排盘、五行和调候依据</summary>${base}</details>${footer()}`;
 };

 detailedGod=function(ch,godName,label){
   const copy=library[godName],summary=weightSummary(ch,godName),locations=summary.list.map(item=>item.label);
   const domains=[['工作事业',copy.work],['学习与创作',copy.learning],['财富与资源',copy.wealth],['关系与婚恋',copy.relationship],['家庭与亲缘',copy.family],['情绪与压力',copy.emotion]];
   const conclusion=summary.independent>=2||label==='全盘'?copy.directConclusion:`这里目前只有一处直接线索，先把它读成需要核对的倾向：${copy.directConclusion}`;
   const pairSections=topPairSignals(ch,10).filter(item=>item.primary===godName||item.secondary===godName).slice(0,2).map(item=>pairMarkup(ch,godName,item.primary===godName?item.secondary:item.primary,{title:'它与盘中另一股力量怎样互动'})).join('');
   return `<div class="editorial-version">十神关系 · 位置与配合</div><h3>${e(label)} · ${e(godName)}</h3><p class="guide-deck">${e(neutralThemes[godName])}</p>${schemaMarkup(ch,godName)}${capacityMarkup(ch)}${natalFoundationMarkup(ch,{compact:true})}${placementMarkup(ch,godName,label)}${statusMarkup(ch,godName)}${pairSections}<section class="guide-paragraph"><h4>按现实场景核对</h4><div class="editorial-domains">${domains.map(([title,text])=>`<details><summary>${e(title)}</summary>${paragraphs(text)}</details>`).join('')}</div></section><details class="guide-proof"><summary>什么情况下不应套用这段</summary>${paragraphs(copy.notApplicable)}<p>本盘位置：${e(locations.join('、')||'原局未见')}。位置、透藏与现实基础不一致时，应撤回这项解释。</p></details>${footer()}`;
 };

 guideArticle=function(d,ch,w,temp,topic){
   const evidence=topicEvidence(ch,topic),primary=evidence[0]?.god,secondary=evidence[1]?.god;
   if(!primary)return `<h3>${e(topic.title)}</h3><h4>定义</h4><p>这个入口按${e(topic.title)}相关十神整理核对问题。</p><h4>你的情况</h4><p>本盘在这一主题下未检出本版设定的直接十神线索。</p><h4>分情况</h4><p>若你已有相关经历，可以用真实记录讨论；若没有对应经历，就保留为术语阅读，不推定能力或事件。</p>${footer()}`;
   const copy=library[primary],summary=weightSummary(ch,primary),[domainLabel,domainKey]=topicFields[topic.id]||['现实表现','outerBehavior'];
   const secondaryCopy=secondary?library[secondary]:null;
   const pairSection=secondary?pairMarkup(ch,primary,secondary,{title:`${domainLabel}中的双重作用`}):'';
   return `<div class="editorial-version">本地规则解读 · 基础＋落位＋状态＋组合</div><h3>${e(topic.title)} · ${e(primary)}线索</h3>${capacityMarkup(ch)}<p class="editorial-lead">本篇从“${e(neutralThemes[primary])}”切入；下面的表现以支持与配合条件为前提，不是既定个人结论。</p>${natalFoundationMarkup(ch,{compact:true})}<section class="guide-paragraph"><h4>可以核对哪些条件性场景</h4>${paragraphs(copy[domainKey])}<h4>为什么先看${e(primary)}</h4><p>${e(primary)}见于${e(evidence[0].signals.map(signal=>signal.label).join('、'))}，位置线索为“${stateLabel(summary.state)}”。${secondary?`${e(secondary)}同时见于${e(evidence[1].signals.map(signal=>signal.label).join('、'))}。`:''}</p><p class="guide-meta">${e(tenGodWeightNote)}</p><p>${e(guideInteraction(ch,primary,secondary))}</p></section>${statusMarkup(ch,primary)}${pairSection}<section class="guide-paragraph"><h4>支持到位时，${e(domainLabel)}的观察方向</h4>${paragraphs(copy.wellUsed)}<h4>支持不足时的核对事项</h4>${paragraphs(copy.misused)}${secondaryCopy?`<h4>${e(secondary)}带来的另一层观察</h4>${paragraphs(secondaryCopy[domainKey])}`:''}</section><section class="guide-paragraph"><h4>现在就能做的事</h4>${paragraphs(copy.action)}<h4>拿什么经历来核对</h4>${paragraphs(copy.checkQuestions)}</section><details class="guide-proof"><summary>判断边界与不适用条件</summary>${paragraphs(copy.notApplicable)}</details>`;
 };

 const guideArticleWithDetails=guideArticle;
 guideArticle=function(d,ch,w,temp,topic){const primary=topicEvidence(ch,topic)[0]?.god;return (primary?schemaMarkup(ch,primary):'')+guideArticleWithDetails(d,ch,w,temp,topic)+(primary?footer():'');};
 periodReading=function(gz,ch,kind,cycleGz){
   if(!gz)return '<p>这一段尚未进入第一步大运，先看童限和真实成长环境；各流年仍可单独查看。</p>';
   const signal=window.editorialPeriodSignal(ch,gz,kind);
   if(!signal)return '<p>这一时段的干支或时间层级未能识别。</p>';
   const {stemGod,branchGod,originHas}=signal,branchIndex=Z.indexOf(gz[1]);
   const copy=library[stemGod],branchCopy=library[branchGod],periodCopy=kind==='小运'?{favorableConditions:'先核对小运干支与原局的接应位置，再与同年流年及当前大运比较；线索一致仍须有实际支持，不将多层重复当成结果保证。',risk:'小运与流年属于不同取法。没有现实记录或承接条件时，不单独套用年度吉凶、性格或事件结论。'}:periodLibrary[stemGod]?.[kind],scale=timeScaleLibrary[kind];
   if(!periodCopy||!scale)return '<p>这一时段没有对应的文案。</p>';
   const cycleText=kind!=='大运'&&cycleGz?`所选时段处在 ${e(cycleGz)} 大运中。`:'';
   const periodState=originHas?'岁运重复原局':'岁运新出现',periodModifier=statusLibrary[periodState];
const pairSection=['大运','流年'].includes(kind)?pairMarkup(ch,stemGod,branchGod,{title:`${kind}天干与地支本气的合读`,context:`${gz}${kind}阶段组合`,evidenceText:`${gz}中，天干${gz[0]}落${stemGod}，地支${gz[1]}的本气${H[branchIndex][0]}落${branchGod}`}):'';
   const short=kind==='流日'||kind==='流时'||kind==='小运';
   const originText=originHas?`原局已经有${stemGod}位置线索，本层再次出现，只提示要核对同一主题是否被现实任务放大。重复不等于有利，也不等于失衡；要看原有支持、位置与当前安排能否衔接。`:`原局未见${stemGod}位置线索，本层带来一个新增观察主题。先核对它与原局的承接条件，不能据此认定你必然出现新的性格、职责或经历。`;
   return `<section class="guide-paragraph direct-reading editorial-period editorial-period-${e(kind)}"><div class="editorial-version">${e(kind)} · 天干与地支本气合读</div><h4>${e(gz)}${e(kind)}：${e(signal.headline)}</h4>${capacityMarkup(ch)}<p class="guide-meta">这是本层的观察主题，不承诺阶段收益，也不预告具体事件。条件配合和条件不足是两种待核对情境，并非同时认定你的状态。</p>${short?`<details class="guide-proof editorial-period-more"><summary>展开这一时段的场景与判断条件</summary>`:''}<p class="direct-lead"><b>这一层先看：</b>${e(scale.focus)}</p><p class="guide-meta">以${e(G[ch.p[2][0]])}日主为参照，${e(gz[0])}是${e(stemGod)}；${e(gz[1])}本气${e(H[branchIndex][0])}是${e(branchGod)}。${cycleText}</p><h5>先把主题转成可核对的问题</h5><p>${e(topicText[stemGod][1])}</p>${stemGod!==branchGod?`<p>${e(topicText[branchGod][1])}</p>`:''}<p class="guide-meta">下列是传统资料中的条件清单，并未自动验证你的盘满足哪一组；不能跳过条件，把其中的表现当成阶段结果。</p><div class="editorial-conditions"><article><h5>支持到位时的观察条件</h5>${paragraphs(periodCopy.favorableConditions)}</article><article><h5>支持不足时的核对事项</h5>${paragraphs(periodCopy.risk)}</article></div><h5>${originHas?'原局已有这股力量':'原局未见这股力量'}，此次怎样核对</h5><p>${e(originText)}</p>${branchGod!==stemGod?`<details class="guide-proof"><summary>地支${e(branchGod)}怎样修正天干主线</summary><p>${e(guideInteraction(ch,stemGod,branchGod))}</p><p>这里只核对两条主题是否衔接，不把地支本气的通用性格文案直接套成阶段结果。</p></details>`:''}${periodModifier?`<details class="guide-proof"><summary>${e(periodState)}的状态修正</summary>${paragraphs(periodModifier.meaning)}${paragraphs(periodModifier.boundary)}</details>`:''}<details class="guide-proof"><summary>这层时间能判断什么、不能判断什么</summary><p><b>可讨论：</b>本层干支主题、与原局同见或新增的关系，以及支持条件是否接得上。</p><p><b>不宜据此断定：</b>个人经历、职业或关系结果；短时标签不能代替长期背景与现实资料。</p><p><b>与上层的关系：</b>${e(scale.parentRelation)}</p><p class="guide-meta">${e(scale.suggestedLength)}</p></details>${short?'</details>':''}</section>${pairSection}`;
 };
 const periodWithDetails=periodReading;
 periodReading=function(gz,ch,kind,cycleGz){const signal=window.editorialPeriodSignal(ch,gz,kind);return (signal?schemaMarkup(ch,signal.stemGod):'')+periodWithDetails(gz,ch,kind,cycleGz)+footer();};
 window.editorialLoadNeeds=(ch)=>({tenGodPairs:topPairSignals(ch,6).map(item=>item.key),glossary:godOrder.filter(name=>occurrenceSummary(ch,name).all.length)});
 const editorialBeforeRender=render;
 render=function(d,ch,w,temp){
   hydrateReadingCopy();
   const answer=editorialBeforeRender(d,ch,w,temp),fate=document.querySelector('#patterns .fate-assessment');
   const meters=document.querySelector('.specific-bars'),meterHelp=meters?.previousElementSibling;
   if(meterHelp){
    meterHelp.textContent=tenGodWeightNote+' 四舍五入后合计约100%，点选可继续阅读。';
    if(meterHelp.previousElementSibling?.tagName==='H3')meterHelp.previousElementSibling.textContent='十神线索 · 阅读占比';
    meters.querySelectorAll('[role="meter"]').forEach(meter=>meter.setAttribute('aria-label',meter.closest('button').dataset.specificGod+'十神线索阅读占比'));
   }
   if(fate)fate.insertAdjacentHTML('beforeend',`<details class="guide-proof pattern-deep-dive"><summary>展开主格局的完整解读与各项条件</summary>${patternStructureMarkup(ch,{catalog:true})}</details>`);
   const select=document.querySelector('#editorial-pattern-select');
   if(select){let request=0;select.onchange=async()=>{const name=select.value,id=++request,host=document.querySelector('#editorial-pattern-reference');if(!host)return;host.innerHTML='<p role="status">正在载入这一篇…</p>';try{await window.GuanxiangEditorial?.ensure('patterns',[name]);if(id===request&&host.isConnected)host.innerHTML=patternCopyMarkup(name,{catalog:true})+footer();}catch{if(id===request&&host.isConnected)host.innerHTML='<p role="status">这一篇暂时无法载入。请重新选择以重试；基础排盘仍可使用。</p>';}};}
   const replacePreservingOpen=(host,html)=>{const opened=new Set([...host.querySelectorAll('details[open]')].map(node=>node.querySelector(':scope > summary')?.textContent));host.innerHTML=html;for(const node of host.querySelectorAll('details'))if(opened.has(node.querySelector(':scope > summary')?.textContent))node.open=true;};
   let godRequest=0;
   document.querySelectorAll('.specific-host [data-specific-god]').forEach(button=>{const before=button.onclick;button.onclick=async event=>{
    before?.call(button,event);const id=++godRequest,name=button.dataset.specificGod,label=button.dataset.specificLabel,host=document.querySelector('#specific-article');if(!host)return;
    const pairs=topPairSignals(ch,10).filter(item=>item.primary===name||item.secondary===name).slice(0,2).map(item=>item.key),position=positionKey(ch,label),placements=(position?[position]:actualPositionKeys(ch,name)).map(key=>name+'/'+key);
    try{await Promise.all([window.GuanxiangEditorial?.ensure('tenGods',[name]),window.GuanxiangEditorial?.ensure('tenGodPairs',pairs),window.GuanxiangEditorial?.ensure('placements',placements)]);if(id===godRequest&&host.isConnected)replacePreservingOpen(host,detailedGod(ch,name,label));}
    catch{if(id===godRequest&&host.isConnected)host.insertAdjacentHTML('beforeend','<p role="status">延伸解读暂时离线，当前保留基础定义与条件。重新点选可重试。</p>');}
   };});
   let topicRequest=0;
   document.querySelectorAll('#reading-guide [data-topic]').forEach(button=>{const before=button.onclick;button.onclick=async event=>{
    before?.call(button,event);const id=++topicRequest,topic=readingTopics.find(item=>item.id===button.dataset.topic),host=document.querySelector('#guide-article');if(!topic||!host)return;
    const evidence=topicEvidence(ch,topic),names=evidence.slice(0,2).map(item=>item.god),pairs=names.length===2?[pairKey(...names)]:[];
    try{await Promise.all([window.GuanxiangEditorial?.ensure('tenGods',names),window.GuanxiangEditorial?.ensure('tenGodPairs',pairs)]);if(id===topicRequest&&host.isConnected)replacePreservingOpen(host,guideArticle(d,ch,w,temp,topic));}
    catch{if(id===topicRequest&&host.isConnected)host.insertAdjacentHTML('beforeend','<p role="status">延伸主题暂时离线，当前保留条件核对入口。重新点选可重试。</p>');}
   };});
   return answer;
 };
})();
