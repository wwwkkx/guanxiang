/* Conditional selectors for the editor's relationship, climate and life-topic copy. */
(function(){
 if(typeof GX_EDITORIAL_COPY==='undefined'||!GX_EDITORIAL_COPY.stemBranchRelations)return;
 const policy=window.GuanxiangEditorialPolicy;
 const view=module=>policy?.moduleView(module,GX_EDITORIAL_COPY[module]||{})||GX_EDITORIAL_COPY[module]||{};
 const relationCopy=view('stemBranchRelations');
 const climateCopy=view('climatePatterns');
 const lifeCopy=view('lifeTopics');
 const escape=value=>guideEscape(typeof readingObservationText==='function'?readingObservationText(value):value);
 const paragraphs=value=>String(value||'').split(/\n{2,}/).filter(Boolean).map(part=>`<p>${escape(part)}</p>`).join('');
 const footer=()=>`<footer class="editorial-reading-footer"><p>${escape(policy?.disclaimer||'当前内容为免费内容，仅供娱乐中探索自我，不等于专业测评，不代表价值评判，无任何现实指导意义。')}</p></footer>`;
 const schemaIntro=(entry={},situation)=>`<h5>定义</h5><p>${escape(entry.reading?.definition||entry.definition||entry.structure||entry.headline||'这是传统内容的核对入口。')}</p><h5>你的情况</h5><p>${escape(situation)}</p><h5>分情况</h5>`;
 const positions=['年柱','月柱','日柱','时柱'];
 const branchPairs={
  地支六合:[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],
  地支六冲:[[0,6],[1,7],[2,8],[3,9],[4,10],[5,11]],
  地支六害:[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]],
  地支相破:[[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]],
  地支相刑:[[0,3],[2,5],[5,8],[2,8],[1,10],[7,10],[1,7]]
 };
 const trioGroups=[
  {name:'地支三合',branches:[8,0,4]},{name:'地支三合',branches:[2,6,10]},
  {name:'地支三合',branches:[5,9,1]},{name:'地支三合',branches:[11,3,7]},
  {name:'地支三会',branches:[2,3,4]},{name:'地支三会',branches:[5,6,7]},
  {name:'地支三会',branches:[8,9,10]},{name:'地支三会',branches:[11,0,1]}
 ];
 const relationPriority=['岁运并临','天克地冲','反吟','伏吟','地支三合','地支三会','天合地合','地支六冲','冲而发动','冲开库气','地支六合','天干五合','地支相刑','地支六害','地支相破','地支半合','空亡','墓库被引动','天干相克','天干同类并见','同柱干支相克','同柱干支生扶'];
 const matches=(pairs,a,b)=>a!==b&&pairs.some(pair=>pair.includes(a)&&pair.includes(b));
 const controls=(a,b)=>E[(E.indexOf(a)+2)%5]===b;
 const stemsCombine=(a,b)=>Math.abs(a-b)===5;
 const branchClash=(a,b)=>Math.abs(a-b)===6;
 const parseGz=gz=>{const g=G.indexOf(gz?.[0]),z=Z.indexOf(gz?.[1]);return g<0||z<0?null:[g,z];};
 function relationSignals(ch,period){
  const extras=period?.gz?parseGz(period.gz):null;
  const pillars=ch.p.map((p,index)=>({p,label:positions[index],extra:false}));
  if(extras)pillars.push({p:extras,label:period.kind,extra:true});
  const found=new Map();
  const add=(name,evidence,conditional=false)=>{
   if(!relationCopy[name])return;
   const item=found.get(name)||{name,evidence:[],conditional:false};
   if(!item.evidence.includes(evidence))item.evidence.push(evidence);
   item.conditional ||= conditional;
   found.set(name,item);
  };
  for(const item of pillars){
   if(period&&!item.extra)continue;
   const [g,z]=item.p,stem=GE[g],branch=ZE[z],label=`${item.label}${G[g]}${Z[z]}`;
   if(stem===branch||E[(E.indexOf(stem)+1)%5]===branch||E[(E.indexOf(branch)+1)%5]===stem)add('同柱干支生扶',label);
   if(controls(stem,branch)||controls(branch,stem))add('同柱干支相克',label);
  }
  for(let i=0;i<pillars.length;i++)for(let j=i+1;j<pillars.length;j++){
   const a=pillars[i],b=pillars[j];
   if(period&&!a.extra&&!b.extra)continue;
   const [ag,az]=a.p,[bg,bz]=b.p;
   const label=`${a.label}${G[ag]}${Z[az]} 与 ${b.label}${G[bg]}${Z[bz]}`;
   const combined=stemsCombine(ag,bg),clashed=branchClash(az,bz),paired=matches(branchPairs.地支六合,az,bz);
   if(combined)add('天干五合',label,Math.abs(i-j)>1&&!period);
   if(controls(GE[ag],GE[bg])||controls(GE[bg],GE[ag]))add('天干相克',label);
   if(GE[ag]===GE[bg])add('天干同类并见',label);
   if(paired)add('地支六合',label,Math.abs(i-j)>1&&!period);
   if(clashed)add('地支六冲',label);
   for(const name of ['地支六害','地支相破','地支相刑'])if(matches(branchPairs[name],az,bz))add(name,label);
   if(az===bz&&[4,6,9,11].includes(az))add('地支相刑',label);
   if(ag===bg&&az===bz)add('伏吟',label);
   if(clashed&&(controls(GE[ag],GE[bg])||controls(GE[bg],GE[ag]))){
    add('反吟',label,true);add('天克地冲',label,true);
   }
   if(combined&&paired)add('天合地合',label,true);
   if(period&&clashed){
    add('冲而发动',label,true);
    if([1,4,7,10].includes(az)&&[1,4,7,10].includes(bz))add('冲开库气',label,true);
   }
  }
  const branchSet=new Set(pillars.map(item=>item.p[1]));
  for(const group of trioGroups){
   const present=group.branches.filter(branch=>branchSet.has(branch));
   if(period&&!group.branches.includes(extras?.[1]))continue;
   if(present.length===3)add(group.name,`${group.branches.map(index=>Z[index]).join('')}齐支`,true);
   if(group.name==='地支三合'&&present.length===2&&present.includes(group.branches[1]))add('地支半合',`${present.map(index=>Z[index]).join('')}，仍缺${Z[group.branches.find(index=>!present.includes(index))]}`,true);
  }
  if(period&&extras){
   const z=extras[1];
   if([1,4,7,10].includes(z)&&ch.p.some(([,branch])=>branch===z||branchClash(branch,z)))add('墓库被引动',`${period.kind}${period.gz}涉及${Z[z]}库`,true);
   if(period.kind==='流年'&&period.cycleGz===period.gz)add('岁运并临',`大运和流年同为${period.gz}`,true);
  }else if(!period&&typeof LunarUtil!=='undefined'){
   const day=ch.p[2],empty=LunarUtil.getXunKong(G[day[0]]+Z[day[1]]);
   ch.p.forEach(([,z],index)=>{if(index!==2&&empty.includes(Z[z]))add('空亡',`日柱${G[day[0]]}${Z[day[1]]}查空亡${empty}，${positions[index]}见${Z[z]}`,true);});
  }
  return [...found.values()].sort((a,b)=>relationPriority.indexOf(a.name)-relationPriority.indexOf(b.name)).map(item=>({...item,evidence:item.evidence.slice(0,5)}));
 }
 const climateTemperature=(d,w)=>({cold:3,cool:10,mild:19,hot:30}[d?.climate]??(Number.isFinite(w?.feel)?w.feel:Number.isFinite(w?.temp)?w.temp:null));
 function climateSignal(ch,d,w){
  d=d||{};w=w||{};
  const month=ch.p[1][1],winter=[11,0,1].includes(month),summer=[5,6,7].includes(month),wet=[1,4].includes(month),dry=[7,10].includes(month);
  const fire=ch.p.some(([g,z])=>GE[g]==='火'||H[z].some(h=>GE[GI[h]]==='火'));
  const water=ch.p.some(([g,z])=>GE[g]==='水'||H[z].some(h=>GE[GI[h]]==='水'));
  const temperature=climateTemperature(d,w),humidity=Number.isFinite(w?.hum)?w.hum:null;
  const evidence=[`${Z[month]}月令`,fire?'原局见火':'原局未见火',water?'原局见水':'原局未见水'];
  const climateLabels={cold:'当时明显寒冷',cool:'当时偏凉',mild:'当时较温和',hot:'当时炎热'};
  if(climateLabels[d.climate])evidence.push(`用户选择的寒暖情境：${climateLabels[d.climate]}（不是实测气温）`);
  if(Number.isFinite(w?.temp))evidence.push(`当地再分析气温约 ${w.temp}℃`);
  if(humidity!==null)evidence.push(`相对湿度约 ${humidity}%`);
  const matched=[];
  const add=name=>{if(climateCopy[name]&&!matched.includes(name))matched.push(name);};
  if(winter)add(fire?'寒而有暖源':'寒而无暖源');
  if(summer)add(water?'热而有润泽':'热而无润泽');
  if(dry)add(water?'燥而得水':'燥而水弱');
  if(wet)add(fire?'湿而得火':'湿而火弱');
  if(winter&&humidity!==null&&humidity>=75)add('寒湿并见');
  if(summer&&humidity!==null&&humidity<=35)add('燥热并见');
  if(temperature!==null){
   if(Number(d.lat)<=25&&temperature>=18)add('南方温暖环境');
   if(Number(d.lat)>=35&&temperature<=8)add('北方寒冷环境');
   if((winter&&temperature<=10)||(summer&&temperature>=25))add('出生地气候与节令一致');
   if((winter&&temperature>=18)||(summer&&temperature<=15))add('出生地气候与节令相反');
  }
  if(Number.isFinite(w?.elevation)&&w.elevation>=1500){add('高海拔昼夜温差');evidence.push(`气象网格海拔约 ${Math.round(w.elevation)} 米`);}
  return {names:matched.slice(0,5),evidence,scenario:d.climate||'auto',reanalysisTemperature:Number.isFinite(w?.temp)?w.temp:null,humidity,elevation:Number.isFinite(w?.elevation)?w.elevation:null,source:w?.source||'无历史气象资料',season:Z[month]};
 }
 window.editorialClimateSignal=climateSignal;
 const topicGods={
  事业方向:['正官','七杀','食神','伤官'],岗位职责:['正官','七杀','正印'],管理与领导:['正官','七杀','正印'],团队协作:['比肩','劫财','正官'],创业与项目:['食神','伤官','偏财','七杀'],
  学习与考试:['正印','偏印','食神'],研究与深造:['正印','偏印','伤官'],创作与表达:['食神','伤官','偏印'],
  固定收入与经营:['正财','食神','正官'],机会资源与副业:['偏财','食神','伤官'],投资交易与风险:['偏财','劫财','七杀'],合同规则与权责:['正官','正印','正财'],
  恋爱:['正财','偏财','正官','七杀'],婚姻与长期关系:['正财','正官','正印'],父母与早年家庭:['正印','偏印','正官'],兄弟姐妹与同辈:['比肩','劫财'],
  子女与晚辈:['食神','伤官','正官'],朋友与社交:['比肩','劫财','食神'],迁移出行与环境变化:['七杀','偏财','伤官'],住房与生活安置:['正印','正财','偏财'],
  日常节奏与精力分配:['食神','伤官','正印'],情绪与压力反应:['七杀','正官','偏印'],名誉评价与公众形象:['正官','伤官','食神'],长期目标与晚年安排:['正财','正印','食神']
 };
 let currentContext=null,currentLifeTopic='事业方向';
 function lifeSignal(ch,name=currentLifeTopic){
  const signals=guideSignals(ch),gods=topicGods[name]||[],evidence=gods.filter(godName=>signals[godName]?.length).map(godName=>({god:godName,locations:signals[godName].map(item=>item.label).slice(0,4)}));
  return {name,evidence,pillarHint:['恋爱','婚姻与长期关系'].includes(name)?`日支${Z[ch.p[2][1]]}`:name==='子女与晚辈'||name==='长期目标与晚年安排'?`时柱${G[ch.p[3][0]]}${Z[ch.p[3][1]]}`:''};
 }
 function relationCard(item){
  const copy=relationCopy[item.name];
  if(!copy)return '<p>这一关系暂无可用条目，请核对具体字与采用的规则。</p>';
  return `<details class="editorial-module-card"><summary><b>${escape(item.name)}</b><span>${escape(item.evidence[0]||'')}</span></summary>${schemaIntro(copy,item.reference?'正在查阅目录条目，尚未认定本盘命中。':item.evidence.join('；')+'。只检出符号关系，成立门槛与现实资料仍需核对。')}<div class="editorial-conditions"><article><h5>A · 若完整门槛成立</h5>${paragraphs(copy.favorable)}</article><article><h5>B · 若门槛不足或资料相反</h5>${paragraphs(copy.adverse)}</article></div><details class="guide-proof"><summary>成立门槛与解释边界</summary>${paragraphs(copy.threshold)}${paragraphs(copy.boundary)}</details>${footer()}</details>`;
 }
 const relationMarkup=ch=>{
  const items=relationSignals(ch),main=items.slice(0,6),rest=items.slice(6);
  return `<section class="panel editorial-module-section" id="editorial-relations"><div class="editorial-pair-kicker">干支关系 · 本盘实际命中</div><h3>先看到哪两个字，再谈它们怎样作用</h3><p>共检出 ${items.length} 类符号关系。合、冲、刑与空亡不是现实事件通知；“合化成立”“冲开财库”等额外门槛不能由符号命中直接推出。</p><div class="editorial-module-list">${main.map(relationCard).join('')||'<p>本版所查关系未命中，不补写事件情节。</p>'}</div>${rest.length?`<details class="guide-proof"><summary>查看另外 ${rest.length} 类本盘关系</summary><div class="editorial-module-list">${rest.map(relationCard).join('')}</div></details>`:''}<details class="guide-proof"><summary>查阅全部 24 类关系的判断标准</summary><label>选择关系 <select id="editorial-relation-select">${Object.keys(relationCopy).map(name=>`<option>${escape(name)}</option>`).join('')}</select></label><div id="editorial-relation-reference"></div></details></section>`;
 };
 const climateMarkup=signal=>`<section class="panel editorial-module-section" id="editorial-climate"><div class="editorial-pair-kicker">寒暖燥湿 · 节令与出生地</div><h3>这张盘的气候对照</h3><p>${signal.evidence.map(escape).join(' · ')}。资料来源：${escape(signal.source)}。</p><div class="editorial-module-list">${signal.names.map(name=>{const copy=climateCopy[name];return `<details class="editorial-module-card"><summary><b>${escape(name)}</b><span>节令与环境核对</span></summary>${schemaIntro(copy,signal.evidence.join('；')+'。环境资料不改写四柱，也不能证明性格、体质与财运。')}<div class="editorial-conditions"><article><h5>A · 若资料与条件符合</h5>${paragraphs(copy.balanced)}</article><article><h5>B · 若资料不足或相反</h5>${paragraphs(copy.unbalanced)}</article></div><details class="guide-proof"><summary>环境取法与解释边界</summary>${paragraphs(copy.geography)}${paragraphs(copy.boundary)}</details>${footer()}</details>`;}).join('')||'<p>暂无足够资料匹配具体环境条目，先保留月令分析。</p>'}</div><details class="guide-proof"><summary>查阅 ${Object.keys(climateCopy).length} 种气候情境</summary><p>目录检索不会认定出生地具备该条件。</p><label>选择情境 <select id="editorial-climate-select">${Object.keys(climateCopy).map(name=>`<option>${escape(name)}</option>`).join('')}</select></label><div id="editorial-climate-reference"></div></details></section>`;
 const carefulTopics=new Set(['投资交易与风险','合同规则与权责','住房与生活安置','情绪与压力反应','长期目标与晚年安排']);
 function lifeMarkup(ch,name){
  const copy=lifeCopy[name],signal=lifeSignal(ch,name);
  if(!copy)return '';
  const evidence=signal.evidence.flatMap(item=>item.locations.slice(0,2).map(location=>`${item.god}：${location}`));
  const action=carefulTopics.has(name)?'<p>交易比例、诊断或法律安排不能由命盘确定，本页不把它们作为个人操作指令。涉及财务、健康或法律的决定，请依据实际资料及相应专业意见。</p>':paragraphs(copy.action);
  return `<div class="editorial-version" data-editorial-source="${escape(copy.id)}">现实主题 · 条件核对</div><h3>${escape(name)}</h3>${schemaIntro(copy,(evidence.length?evidence.slice(0,5).join('；'):'原局未见本主题预设的优先十神')+(signal.pillarHint?`；${signal.pillarHint}`:'')+'。这些是核对起点，尚未核实你的现实经历。')}<div class="editorial-conditions"><article><h4>A · 若条件配合</h4>${paragraphs(copy.favorable)}</article><article><h4>B · 若条件不足</h4>${paragraphs(copy.risk)}</article></div><details class="guide-proof"><summary>具体条件与反例</summary>${paragraphs(copy.primaryEvidence)}${paragraphs(copy.secondaryEvidence)}${paragraphs(copy.trigger)}${paragraphs(copy.prohibited)}</details><section class="guide-paragraph"><h4>用真实记录核对</h4>${action}</section>`;
 }
 const topicGroups=[
  ['事业与学习',Object.keys(lifeCopy).slice(0,8)],['资源与规则',Object.keys(lifeCopy).slice(8,12)],
  ['关系与家庭',Object.keys(lifeCopy).slice(12,18)],['生活与长期安排',Object.keys(lifeCopy).slice(18)]
 ];
 const beforeNeeds=window.editorialLoadNeeds;
 window.editorialLoadNeeds=(ch,d,w,temp)=>({...beforeNeeds?.(ch,d,w,temp),climatePatterns:climateSignal(ch,d,w).names,lifeTopics:[currentLifeTopic],stemBranchRelations:relationSignals(ch).map(item=>item.name)});
 const originalSnapshot=window.editorialSnapshot;
 window.editorialSnapshot=ch=>({...originalSnapshot(ch),relations:relationSignals(ch),climate:climateSignal(ch,currentContext?.d,currentContext?.w),lifeTopic:lifeSignal(ch)});
 const originalPeriodSignal=window.editorialPeriodSignal;
 window.editorialPeriodSignal=(ch,gz,kind,cycleGz)=>{
  const signal=originalPeriodSignal(ch,gz,kind);
  return signal?{...signal,relations:relationSignals(ch,{gz,kind,cycleGz})}:null;
 };
 const originalPeriodReading=periodReading;
 periodReading=function(gz,ch,kind,cycleGz){
  const base=originalPeriodReading(gz,ch,kind,cycleGz);
  if(!gz||!['大运','流年','流月'].includes(kind))return base;
  const items=relationSignals(ch,{gz,kind,cycleGz}).slice(0,4);
  return base+(items.length?`<details class="guide-proof editorial-period-relations"><summary>${escape(gz)}${escape(kind)}与原局的干支关系 · ${items.length} 条重点</summary><p>先看实际相遇的字，再核对成立条件；只命中关系不等于发生事故、婚变或财务事件。</p><div class="editorial-module-list">${items.map(relationCard).join('')}</div></details>`:'');
 };
 const previousRender=render;
 render=function(d,ch,w,temp){
  currentContext={d,w,temp};
  const result=previousRender(d,ch,w,temp);
  document.querySelector('#editorial-relations')?.remove();
  document.querySelector('#editorial-climate')?.remove();
  document.querySelector('#editorial-life-topics')?.remove();
  document.querySelector('#calendar')?.insertAdjacentHTML('beforeend',relationMarkup(ch));
  document.querySelector('#spacetime')?.insertAdjacentHTML('beforeend',climateMarkup(climateSignal(ch,d,w)));
  const guide=document.querySelector('#reading-guide');
  if(guide){
   guide.insertAdjacentHTML('beforeend',`<section class="panel editorial-module-section" id="editorial-life-topics"><div class="editorial-pair-kicker">现实主题 · 24 个专项</div><h3>选一个你真正关心的问题</h3><p>下方内容按本盘可见的十神和柱位给出核对起点。资料中的场景与触发条件是待验证的假设，不是现实经历。</p><label>选择主题 <select id="editorial-life-select">${topicGroups.map(([group,names])=>`<optgroup label="${escape(group)}">${names.map(name=>`<option value="${escape(name)}">${escape(name)}</option>`).join('')}</optgroup>`).join('')}</select></label><article id="editorial-life-detail" aria-live="polite"></article></section>`);
   const select=guide.querySelector('#editorial-life-select');
   if(lifeCopy[currentLifeTopic])select.value=currentLifeTopic;
   let request=0;
   const update=async()=>{
    const name=select.value,id=++request;currentLifeTopic=name;const detail=guide.querySelector('#editorial-life-detail');
    detail.innerHTML=lifeMarkup(ch,name)+footer();
    if(typeof latestAiContext!=='undefined'&&latestAiContext?.chartSnapshot?.editorialSignals)latestAiContext.chartSnapshot.editorialSignals.lifeTopic=lifeSignal(ch,currentLifeTopic);
    try{await window.GuanxiangEditorial?.ensure('lifeTopics',[name]);if(id===request&&detail.isConnected)detail.innerHTML=lifeMarkup(ch,name)+footer();}catch{if(id===request&&detail.isConnected)detail.insertAdjacentHTML('beforeend','<p role="status">延伸解读暂时离线，当前显示条件核对入口。重新选择可重试。</p>');}
   };
   select.onchange=update;update();
  }
  const relationSelect=document.querySelector('#editorial-relation-select');
  if(relationSelect){let request=0;relationSelect.onchange=async()=>{const name=relationSelect.value,id=++request,detail=document.querySelector('#editorial-relation-reference');detail.innerHTML=relationCard({name,evidence:['目录检索'],conditional:true,reference:true});try{await window.GuanxiangEditorial?.ensure('stemBranchRelations',[name]);if(id===request&&detail.isConnected)detail.innerHTML=relationCard({name,evidence:['目录检索'],conditional:true,reference:true});}catch{if(id===request&&detail.isConnected)detail.insertAdjacentHTML('beforeend','<p role="status">延伸条目暂时离线；重新选择可重试。</p>');}};}
  const climateSelect=document.querySelector('#editorial-climate-select');
  if(climateSelect){let request=0;climateSelect.onchange=async()=>{const name=climateSelect.value,id=++request,detail=document.querySelector('#editorial-climate-reference'),show=()=>{const copy=climateCopy[name];return `<div class="editorial-module-card"><h4>${escape(name)}</h4>${schemaIntro(copy,'正在检索气候条目；尚未认定出生地满足这些环境条件。')}<div class="editorial-conditions"><article><h5>A · 若环境资料符合</h5>${paragraphs(copy.balanced)}</article><article><h5>B · 若资料不足或相反</h5>${paragraphs(copy.unbalanced)}</article></div>${footer()}</div>`;};detail.innerHTML=show();try{await window.GuanxiangEditorial?.ensure('climatePatterns',[name]);if(id===request&&detail.isConnected)detail.innerHTML=show();}catch{if(id===request&&detail.isConnected)detail.insertAdjacentHTML('beforeend','<p role="status">延伸条目暂时离线；重新选择可重试。</p>');}};}
  return result;
 };
})();
