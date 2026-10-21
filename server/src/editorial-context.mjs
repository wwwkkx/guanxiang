import { readFileSync } from 'node:fs';
import {editorialPolicy, EDITORIAL_POLICY_VERSION, EDITORIAL_AUTHOR, EDITORIAL_DISCLAIMER} from './editorial-policy.mjs';

const source=JSON.parse(readFileSync(new URL('../content/editorial-copy.json',import.meta.url),'utf8'));
// Look up only requested entries, using the same policy as the delivery API.
const library=Object.fromEntries(Object.entries(source).map(([module,value])=>[module,value&&typeof value==='object'&&!Array.isArray(value)?editorialPolicy.moduleView(module,value):value]));
const coreFields=['shortTitle','directConclusion','plainDefinition','innerDrive','outerBehavior','wellUsed','misused','overactive','weakOrAbsent','action','checkQuestions','notApplicable','reading','author','policyVersion'];
const domainFields=['work','learning','wealth','relationship','family','emotion'];

const pick=(source,keys)=>Object.fromEntries(keys.filter(key=>source?.[key]).map(key=>[key,source[key]]));

function rankedGods(snapshot){
 const score=new Map(),add=(name,weight)=>{if(name&&name!=='日主')score.set(name,(score.get(name)||0)+weight)};
 add(snapshot?.pattern?.chosen?.god,20);
 for(const pillar of snapshot?.pillars||[]){
   add(pillar.stemGod,5);
   for(const [index,item] of (pillar.hidden||[]).entries())add(item.god,index?1:3);
 }
 return [...score].sort((a,b)=>b[1]-a[1]).map(([name])=>name).filter(name=>library.tenGods[name]);
}

function elementReference(signal){
 if(!signal)return undefined;
 const states=Object.fromEntries((signal.states||[]).filter(item=>item?.key&&library.elementStates?.[item.key]).map(item=>[item.key,{name:item.name,percent:item.percent,state:item.state,...library.elementStates[item.key]}]));
 const flows=Object.fromEntries((signal.flows||[]).filter(item=>item?.key&&library.elementFlows?.[item.key]).map(item=>[item.key,{mode:item.mode,source:item.source,target:item.target,sourcePercent:item.sourcePercent,targetPercent:item.targetPercent,...library.elementFlows[item.key]}]));
 return {thresholds:signal.thresholds||{},states,flows};
}

function patternReference(snapshot,signal){
 const primary=snapshot?.pattern?.primary;
 const documentName=primary==='建禄格'?'比肩格':primary;
 const copy=library.patterns?.[documentName];
 if(!copy)return undefined;
 const names=(signal?.combinationClues||[]).filter(name=>name!==documentName&&library.patterns?.[name]).slice(0,5);
 return {primary,base:snapshot.pattern.base,documentName,copy,combinationClues:Object.fromEntries(names.map(name=>[name,library.patterns[name]]))};
}

function periodReference(signals){
 return Object.fromEntries(Object.entries(signals||{}).filter(([kind,item])=>
  item?.kind===kind&&item.gz&&library.timeScales?.[kind]&&library.periodGods?.[item.stemGod]?.[kind]
 ).map(([kind,item])=>[kind,{
  gz:item.gz,stemGod:item.stemGod,branchGod:item.branchGod,originHas:!!item.originHas,
  scale:library.timeScales[kind],copy:library.periodGods[item.stemGod][kind],
  relations:['大运','流年','流月'].includes(kind)?relationReference(item.relations,['大运','流年'].includes(kind)?2:1):[]
 }]));
}

function relationReference(signals,limit=5){
 return (Array.isArray(signals)?signals:[]).filter(item=>item?.name&&library.stemBranchRelations?.[item.name]&&Array.isArray(item.evidence)&&item.evidence.length).slice(0,limit).map(item=>({
  name:item.name,evidence:item.evidence.filter(value=>typeof value==='string').slice(0,4),conditional:!!item.conditional,
  copy:pick(library.stemBranchRelations[item.name],['definition','threshold','headline','favorable','adverse','scenes','boundary'])
 }));
}

function climateReference(signal){
 if(!signal||!Array.isArray(signal.names))return undefined;
 const names=signal.names.filter(name=>library.climatePatterns?.[name]).slice(0,3);
 return {season:signal.season,source:signal.source,scenario:signal.scenario||'auto',reanalysisTemperature:signal.reanalysisTemperature??signal.temperature??null,humidity:signal.humidity,elevation:signal.elevation,
  evidence:(signal.evidence||[]).filter(value=>typeof value==='string').slice(0,6),
  cases:Object.fromEntries(names.map(name=>[name,pick(library.climatePatterns[name],['structure','headline','balanced','unbalanced','geography','boundary'])]))
 };
}

function lifeTopicReference(signal,focus){
 const focusText=String(focus||'');
 const matched=Object.keys(library.lifeTopics||{}).find(name=>focusText.includes(name)||focusText.includes(name.slice(0,2)));
 const name=matched||signal?.name;
 if(!library.lifeTopics?.[name])return undefined;
 const careful=new Set(['投资交易与风险','合同规则与权责','住房与生活安置','情绪与压力反应','长期目标与晚年安排']);
 return {name,evidence:signal?.name===name?(signal.evidence||[]).slice(0,5):[],pillarHint:signal?.name===name?signal.pillarHint||'':'',
  copy:pick(library.lifeTopics[name],['primaryEvidence','secondaryEvidence','headline','favorable','risk','trigger',...careful.has(name)?[]:['action'],'prohibited'])};
}

function hiddenStemReference(signals){
 return (Array.isArray(signals)?signals:[]).slice(0,4).flatMap(pillar=>{
  const branch=library.hiddenStemBranches?.[pillar?.branch];
  if(!branch)return [];
  const items=(pillar.items||[]).filter(item=>branch.stems.includes(item?.stem)).slice(0,3).map(item=>({
   stem:item.stem,god:item.god,qi:item.qi,exposed:!!item.exposed,yearExposed:!!item.yearExposed,rootCount:item.rootCount,
   state:item.state,copy:pick(library.exposureStates?.[item.state],['meaning','misconception'])
  }));
  return [{pillar:pillar.pillar,branch:pillar.branch,stems:branch.stems,composition:branch.composition,items}];
 });
}

function eventEvidenceReference(signal){
 const source=library.eventTemplates?.[signal?.name];
 if(!source)return undefined;
 const level=['L0','L1','L2','L3'].includes(signal.level)?signal.level:'L0';
 return {name:signal.name,level,yearGz:signal.yearGz||'',yearGod:signal.yearGod||'',
  natal:(signal.natal||[]).filter(value=>typeof value==='string').slice(0,4),
  period:(signal.period||[]).filter(value=>typeof value==='string').slice(0,3),
  realityConfirmed:false,levelMeaning:pick(library.evidenceLevels[level],['definition','scope','ask','counterevidence']),
  copy:pick(source,['minimumEvidence','questionOnly','counterexamples',...level==='L3'?['conditionalClaim']:[]])};
}

function auxiliaryStarReference(signals){
 const aliases={'桃花':'桃花（咸池）','亡神':'亡神劫煞','劫煞':'亡神劫煞'};
 const pillars=new Set(['年柱','月柱','日柱','时柱']);
 return (Array.isArray(signals)?signals:[]).filter(item=>pillars.has(item?.pillar)&&typeof item?.name==='string').slice(0,12).flatMap(item=>{
  const key=aliases[item.name]||item.name;
  const source=library.shenSha?.[key]||(editorialPolicy.starData[item.name]?editorialPolicy.sanitizeEntry('shenSha',item.name,{}):null);
  if(!source)return [];
  return [{pillar:item.pillar,name:item.name,lookupRule:String(item.rule||'').slice(0,160),plainMeaning:source.plainMeaning,
   usefulWhen:source.usefulWhen,discountWhen:source.discountWhen,misconception:source.misconception}];
 });
}

function plainLanguageReference(ranked,relations){
 const names=[...new Set([...ranked.slice(0,4),'日主','月令','透干','有根','生扶','制约','调候','喜用',...relations.map(item=>item.name).filter(name=>library.glossary?.[name])])];
 return {terms:Object.fromEntries(names.filter(name=>library.glossary?.[name]).map(name=>[name,pick(library.glossary[name],['plainMeaning','lifeExample','misconception','alternatives'])])),
  writing:pick(library.languageRules,['空话清单','替换原则','避免的标签','段落节奏'])};
}

export function attachEditorialReference(payload){
 const ranked=rankedGods(payload.chartSnapshot),primary=new Set(ranked.slice(0,3));
 const tenGods=Object.fromEntries(ranked.map(name=>[name,{
   ...pick(library.tenGods[name],coreFields),
   ...(primary.has(name)?pick(library.tenGods[name],domainFields):{})
 }]));
 const tone={author:EDITORIAL_AUTHOR,'解释顺序':'每条解读必须按定义→你的情况→分情况（A/B）输出，末尾附免责声明。','可直接断定':'只可直接说明已经计算的干支、十神位置、数量与透藏；传统结构标签须标明所用规则。','必须条件化':'行为场景必须说明具体成立条件；位置线索不等于性格、能力或现实经历。','不符合时':'若现实经历与解释不符，应撤回或降低解释优先级，不等待未来应验。','建议写法':'用短句解释词义、具体条件与核对问题。不给人生评级或医学、财务、法律操作指令。'};
 const signals=payload.chartSnapshot?.editorialSignals||{};
 const statusModifiers=Object.fromEntries([...new Set(Object.values(signals.statuses||{}).flat())].filter(key=>library.statusModifiers?.[key]).map(key=>[key,library.statusModifiers[key]]));
 const placements=Object.fromEntries(ranked.filter(name=>signals.placements?.[name]&&Object.keys(signals.placements[name]).length).map(name=>[name,Object.fromEntries(Object.keys(signals.placements[name]).filter(position=>library.placements?.[name]?.[position]).map(position=>[position,library.placements[name][position]]))]));
 const tenGodPairs=Object.fromEntries((signals.pairs||[]).slice(0,6).filter(item=>item?.key&&library.tenGodPairs?.[item.key]).map(item=>[item.key,{
   primary:item.primary,
   secondary:item.secondary,
   primaryLocations:item.primaryLocations||[],
   secondaryLocations:item.secondaryLocations||[],
   ...library.tenGodPairs[item.key]
 }]));
 const foundationSignal=signals.natalFoundation||{};
 const dayMaster=foundationSignal.dayMaster;
 const monthCommand=foundationSignal.monthCommand;
 const combinationKey=foundationSignal.combinationKey||`${dayMaster||''}|${monthCommand||''}`;
 const natalFoundation=dayMaster&&monthCommand&&library.dayMasters?.[dayMaster]&&library.monthCommands?.[monthCommand]&&library.dayMasterMonthPairs?.[combinationKey]?{
   dayMaster,
   monthCommand,
   combinationKey,
   dayMasterCopy:library.dayMasters[dayMaster],
   monthCommandCopy:library.monthCommands[monthCommand],
   combination:library.dayMasterMonthPairs[combinationKey]
 }:undefined;
 const elementAnalysis=elementReference(signals.elements);
 const selectedElementAnalysis=elementReference(signals.selectedElements);
 const patternAnalysis=patternReference(payload.chartSnapshot,signals.pattern);
 const selectedPeriodAnalysis=periodReference(signals.selectedPeriods||payload.chartSnapshot?.selectedPeriod?.periods);
 const relations=relationReference(signals.relations);
 const climatePatterns=climateReference(signals.climate);
 const selectedLifeTopic=lifeTopicReference(signals.lifeTopic,payload.requestedFocus);
 const hiddenStems=hiddenStemReference(signals.hiddenStems);
 const selectedEvent=eventEvidenceReference(signals.eventEvidence);
 const auxiliaryStars=auxiliaryStarReference(signals.auxiliaryStars);
 const plainLanguage=plainLanguageReference(ranked,relations);
 const usage='这些是站长撰写的传统命理文案，不是已验证的现实经历。先读 natalFoundation、elementAnalysis、实际十神落位和已计算主格，再核对 relationAnalysis 的具体干支及 threshold；符号关系不等于事件，合化、冲开库、岁运并临的吉凶不可只凭名称断定。hiddenStems 区分本气、中气、余气及原局透干和流年引透；藏干在支不等于现实资源已兑现，地支逢冲也不等于藏干死亡。selectedEvent 是所选事件的证据等级：L0仅可复算事实，L1单线索只能提问，L2多线索仅能归纳倾向，L3需原局与流年双重触发才可讨论条件性窗口；本产品未核实用户现实资料，永远不能自动升L4或照搬原稿明确断语。auxiliaryStars 只作十神、月令、格局已经指向某主题时的辅助描述，绝不能独立定吉凶、事故、收入、婚姻、疾病或法律结果；原稿激烈案例不是用户经历。plainLanguage 用来把术语翻译成白话，生活例子同样不是用户事实；证据不足时说出缺什么条件与具体核对问题，不能以空话搪塞，也不能假造确定结局。climatePatterns 仅用于节令与出生时环境对照，气象网格或体感不改写四柱、月令或五行权重，也不能由出生地推断健康、人格和财富。selectedLifeTopic 是用户所选现实主题，先核对其证据是否真的见于命盘；有利、风险和事件触发段落都是条件性场景，未核对不得写成已发生或必发生。selectedPeriodAnalysis 按各层 scale.allowed 与 scale.notAllowed 限定，流日流时不能承载十年级事件。对于投资、疾病、法律和晚年安排，不给具体交易比例、诊断、法律结论或寿命灾祸预测。原稿里与这些边界冲突的强断语和操作比例只作为待审素材，不照抄为个人建议。';
 return {...payload,editorialReference:{version:library.version,policyVersion:EDITORIAL_POLICY_VERSION,author:EDITORIAL_AUTHOR,disclaimer:EDITORIAL_DISCLAIMER,readingSchema:['definition','situation','conditions'],usage,tone,natalFoundation,elementAnalysis,selectedElementAnalysis,patternAnalysis,selectedPeriodAnalysis,relationAnalysis:relations,climatePatterns,selectedLifeTopic,hiddenStems,selectedEvent,auxiliaryStars,plainLanguage,priorityGods:ranked,tenGods,placements,statusModifiers,detectedStatuses:signals.statuses||{},tenGodPairs}};
}
