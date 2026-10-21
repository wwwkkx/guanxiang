/* GX-pattern-3.0: explicit traditional classification and auditable route checks.
 * The source texts supply categories, not a universal numerical algorithm.
 * Exact-stem roots, an unopposed root and neighbouring positions are this
 * version's conservative screening conventions. They are not predictive facts.
 */
const patternRuleSources=[
 {name:'月令取格与禄劫另取用',url:'https://donglishuzhai.net/chapter/3721.html'},
 {name:'成败、带忌与救应',url:'https://www.donglishuzhai.net/chapter/3722.html'},
 {name:'透干、会支与变而不失本格',url:'https://www.donglishuzhai.net/chapter/3723.html'},
 {name:'杂气兼透与透会并用',url:'https://www.donglishuzhai.net/chapter/3729.html'},
 {name:'建禄、月劫的官财杀食配合',url:'https://www.donglishuzhai.net/chapter/3758.html'}
];
function patternPositionFacts(ch){
 const dm=ch.p[2][0],names=['年','月','日','时'],nodes={};
 for(let stem=0;stem<10;stem++){
  const name=god(dm,stem),stems=[],roots=[];
  ch.p.forEach(([g,z],pillar)=>{
   if(pillar!==2&&g===stem)stems.push({pillar,stem:G[stem],label:names[pillar]+'干'+G[stem]});
   H[z].forEach((h,index)=>{if(GI[h]===stem)roots.push({pillar,index,stem:h,branch:z,opposed:ch.p.some(([,b])=>b===(z+6)%12),label:names[pillar]+'支'+Z[z]+'藏'+h+'（'+(index?'余气':'本气')+'）'});});
  });
  nodes[name]={name,stem:G[stem],stems,roots,seen:stems.length+roots.length>0,exposed:stems.length>0,rooted:stems.length>0&&roots.some(root=>!root.opposed)};
 }
 const dayRoots=ch.p.flatMap(([,z],pillar)=>H[z].filter(h=>GE[GI[h]]===GE[dm]).map(h=>({pillar,stem:h,branch:z,opposed:ch.p.some(([,b])=>b===(z+6)%12),label:names[pillar]+'支'+Z[z]+'藏'+h})));
 return {nodes,dayRoots};
}
function patternMonthGroups(ch){
 const branches=ch.p.map(([,z])=>z),month=ch.p[1][1];
 const groups=[
  ['三合','木',[11,3,7],3],['三合','火',[2,6,10],6],
  ['三合','金',[5,9,1],9],['三合','水',[8,0,4],0],
  ['三会','木',[2,3,4],3],['三会','火',[5,6,7],6],
  ['三会','金',[8,9,10],9],['三会','水',[11,0,1],0]
 ];
 return groups.filter(([,el,set])=>set.includes(month)&&set.every(z=>branches.includes(z))).map(([kind,element,set,center])=>({
  kind,element,set,center,blocked:set.some(z=>branches.includes((z+6)%12)),
  label:set.map(z=>Z[z]).join('')+kind+element+'局'
 }));
}
function resolvePatternDecision(ch,seed){
 const {base,candidates,audits,wealthKill}=seed,dm=ch.p[2][0],monthMain=candidates[0];
 const facts=patternPositionFacts(ch),nodes=facts.nodes,groups=patternMonthGroups(ch);
 const visible=ch.p.flatMap(([g],i)=>i===2?[]:[G[g]]);
 const exposed=candidates.filter(c=>c.exposed),extra=exposed.filter(c=>c!==monthMain);
 const eligibleGroup=groups.find(group=>!group.blocked);
 let chosen=monthMain,method='month-main',reason='月令藏干未形成更高优先级的取格变化，按本气'+monthMain.stem+'取'+monthMain.god+'主线。';
 if(monthMain.exposed){
  method='main-exposed';reason='月令本气'+monthMain.stem+'已透出，保留'+base+'；其他透干与会支列作兼用，不机械覆盖本格。';
 }else if(eligibleGroup){
  const stems=visible.filter(stem=>GE[GI[stem]]===eligibleGroup.element);
  const stem=stems[0]||H[eligibleGroup.center][0];
  chosen={stem,god:god(dm,GI[stem]),main:false,exposed:visible.includes(stem),from:'branch-group'};
  method='month-group';reason=eligibleGroup.label+'齐全且本次未见局中字受六冲，月令本气又未透，按会支主线取'+chosen.god+'；只改变取格主线，不宣称藏干消失或已经合化。';
 }else if(extra.length){
  chosen=extra[0];method='hidden-exposed';reason='月令本气'+monthMain.stem+'未透，'+chosen.stem+'透出，按月令透出变化取'+chosen.god+'格。';
 }
 const luIdentity=['建禄格','月劫格','比肩格','阳刃格'].includes(base);
 if(luIdentity&&(method==='hidden-exposed'||method==='month-group'&&eligibleGroup.element===GE[dm])){
  chosen=monthMain;method='lu-separate-use';
  reason='月令属于'+base+'，余气透出或同类会支不机械改成普通八格；保留禄劫刃身份，再以透出的财、官、杀、食伤确定配合。';
 }
 // A demonstrated restraint of a revealed killer can preserve a wealth-month
 // pattern. This is the explicit "change without losing the original" branch,
 // not the old blanket rule that always kept the month-main name.
 if(['正财','偏财'].includes(monthMain.god)&&wealthKill&&(wealthKill.foodRescue||wealthKill.killCombination.length)&&chosen.god==='七杀'){
  chosen=monthMain;method='wealth-rescue-retains-main';
  reason='月令财星本气未透而七杀透出，但'+(wealthKill.foodRescue?'有根食神贴近制杀':'邻干有合杀牵制')+'；保留财格并逐项审查救应，不按余气透出一律改杀格。';
 }
 const matched=audits.filter(a=>a.matched);
 const sameGroup=['比肩','劫财'].includes(chosen.god);
 const retainedLu=luIdentity&&method!=='month-group';
 const primary=matched[0]?.name||(retainedLu?base:sameGroup?(chosen.god==='劫财'?'月劫格':'比肩格'):chosen.god+'格');
 const coUses=[...new Set([...exposed.filter(c=>c.god!==chosen.god).map(c=>c.stem+'透出：'+c.god),...groups.map(group=>group.label+(group.blocked?'（有冲，不用于本次转格）':'（保留兼用依据）'))])];
 if(extra.length>1)coUses.push('多个余气兼透，依藏干表次序确定主线，其他透出全部保留；此主次排序为本站约定。');
 const capacity=analyze(ch,scores(ch,20)),supportPercent=Math.round(capacity.ratio*100);
 const hasBodyRoot=facts.dayRoots.some(root=>!root.opposed),bodyReady=hasBodyRoot&&capacity.strength!=='偏弱';
 const core=name=>name===chosen.god&&(nodes[name].roots.some(root=>!root.opposed)||method==='month-group'&&!!eligibleGroup);
 const active=name=>nodes[name].rooted||core(name);
 const positions=name=>[...new Set([...(nodes[name].rooted?nodes[name].stems.map(item=>item.pillar):[]),...(core(name)?[1]:[])])];
 const near=(a,b)=>positions(a).some(i=>positions(b).some(j=>Math.abs(i-j)<=1));
 const nearDay=name=>positions(name).some(i=>Math.abs(i-2)<=1);
 const location=name=>{
  const n=nodes[name];return n.seen?[...n.stems.map(x=>x.label),...n.roots.map(x=>x.label+(x.opposed?'，支点受冲':''))].join('、'):'原局未见'+name;
 };
 const any=names=>names.some(name=>nodes[name].seen),available=names=>names.find(name=>active(name))||names.find(name=>nodes[name].seen)||names[0];
 let print=['正印','偏印'].includes(chosen.god)?chosen.god:available(['正印','偏印']);
 let wealth=['正财','偏财'].includes(chosen.god)?chosen.god:available(['正财','偏财']);
 let output=['食神','伤官'].includes(chosen.god)?chosen.god:available(['食神','伤官']);
 const printNames=['正印','偏印'],wealthNames=['正财','偏财'];
 const shieldsPrint=printName=>wealthNames.some(name=>active(name)&&near(name,printName));
 const foodBlocked=name=>printNames.some(p=>active(p)&&near(p,name)&&!shieldsPrint(p));
 const printBroken=name=>wealthNames.some(w=>active(w)&&near(w,name)&&!(active('正官')&&near(w,'正官')&&near('正官',name)));
 const bound=name=>nodes[name].stems.some(target=>ch.p.some(([g],i)=>i!==2&&i!==target.pillar&&Math.abs(i-target.pillar)===1&&Math.abs(g-GI[target.stem])===5));
 const killerControlled=bodyReady&&active('食神')&&active('七杀')&&near('食神','七杀')&&!foodBlocked('食神')&&!wealthNames.some(w=>active(w)&&(near('食神',w)||near(w,'七杀')));
 const officerHurt=active('伤官')&&near('伤官','正官')&&!printNames.some(p=>active(p)&&near(p,'伤官'))&&!(active(wealth)&&near('伤官',wealth)&&near(wealth,'正官'));
 const mixedOfficials=nodes['正官'].exposed&&nodes['七杀'].exposed&&!killerControlled;
 const wealthFeedsKiller=active('七杀')&&wealthNames.some(w=>active(w)&&near(w,'七杀'))&&!killerControlled&&!bound('七杀');
 const check=(label,pass,detail,short=label)=>({label,pass:!!pass,detail,short});
 const starCheck=(name,allowCore=false)=>check(name+(allowCore?'有月令接应或透出通根':'透出且有未受冲同字根'),nodes[name].rooted||allowCore&&core(name),location(name)+(core(name)?'；本次月令取神'+name+(method==='month-group'?'来自'+eligibleGroup.label:''):'') ,name+(nodes[name].exposed?'根气不足或受冲':'藏而未透'));
 const linkCheck=(a,b)=>check(a+'与'+b+'有邻近接应',near(a,b),location(a)+'；'+location(b),'位置接应不足');
 const bodyCheck=()=>check('日主有未受冲同类根且模型不偏弱',bodyReady,'模型'+capacity.strength+'；生扶占'+supportPercent+'%；同类根：'+(facts.dayRoots.map(x=>x.label+(x.opposed?'（受冲）':'')).join('、')||'未见'),capacity.strength==='偏弱'?'身弱，承载不足':'日主根气不足或受冲');
 const cleanFood=name=>check('食伤未被邻近有根印星直接牵制',!foodBlocked(name),printNames.filter(p=>active(p)&&near(p,name)).map(location).join('；')||'未见直接印星牵制','食伤受印星牵制');
 const cleanPrint=name=>check('印星未被邻近财星直接克制',!printBroken(name),wealthNames.filter(w=>active(w)&&near(w,name)).map(location).join('；')||'未见直接财印冲突','财印直接相碍');
 const cleanOfficial=()=>check('官星未受伤官直接冲克、官杀未并透混用',!officerHurt&&!mixedOfficials,officerHurt?'伤官有根且直接邻近官星，未检出印制或财转接':mixedOfficials?'正官七杀同时透出，未检出有效食神制杀取清':'未检出本项直接冲突',officerHurt?'伤官克官，救应不足':'官杀并透，取清不足');
 const noKillerAid=()=>check('没有未受制的财滋杀链',!wealthFeedsKiller,wealthFeedsKiller?location(wealth)+'；'+location('七杀'):'未见有效财滋未受制七杀','财滋杀，制化不足');
 const routes=[],routeKeys=new Set();
 const add=(id,name,requirements,checks)=>{
  if(!requirements.every(name=>nodes[name].seen||core(name)))return;
  const key=id+'|'+checks.map(c=>c.label+':'+c.pass+':'+c.detail).join('|');
  if(routeKeys.has(key))return;routeKeys.add(key);
  const failed=checks.filter(c=>!c.pass),state=failed.length?'constrained':'supported';
  routes.push({id:id+':'+print+':'+wealth+':'+output,ruleId:id,name,state,variant:{print,wealth,output},checks,failed:failed.map(c=>c.short),summary:failed.length?name+'的接应条件未齐：'+[...new Set(failed.map(c=>c.short))].join('、')+'。':name+'在本版透干、根气、位置与牵制检查中成立。'});
 };
 const financeRoute=(name=output,title=chosen.god==='伤官'?'伤官生财':'食神生财',family='finance')=>add(family+'-'+name,title,[name,wealth],[starCheck(name,true),starCheck(wealth,true),linkCheck(name,wealth),bodyCheck(),cleanFood(name),noKillerAid(),check('财星有食伤转接或官杀约束，未直接受比劫争夺',!['比肩','劫财'].some(g=>nodes[g].rooted&&near(g,wealth)&&!near(name,g)&&!active('正官')),location(wealth),'比劫与财直接相争')]);
 const officerRoute=(family,title,coreOfficer=false)=>add(family,title,['正官',wealth],[starCheck('正官',coreOfficer),starCheck(wealth,true),linkCheck(wealth,'正官'),bodyCheck(),cleanOfficial(),check('官星没有被邻干五合牵住',!bound('正官'),bound('正官')?'官星邻干有五合，只按合绊，不作合化':'未见官星邻干五合','官星有合绊')]);
 const printRoute=(family,title,source=chosen.god==='正官'?'正官':'七杀')=>add(family,title,[source,print],[starCheck(source,true),starCheck(print,true),linkCheck(source,print),check('印星能邻近日主承接',nearDay(print),location(print),'印与日主接应不足'),cleanPrint(print),...(source==='正官'?[cleanOfficial()]:[check('七杀未同时被食神直接制伏',!killerControlled,killerControlled?'食神制杀和印化杀同时介入，不能当作纯粹杀印链':'未见直接食神制杀链','制杀与化杀并见')])]);
 const controlRoute=(family,title,food='食神')=>add(family,title,[food,'七杀'],[starCheck('七杀',true),starCheck(food,true),linkCheck(food,'七杀'),bodyCheck(),cleanFood(food),check('制杀路线未夹入有根财星泄食助杀',!wealthNames.some(w=>active(w)&&(near(food,w)||near(w,'七杀'))),wealthNames.filter(w=>active(w)).map(location).join('；')||'未见有效财星介入','财星介入，食杀不清')]);
 const main=chosen.god,luFamily=['建禄格','月劫格','比肩格'].includes(primary);
 const evaluateRoutes=()=>{
 if(luFamily){
  const prefix=primary.replace('格','');
  if(any(['正官'])){
   add('lu-officer',prefix+'用官',['正官'],[starCheck('正官'),check('官星有财生或印护的辅佐',active(wealth)&&near(wealth,'正官')||active(print)&&near('正官',print),location(wealth)+'；'+location(print),'官星孤立，财印辅佐不足'),bodyCheck(),cleanOfficial(),check('官星无邻干合绊',!bound('正官'),location('正官'),'官星有合绊')]);
  }
  financeRoute(output,prefix+'用财 · 食伤生财','lu-finance');
  controlRoute('lu-killer',prefix+'用杀 · 食神制杀');
  if(!['正官','七杀',...wealthNames].some(name=>nodes[name].exposed)){
   add('lu-output',prefix+'用食伤 · 泄秀',[output],[starCheck(output),bodyCheck(),check('食伤邻近日主',nearDay(output),location(output),'食伤与日主接应不足'),cleanFood(output)]);
  }
 }else if(primary==='阳刃格'){
  const officer=available(['七杀','正官']);
  add('blade-control',officer==='七杀'?'阳刃驾杀':'阳刃用官',[officer],[starCheck(officer),bodyCheck(),check('官杀有财印辅助',active(wealth)||active(print),location(wealth)+'；'+location(print),'财印辅助不足'),check('没有食伤直接克制所用官杀',!['食神','伤官'].some(name=>active(name)&&near(name,officer)&&!printNames.some(p=>active(p)&&near(p,name))),location(output),'食伤克制官杀'),check('官杀不并透混用',!mixedOfficials,location('正官')+'；'+location('七杀'),'官杀混用'),check('所用官杀没有邻干合绊',!bound(officer),location(officer),'官杀有合绊')]);
 }else if(['正财','偏财'].includes(main)){
  financeRoute(output,output==='伤官'?'财逢伤官生':'财逢食神生');
  officerRoute('wealth-officer','财生官');
  add('wealth-print','财格配印',[print],[starCheck(print),check('财印位置互不直接相碍',!printBroken(print),location(wealth)+'；'+location(print),'财印直接相碍'),check('印星邻近日主',nearDay(print),location(print),'印与日主接应不足'),noKillerAid()]);
 }else if(main==='正官'){
  printRoute('officer-print','官印相生','正官');
  officerRoute('officer-wealth','财官相生',true);
 }else if(main==='七杀'){
  controlRoute('killer-food','食神制杀');
  printRoute('killer-print','杀印相生','七杀');
  controlRoute('killer-hurting','伤官制杀','伤官');
 }else if(main==='食神'){
  financeRoute('食神','食神生财');
  controlRoute('food-killer','食神制杀');
  if(capacity.strength==='偏弱'&&any(['七杀'])&&any(printNames))printRoute('food-uses-print','食神格转杀印相生','七杀');
 }else if(main==='伤官'){
  financeRoute('伤官','伤官生财');
  add('hurting-print','伤官配印',[print],[starCheck('伤官',true),starCheck(print),linkCheck('伤官',print),check('印星邻近日主',nearDay(print),location(print),'印与日主接应不足'),cleanPrint(print),check('不是身旺而印伤同受挤压',capacity.strength!=='偏旺',capacity.strength+'；印用来约束输出并支持承载','身旺，配印并非本次主路')]);
  if(capacity.strength==='偏弱'&&nodes['七杀'].seen)printRoute('hurting-killer-print','伤官格用杀印','七杀');
 }else if(printNames.includes(main)){
  const other=main;
  if(nodes['正官'].seen)printRoute('print-officer','印格用官','正官');
  if(nodes['七杀'].seen)printRoute('print-killer','印格用杀','七杀');
  add('print-output','印格用食伤泄秀',[output],[starCheck(output),check('身印有未受冲根且模型偏旺',hasBodyRoot&&active(other)&&capacity.strength==='偏旺',capacity.strength+'；'+location(other),'身印未达到本版泄秀条件'),check('食伤邻近日主',nearDay(output),location(output),'食伤与日主接应不足'),check('未见财星直接克制月令印',!printBroken(other),location(wealth),'财印直接相碍')]);
  add('print-wealth','印多用财',[wealth],[check('印星在多个地支有未受冲根',new Set(nodes[other].roots.filter(x=>!x.opposed).map(x=>x.pillar)).size>=2,location(other),'未受冲印根未达多处'),check('财透且根不过重',nodes[wealth].exposed&&nodes[wealth].roots.filter(x=>x.index===0&&!x.opposed).length<=1,location(wealth),'财未透或本气根偏重'),check('身有根且模型偏旺',hasBodyRoot&&capacity.strength==='偏旺',capacity.strength+'；'+supportPercent+'%','身印未旺，不取财裁印')]);
 }
 };
 const choices=(names,fixed)=>fixed?[fixed]:names.filter(name=>nodes[name].seen).length?names.filter(name=>nodes[name].seen):[names[0]];
 for(const p of choices(printNames,printNames.includes(main)?main:null))
  for(const w of choices(wealthNames,wealthNames.includes(main)?main:null))
   for(const o of choices(['食神','伤官'],['食神','伤官'].includes(main)?main:null)){
    print=p;wealth=w;output=o;evaluateRoutes();
   }
 const sorted=routes.slice().sort((a,b)=>(a.state==='supported'?0:1)-(b.state==='supported'?0:1)||a.failed.length-b.failed.length);
 const best=sorted[0]||null;
 let state=best?.state||'unassisted',label=best?best.name+(best.state==='supported'?'':' · '+best.failed[0]):'';
 if(!best)label=luFamily?'比劫当令，财官食杀配合不足':primary==='阳刃格'?'刃旺，官杀制约不足':main==='七杀'?'七杀无有效制化':main==='食神'?'食神单用'+(bodyReady?'':' · 身弱需印比支持'):main==='伤官'?'伤官单用，财印接应不足':main==='正官'?'官星单用，财印辅佐不足':wealthNames.includes(main)?'财星单用，生护不足':'印星单用';
 if(matched.length){state='structural-checks-matched';label='专旺结构成立';}
 const outcome=matched.length?'所需季节、支局、干透及阻碍检查全部通过。':best?best.summary:'未检出本版可成立的'+(luFamily?'官、财、杀、食伤取用路线':'辅助配合')+'，因此明确按'+label+'判断，不虚构另一种吉格。';
 const formation={
  state,label,strength:capacity.strength,supportPercent,route:matched.length?primary+' · 专旺同气':best?.name||label,
  checks:matched.length?matched[0].checks.map(c=>({...c,detail:matched[0].explanation})):best?.checks||[],summary:'主格取'+primary+'。'+(matched.length?'严格专旺结构优先于普通月令取格。':reason)+' 配合判断：'+outcome,
  pending:'',boundary:'“成立”限于本站所列的结构条件，不是财富、官职、健康或人生等级判断。'
 };
 const pairings=matched.length?[]:routes.filter(route=>route.state==='supported').map(route=>({name:route.name,evidence:route.checks.filter(check=>check.pass).map(check=>check.detail).join('；'),state:route.state}));
 const concerns=[];
 if(mixedOfficials)concerns.push('官杀并透，尚无有效食神制杀取清，本次不按纯官格配合成立');
 if(officerHurt)concerns.push('伤官直接克官，未见本版可用的印制或财转接');
 if(foodBlocked('食神')&&nodes['食神'].seen)concerns.push('印星与食神直接相邻，财星制印保护不足');
 if(wealthFeedsKiller)concerns.push('财滋未受制七杀，财杀配合受阻');
 return {version:'GX-pattern-3.0',primary,base,monthMain,chosen,candidates,selection:{method:matched.length?'special-structure':method,reason,coUses,groups},formation,routes:matched.length?[]:routes,pairings,concerns,special:matched.length>0,title:primary+' · '+label,facts,capacity:{strength:capacity.strength,supportPercent,dayRoots:facts.dayRoots},sources:patternRuleSources,priority:'本版约定：严格特殊结构优先；本气透出保留；本气未透时审完整会支、余气透出及财格救应；禄劫刃另选配合。配合先选全部通过者，再选缺项较少者，同分依本版固定次序。多透、多会保留兼用，不声称流派唯一结论。'};
}
