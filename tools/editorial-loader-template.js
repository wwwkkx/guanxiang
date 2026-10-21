/* Generated catalog + selective delivery. The full authored copy stays on the server. */
var GX_EDITORIAL_COPY={};
(function(global){
 'use strict';
 const manifest=/*__EDITORIAL_MANIFEST__*/null;
 const cacheRevision=/*__PUBLIC_CACHE_REVISION__*/null;
 const own=(object,key)=>Object.prototype.hasOwnProperty.call(object,key);
 const plain=value=>value&&typeof value==='object'&&!Array.isArray(value);
 const clone=value=>Array.isArray(value)?value.map(clone):plain(value)?Object.fromEntries(Object.entries(value).map(([key,item])=>[key,clone(item)])):value;
 const loaded=new Set(),inflight=new Map(),failures=new Map(),sources=new Map();
 const controllers=new Set();
 let currentRequest=null,sequence=0,activeLoads=0,retryRequest=null;
 // Only independently public lessons are eligible. Never persist a birth, chart,
 // API credential, account payload, rendered reading or arbitrary module here.
 const publicModules=new Set(['tenGods','shenSha','patterns']),cacheName='guanxiang-public-lessons',cacheStore='articles';
 let cacheDatabase;
 function publicKey(module,key){return publicModules.has(module)&&manifest.catalogs[module]?.includes(key)&&!key.includes('/');}
 function cacheDatabaseReady(){
  if(cacheDatabase)return cacheDatabase;
  cacheDatabase=new Promise(resolve=>{
   if(!global.indexedDB){resolve(null);return;}
   let finished=false;const done=value=>{if(finished){value?.close();return;}finished=true;clearTimeout(timer);resolve(value);};
   const timer=setTimeout(()=>done(null),1200);let request;
   try{request=global.indexedDB.open(cacheName,1);}catch{done(null);return;}
   request.onupgradeneeded=()=>{if(!request.result.objectStoreNames.contains(cacheStore))request.result.createObjectStore(cacheStore,{keyPath:'id'});};
   request.onsuccess=()=>{const database=request.result;database.onversionchange=()=>database.close();done(database);};
   request.onerror=request.onblocked=()=>done(null);
  });
  return cacheDatabase;
 }
 async function cacheTransaction(mode,action){
  const database=await cacheDatabaseReady();if(!database)return null;
  return new Promise(resolve=>{
   let finished=false;const done=value=>{if(finished)return;finished=true;clearTimeout(timer);resolve(value);};
   const timer=setTimeout(()=>done(null),1200);
   try{const transaction=database.transaction(cacheStore,mode);transaction.onerror=transaction.onabort=()=>done(null);action(transaction.objectStore(cacheStore),done,transaction);}catch{done(null);}
  });
 }
 function validPublicEntry(value){
  if(!plain(value)&&!Array.isArray(value))return false;
  try{const encoded=JSON.stringify(value);return encoded.length<=131072&&!/"(?:__proto__|constructor|prototype)"\s*:/.test(encoded);}catch{return false;}
 }
 async function restorePublicArticles(module,keys){
  const eligible=keys.filter(key=>publicKey(module,key)&&!loaded.has(module+'\0'+key));if(!eligible.length)return;
  const records=await cacheTransaction('readonly',(store,done)=>{
   const values=[];let remaining=eligible.length;
   for(const key of eligible){const request=store.get(module+'\0'+key);request.onsuccess=()=>{values.push(request.result);if(!--remaining)done(values);};request.onerror=()=>done(null);}
  });
  for(const item of records||[]){
   if(!item||item.revision!==cacheRevision||item.module!==module||!eligible.includes(item.key)||!publicKey(item.module,item.key)||!validPublicEntry(item.entry))continue;
   if(plain(GX_EDITORIAL_COPY[module][item.key])&&plain(item.entry))merge(GX_EDITORIAL_COPY[module][item.key],item.entry);else GX_EDITORIAL_COPY[module][item.key]=clone(item.entry);
   loaded.add(module+'\0'+item.key);sources.set(module+'\0'+item.key,'cache');failures.delete(module+'\0'+item.key);
  }
 }
 async function savePublicArticles(module,keys,entries){
  const eligible=keys.filter(key=>publicKey(module,key)&&validPublicEntry(entries[key]));if(!eligible.length)return;
  await cacheTransaction('readwrite',(store,done,transaction)=>{
   const request=store.getAll();request.onsuccess=()=>{
    const current=(request.result||[]).filter(item=>item.revision===cacheRevision&&publicKey(item.module,item.key));
    for(const item of request.result||[])if(item.revision!==cacheRevision||!publicKey(item.module,item.key))store.delete(item.id);
    const keep=new Set(eligible.map(key=>module+'\0'+key));
    const older=current.filter(item=>!keep.has(item.id)).sort((a,b)=>(a.savedAt||0)-(b.savedAt||0));
    while(older.length+eligible.length>64)store.delete(older.shift().id);
    for(const key of eligible)store.put({id:module+'\0'+key,module,key,revision:cacheRevision,entry:clone(entries[key]),savedAt:Date.now()});
   };
   transaction.oncomplete=()=>done(true);
  });
 }
 const waitingSlots=[];
 async function takeSlot(){if(activeLoads<4){activeLoads++;return;}await new Promise(resolve=>waitingSlots.push(resolve));}
 function releaseSlot(){const next=waitingSlots.shift();if(next)next();else activeLoads--;}
 const offlineNow=()=>typeof navigator!=='undefined'&&navigator.onLine===false;
 if(typeof global.addEventListener==='function')global.addEventListener('offline',()=>controllers.forEach(controller=>controller.abort()));
 GX_EDITORIAL_COPY.version=manifest.version;
 GX_EDITORIAL_COPY.sources=[];
 for(const [module,keys] of Object.entries(manifest.catalogs)){
  const target=GX_EDITORIAL_COPY[module]={};
  for(const key of keys){
   let item=clone(manifest.schemas[module]);
   if(plain(item)){
    if(own(item,'name'))item.name=key;
    const structural=manifest.metadata[module]?.[key];
    if(structural)Object.assign(item,clone(structural));
   }
   target[key]=item;
  }
 }
 function merge(target,source){
  for(const [key,value] of Object.entries(source)){
   if(['__proto__','constructor','prototype'].includes(key))continue;
   if(plain(value)&&plain(target[key]))merge(target[key],value);
   else if(Array.isArray(value)&&Array.isArray(target[key]))target[key].splice(0,target[key].length,...clone(value));
   else target[key]=clone(value);
  }
  return target;
 }
 function emit(name,detail){
  if(typeof global.CustomEvent==='function'&&typeof global.dispatchEvent==='function')global.dispatchEvent(new CustomEvent(name,{detail}));
 }
 function validateKeys(module,keys){
  if(!own(manifest.catalogs,module))throw Error('没有这个文案模块');
  if(typeof keys==='string')keys=[keys];
  if(!Array.isArray(keys)||keys.some(key=>{
   if(typeof key!=='string')return true;
   const [root,child,...rest]=key.split('/');
   return rest.length||!manifest.catalogs[module].includes(root)||(child!==undefined&&(!['placements','periodGods'].includes(module)||!own(GX_EDITORIAL_COPY[module][root],child)));
  }))throw Error('文案条目名称无效');
  return [...new Set(keys)];
 }
 function decodePayload(data){
  if(!data?.wire)return data;
  if(data.wire!=='dict-v1'||!Array.isArray(data.strings)||data.strings.length>16384||data.strings.some(text=>typeof text!=='string'||text.length>65536)||data.strings.reduce((sum,text)=>sum+text.length,0)>2000000)throw Error('文案编码目录无效');
  const strings=data.strings;let nodes=0,characters=0;
  const lookup=index=>{if(!Number.isInteger(index)||index<0||index>=strings.length)throw Error('文案编码引用无效');return strings[index];};
  const decode=(value,depth=0)=>{
   if(++nodes>100000||depth>32)throw Error('文案编码超出大小限制');
   if(value===null||typeof value==='boolean'||typeof value==='number'&&Number.isFinite(value))return value;
   if(!Array.isArray(value))throw Error('文案编码结构无效');
   if(value[0]===0){nodes+=value.length-1;if(nodes>100000)throw Error('文案编码超出大小限制');const fragments=value.slice(1).map(lookup);characters+=fragments.reduce((sum,text)=>sum+text.length,0);if(characters>3000000)throw Error('文案编码超出大小限制');return fragments.join('');}
   if(value[0]===1)return value.slice(1).map(item=>decode(item,depth+1));
   if(value[0]!==2||value.length%2!==1)throw Error('文案编码结构无效');
   const pairs=[],seen=new Set();for(let index=1;index<value.length;index+=2){const key=lookup(value[index]);if(['__proto__','constructor','prototype'].includes(key)||seen.has(key))throw Error('文案编码字段无效');seen.add(key);pairs.push([key,decode(value[index+1],depth+1)]);}
   return Object.fromEntries(pairs);
  };
  return {...data,entries:decode(data.entries)};
 }
 async function loadBatch(module,keys){
  await takeSlot();
  const controller=typeof AbortController==='function'?new AbortController():null;
  if(controller)controllers.add(controller);
  const timer=controller?setTimeout(()=>controller.abort(),8000):null;
  try{
   if(offlineNow())throw Error('当前离线，文案暂未加载。基础排盘仍可使用。');
   const response=await fetch('/api/editorial?'+new URLSearchParams({module,keys:keys.join(','),wire:'dict-v1'}),{method:'GET',credentials:'omit',signal:controller?.signal,headers:{Accept:'application/json'}});
   let data;
   try{data=await response.json();}catch{throw Error('文案服务返回了无法读取的内容');}
   if(!response.ok)throw Error(data?.error||'文案暂时无法加载');
   data=decodePayload(data);
   const roots=[...new Set(keys.map(key=>key.split('/')[0]))];
   if(data.module!==module||!plain(data.entries)||!Array.isArray(data.keys)||data.keys.length!==keys.length||data.keys.some(key=>!keys.includes(key))||keys.some(key=>{const [root,child]=key.split('/');return !own(data.entries,root)||(child!==undefined&&!own(data.entries[root],child));})||Object.keys(data.entries).some(key=>!roots.includes(key)))throw Error('文案服务返回的条目不匹配');
   for(const root of roots){
    if(plain(GX_EDITORIAL_COPY[module][root])&&plain(data.entries[root]))merge(GX_EDITORIAL_COPY[module][root],data.entries[root]);
    else GX_EDITORIAL_COPY[module][root]=clone(data.entries[root]);
   }
   for(const key of keys){
    loaded.add(module+'\0'+key);sources.set(module+'\0'+key,'network');failures.delete(module+'\0'+key);
   }
   await savePublicArticles(module,keys,data.entries);
   if(typeof data.version==='string')GX_EDITORIAL_COPY.version=data.version;
   emit('gx:editorial-loaded',{module,keys:[...keys]});
   return GX_EDITORIAL_COPY[module];
  }catch(error){
   const message=offlineNow()?'当前离线，文案暂未加载。基础排盘仍可使用。':error?.name==='AbortError'?'文案加载超时，请稍后重试':String(error?.message||'文案暂时无法加载');
   for(const key of keys)failures.set(module+'\0'+key,message);
   throw Error(message);
  }finally{if(timer!==null)clearTimeout(timer);if(controller)controllers.delete(controller);releaseSlot();}
 }
 async function ensure(module,requested){
  const keys=validateKeys(module,requested),waiting=new Set(),missing=[];
  if(offlineNow())await restorePublicArticles(module,keys);
  for(const key of keys){
   const id=module+'\0'+key,parent=module+'\0'+key.split('/')[0];
   if(loaded.has(id)||loaded.has(parent))continue;
   if(inflight.has(id)||inflight.has(parent))waiting.add(inflight.get(id)||inflight.get(parent));else missing.push(key);
  }
  for(let index=0;index<missing.length;index+=manifest.limits.keysPerRequest){
   const batch=missing.slice(index,index+manifest.limits.keysPerRequest),task=loadBatch(module,batch);
   for(const key of batch)inflight.set(module+'\0'+key,task);
   const cleanup=()=>{for(const key of batch)if(inflight.get(module+'\0'+key)===task)inflight.delete(module+'\0'+key);};
   task.then(cleanup,cleanup);waiting.add(task);
  }
  await Promise.all(waiting);
  return GX_EDITORIAL_COPY[module];
 }
 function needsBuilder(){
  const needs={};
  const add=(module,values)=>{
   if(!manifest.catalogs[module])return;
   for(const key of (Array.isArray(values)?values:[values]))if(typeof key==='string'&&manifest.catalogs[module].includes(key.split('/')[0])){
    const list=needs[module]||(needs[module]=[]);if(!list.includes(key))list.push(key);
   }
  };
  return {needs,add};
 }
 function presentGods(ch){
  if(typeof god!=='function'||typeof H==='undefined'||typeof GI==='undefined')return [];
  const result=new Set(),dm=ch.p[2][0];
  ch.p.forEach(([g,z],index)=>{
   if(index!==2)result.add(god(dm,g));
   for(const stem of H[z]||[])result.add(god(dm,GI[stem]));
  });
  return manifest.catalogs.tenGods.filter(key=>result.has(key));
 }
 function chartNeeds(ch,d,w,temp,periodContext){
  const {needs,add}=needsBuilder(),gods=presentGods(ch);
  add('tenGods',gods);
  let signal={};
  if(typeof global.editorialSnapshot==='function')try{signal=global.editorialSnapshot(ch)||{};}catch{}
  add('tenGodPairs',(signal.pairs||[]).slice(0,6).map(item=>item.key));
  for(const [name,positions] of Object.entries(signal.placements||{}))add('placements',Object.keys(positions).map(position=>name+'/'+position));
  add('statusModifiers',Object.values(signal.statuses||{}).flat());
  add('statusModifiers',['岁运重复原局','岁运新出现']);
  add('dayMasters',signal.natalFoundation?.dayMaster);
  add('monthCommands',signal.natalFoundation?.monthCommand);
  add('dayMasterMonthPairs',signal.natalFoundation?.combinationKey);
  add('elementStates',(signal.elements?.states||[]).map(item=>item.key));
  add('elementFlows',(signal.elements?.flows||[]).map(item=>item.key));
  add('patterns',[signal.pattern?.documentName,...signal.pattern?.combinationClues||[]]);
  add('stemBranchRelations',(signal.relations||[]).map(item=>item.name));
  add('hiddenStemBranches',(signal.hiddenStems||[]).map(item=>item.branch));
  add('exposureStates',(signal.hiddenStems||[]).flatMap(item=>(item.items||[]).map(value=>value.state)));
  add('eventTemplates',signal.eventEvidence?.name||manifest.catalogs.eventTemplates[0]);
  add('lifeTopics',signal.lifeTopic?.name||'事业方向');
  add('evidenceLevels',manifest.catalogs.evidenceLevels);
  add('glossary',[manifest.catalogs.glossary[0],...gods,'日主','月令']);
  const aliases={'桃花':'桃花（咸池）','亡神':'亡神劫煞','劫煞':'亡神劫煞'};
  if(typeof global.editorialStarsFor==='function')try{add('shenSha',global.editorialStarsFor(d,ch).map(item=>aliases[item.name]||item.name));}catch{}
  if(typeof global.editorialClimateSignal==='function')try{add('climatePatterns',global.editorialClimateSignal(ch,d,w).names);}catch{}
  if(typeof G!=='undefined'&&typeof Z!=='undefined'){
   const day=G[ch.p[2][0]],month=Z[ch.p[1][1]];
   add('dayMasters',day);add('monthCommands',month);add('dayMasterMonthPairs',day+'|'+month);
   add('hiddenStemBranches',ch.p.map(([,branch])=>Z[branch]));
   if(typeof god==='function'&&typeof H!=='undefined'&&typeof GI!=='undefined')ch.p.forEach(([stem,branch],index)=>{
    if(index!==2)add('placements',god(ch.p[2][0],stem)+'/'+['年干','月干','日干','时干'][index]);
    (H[branch]||[]).forEach((hiddenStem,qi)=>add('placements',god(ch.p[2][0],GI[hiddenStem])+'/'+(index===1?(qi===0?'月令本气':'月支中余气'):['年','月','日','时'][index]+'支'+(qi===0?'本气':'中余气'))));
   });
  }
  if(typeof global.editorialLoadNeeds==='function')try{for(const [module,keys] of Object.entries(global.editorialLoadNeeds(ch,d,w,temp)||{}))add(module,keys);}catch{}
  const context=periodContext===undefined?currentPeriods(ch,d):periodContext;
  for(const [kind,item] of Object.entries(context?.periods||{}))for(const [module,keys] of Object.entries(periodNeeds(ch,item.gz,kind,item.cycleGz)))add(module,keys);
  return needs;
 }
 function currentPeriods(ch,d){
  if(typeof birthCivilAt!=='function'||typeof birthCycleAt!=='function'||typeof chart!=='function')return null;
  try{
   const previous=typeof bwCurrent==='undefined'?null:bwCurrent;
   const sameBirth=previous&&['date','time','timezone','lat','lon','gender'].every(key=>String(previous.d?.[key]??'')===String(d?.[key]??''));
   const selected=typeof bwSelected==='undefined'?null:bwSelected;
   const civil=sameBirth&&selected?{date:selected.date,time:selected.time}:birthCivilAt(Date.now(),d.timezone);
   const flow=chart({...d,...civil}),cycle=birthCycleAt(ch,d.gender,flow.instant),cycleGz=cycle?.getGanZhi()||'';
   const settings=typeof birthSettings==='undefined'?{months:true,days:true,hours:true}:birthSettings;
   const names=[['大运',cycleGz],['流年',flow.ec.getYear()],...(settings.months?[['流月',flow.ec.getMonth()]]:[]),...(settings.days?[['流日',flow.localEc.getDay()]]:[]),...(settings.hours?[['流时',flow.localEc.getTime()]]:[])];
   if(typeof LunarUtil!=='undefined'&&typeof mod==='function'&&flow.beijing&&ch.beijing){
    const age=flow.beijing.getYear()-ch.beijing.getYear()+1;
    if(age>0){const forward=ch.ec.getYun(Number(d.gender),2).isForward(),base=LunarUtil.getJiaZiIndex(ch.localEc.getTime());names.push(['小运',LunarUtil.JIA_ZI[mod(base+(forward?1:-1)*age,60)]]);}
   }
   return {civil,periods:Object.fromEntries(names.filter(([,gz])=>gz).map(([kind,gz])=>[kind,{gz,cycleGz}]))};
  }catch{return null;}
 }
 async function loadNeeds(needs){
  const queue=Object.entries(needs),failed=[],success=[];
  // Four requests at a time keeps a selected chart from producing a network burst.
  for(let index=0;index<queue.length;index+=4){
   const batch=queue.slice(index,index+4),result=await Promise.allSettled(batch.map(([module,keys])=>ensure(module,keys)));
   result.forEach((item,i)=>{const [module,keys]=batch[i];if(item.status==='fulfilled')success.push({module,keys});else failed.push({module,keys,error:String(item.reason?.message||item.reason)});});
  }
  return {ok:failed.length===0,loaded:success,failed,offline:offlineNow()};
 }
 function statusMarkup(report,feedback=''){
  const document=global.document;if(!document)return;
  let host=document.getElementById('editorial-loading-status');
  if(!host){host=document.createElement('div');host.id='editorial-loading-status';host.className='panel editorial-loading-status';host.setAttribute('role','status');host.setAttribute('aria-live','polite');const result=document.getElementById('result');if(!result)return;result.prepend(host);}
  host.replaceChildren();host.hidden=report.ok&&!feedback;host.setAttribute('aria-busy','false');host.dataset.state=report.ok?'success':'error';
  if(report.ok){if(feedback)host.textContent=feedback;return;}
  const text=document.createElement('p');text.textContent=feedback||'基础排盘已保留。部分解读文案暂未加载，相关模块目前只有计算线索。';host.append(text);
  const button=document.createElement('button');button.id='retry-load-copy';button.type='button';button.textContent='重试加载文案';
  button.addEventListener('click',async()=>{
   if(button.disabled||retryRequest&&retryRequest===currentRequest)return;
   button.disabled=true;button.textContent='正在加载…';button.setAttribute('aria-busy','true');host.setAttribute('aria-busy','true');host.dataset.state='loading';text.textContent='正在重新加载解读文案，请稍候…';
   const spinner=document.createElement('span');spinner.setAttribute('aria-hidden','true');Object.assign(spinner.style,{display:'inline-block',width:'12px',height:'12px',marginRight:'8px',border:'2px solid currentColor',borderRightColor:'transparent',borderRadius:'50%'});button.prepend(spinner);
   const spin=!global.matchMedia?.('(prefers-reduced-motion: reduce)').matches&&spinner.animate?.([{transform:'rotate(0deg)'},{transform:'rotate(360deg)'}],{duration:700,iterations:Infinity});
   const request=currentRequest;
   const retryOwner=request||{};retryRequest=retryOwner;
   try{
    const next=await loadNeeds(request?.needs||{});
    const inputIsCurrent=request?.calculationTicket===undefined||typeof calculationTicket==='undefined'||request.calculationTicket===calculationTicket;
    if(request!==currentRequest||!inputIsCurrent)return;
    api.lastReport=next;emit('gx:editorial-status',next);
    if(next.ok&&typeof render==='function'&&request?.ch){try{render(request.d,request.ch,request.w,request.temp);}catch{}}
    statusMarkup(next,next.ok?'解读文案已重新加载。':'仍有部分文案未加载。请检查网络后重试，基础排盘已保留。');
   }catch{
    if(request===currentRequest)statusMarkup({ok:false},'重试未完成，请检查网络后再试。基础排盘已保留。');
   }finally{
    spin?.cancel?.();if(retryRequest===retryOwner)retryRequest=null;button.disabled=false;button.removeAttribute('aria-busy');
   }
  });host.append(button);
 }
 async function prepare(ch,d,w,temp){
  const context=currentPeriods(ch,d),ticket=++sequence,needs=chartNeeds(ch,d,w,temp,context);currentRequest={ch,d,w,temp,needs,periodContext:context,calculationTicket:typeof calculationTicket==='undefined'?undefined:calculationTicket};api.preparedPeriods=context;
  const report=await loadNeeds(needs);
  if(ticket===sequence){api.lastReport=report;statusMarkup(report);emit('gx:editorial-status',report);}
  return report;
 }
 function periodNeeds(ch,gz,kind,cycleGz){
  const {needs,add}=needsBuilder();
  if(typeof global.editorialPeriodSignal!=='function')return needs;
  const signal=global.editorialPeriodSignal(ch,gz,kind,cycleGz);
  if(!signal)return needs;
  add('tenGods',[signal.stemGod,signal.branchGod]);
  if(kind!=='小运'){add('periodGods',signal.stemGod+'/'+kind);add('timeScales',kind);}
  const pair=[signal.stemGod,signal.branchGod].sort((a,b)=>manifest.catalogs.tenGods.indexOf(a)-manifest.catalogs.tenGods.indexOf(b)).join('|');
  if(['大运','流年'].includes(kind))add('tenGodPairs',pair);
  add('statusModifiers',signal.originHas?'岁运重复原局':'岁运新出现');
  add('stemBranchRelations',(signal.relations||[]).map(item=>item.name));
  return needs;
 }
 async function preparePeriod(ch,gz,kind,cycleGz){return loadNeeds(periodNeeds(ch,gz,kind,cycleGz));}
 async function preparePeriods(ch,periods){
  const {needs,add}=needsBuilder();
  for(const [kind,item] of Object.entries(periods||{}))for(const [module,keys] of Object.entries(periodNeeds(ch,typeof item==='string'?item:item?.gz,kind,item?.cycleGz||periods['大运']?.gz||periods['大运']||'')))add(module,keys);
  return loadNeeds(needs);
 }
 const api=global.GuanxiangEditorial={
  ready:Promise.resolve(manifest),catalogs:manifest.catalogs,ensure,prepare,preparePeriod,preparePeriods,decodePayload,
  isLoaded:(module,key)=>loaded.has(module+'\0'+key)||loaded.has(module+'\0'+key.split('/')[0]),error:(module,key)=>failures.get(module+'\0'+key)||'',
  loadNeeds,currentPeriods,preparedPeriods:null,lastReport:null,
  articleSource:(module,key)=>sources.get(module+'\0'+key)||'',publicCacheRevision:cacheRevision
 };
})(window);
