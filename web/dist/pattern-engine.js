/* GX-pattern-3.0: classify first, then make an explicit auditable route decision. */
function auditWealthFeedsKill(ch,wealth,kill){
 if(!['正财','偏财'].includes(wealth?.god)||kill?.god!=='七杀')return null;
 const dm=ch.p[2][0],stems=ch.p.map(([g])=>G[g]),branches=ch.p.map(([,z])=>z),pillarNames=['年','月','日','时'],facts=patternPositionFacts(ch);
 const positionsOf=target=>stems.flatMap((stem,i)=>i!==2&&god(dm,GI[stem])===target?[i]:[]);
 const rootsOf=stem=>facts.nodes[god(dm,GI[stem])].roots.filter(root=>!root.opposed).map(root=>pillarNames[root.pillar]+'支'+Z[root.branch]);
 const killPositions=positionsOf('七杀').filter(i=>stems[i]===kill.stem),foodPositions=positionsOf('食神');
 const killRoots=rootsOf(kill.stem),food=foodPositions.map(i=>{
  const stem=stems[i],roots=rootsOf(stem);
  const distance=Math.min(...killPositions.map(k=>Math.abs(i-k)));
  const suppressed=['正印','偏印'].some(name=>facts.nodes[name].rooted&&facts.nodes[name].stems.some(print=>Math.abs(i-print.pillar)<=1)&&!['正财','偏财'].some(w=>facts.nodes[w].rooted&&facts.nodes[w].stems.some(finance=>facts.nodes[name].stems.some(print=>Math.abs(finance.pillar-print.pillar)<=1))));
  return {stem,pillar:pillarNames[i],roots,distance,suppressed,direct:roots.length>0&&distance===1&&!suppressed};
 });
 const directFood=food.find(f=>f.direct),rootedKill=killRoots.length>0,foodRescue=!!directFood;
 const killCombination=killPositions.flatMap(k=>stems.flatMap((stem,i)=>i!==k&&Math.abs(i-k)===1&&Math.abs(GI[stem]-GI[kill.stem])===5?[pillarNames[i]+'干'+stem]:[]));
 // This is a transparent screening convention, not a claim that every school uses the same success threshold.
 const status=rootedKill&&!foodRescue&&!killCombination.length?'财滋杀，财格受损':foodRescue?'财格带杀，食神制杀有接应':killCombination.length?'财格带杀，天干合杀有牵制':'财格带杀，杀根较浅';
 const checks=[
  {label:'七杀透干',pass:killPositions.length>0,detail:killPositions.map(i=>pillarNames[i]+'干'+stems[i]).join('、')},
  {label:'七杀有根',pass:rootedKill,detail:killRoots.length?killRoots.join('、')+'藏'+kill.stem:'四支未见'+kill.stem+'同字根'},
  {label:'食神透干',pass:food.length>0,detail:food.length?food.map(f=>f.pillar+'干'+f.stem).join('、'):'原局天干未见食神'},
  {label:'食神有未受冲同字根且贴近七杀',pass:food.some(f=>f.roots.length>0&&f.distance===1),detail:food.length?food.map(f=>`${f.pillar}干${f.stem}${f.roots.length?'在'+f.roots.join('、')+'有未受冲同字根':'在四支无未受冲同字根'}；与${pillarNames[killPositions[0]]}干${kill.stem}${f.distance===1?'相邻':`中间隔着${pillarNames.slice(Math.min(pillarNames.indexOf(f.pillar),killPositions[0])+1,Math.max(pillarNames.indexOf(f.pillar),killPositions[0])).join('干、')}干`}`).join('；'):'未见食神'},
  {label:'食神没有被邻干印星牵制',pass:food.length>0&&food.some(f=>!f.suppressed),detail:food.length?food.map(f=>`${f.pillar}干${f.stem}${f.suppressed?'受相邻印星克制':'未见相邻印星克制'}`).join('；'):'未见食神'},
  {label:'七杀另有天干相合',pass:killCombination.length>0,detail:killCombination.length?killCombination.join('、')+'紧邻七杀；这里只按合绊作牵制，不当作已经合化':'七杀旁无天干五合接应'}
 ];
 return {status,checks,killRoots,food,foodRescue,rootedKill,killCombination,summary:rootedKill&&!foodRescue&&!killCombination.length?'七杀已透且有根，财能生杀；原局虽见食神，但它没有同时满足有根、贴近和不受邻干印星牵制三项，本版据此判财格受损，不把“食神制杀”当作已成立的救应。月令之财藏而未透，因此这也不是把古籍“财透七杀”四字原样套在本盘上。':foodRescue?'七杀透出，但食神有根、贴近七杀且未受相邻印星克制，本版判有直接制杀接应，不能直接说财格已破。':killCombination.length?'七杀透出，但邻干与七杀形成天干五合，本版把合绊计为一条牵制线索；这不等于已经合化，也不直接判财格受损。':'七杀透出但同字根浅，本版不把财生杀自动升级为已破格。'};
}
function classifyPattern(ch){
 const dm=ch.p[2][0],element=GE[dm],month=ch.p[1][1],branches=ch.p.map(p=>p[1]),visible=ch.p.filter((_,i)=>i!==2).map(p=>G[p[0]]);
 const candidates=H[month].map((h,i)=>({stem:h,god:god(dm,GI[h]),main:i===0,exposed:visible.includes(h)}));
 const chosen=candidates[0],transformed=!chosen.exposed?candidates.slice(1).find(c=>c.exposed)||null:null;
 const lu=[2,3,5,6,5,6,8,9,11,0],blade={0:3,2:6,4:6,6:9,8:0};
 const base=month===lu[dm]?'建禄格':blade[dm]===month?'阳刃格':chosen.god==='劫财'?'月劫格':chosen.god==='比肩'?'比肩格':chosen.god+'格';
 const specs=[
 {name:'曲直格',el:'木',sets:[[11,3,7],[2,3,4]],months:[2,3,4],extra:'木日，春令，木三合或三会齐全',allowed:['木','水']},
 {name:'炎上格',el:'火',sets:[[2,6,10],[5,6,7]],months:[5,6,7],extra:'火日，夏令，火三合或三会齐全',allowed:['火','木']},
 {name:'从革格',el:'金',sets:[[5,9,1],[8,9,10]],months:[8,9,10],extra:'金日，秋令，金三合或三会齐全',allowed:['金','土']},
 {name:'润下格',el:'水',sets:[[8,0,4],[11,0,1]],months:[11,0,1],extra:'水日，冬令，水三合或三会齐全',allowed:['水','金']},
 {name:'稼穑格',el:'土',sets:[[4,10,1,7]],months:[4,10,1,7],extra:'土日，四季月，辰戌丑未齐全',allowed:['土','火']}
 ];
 const audits=specs.map(s=>{
 const set=s.sets.find(a=>a.every(z=>branches.includes(z))),controller=E[(E.indexOf(s.el)+3)%5];
 const checks=[{label:s.el+'日主',pass:element===s.el},{label:'符合本版季节条件',pass:s.months.includes(month)},{label:'所需支局齐全',pass:!!set},{label:'天干只见同类与印星',pass:ch.p.every(([g])=>s.allowed.includes(GE[g]))},{label:'成局所需地支之外，本气无克日主五行',pass:branches.every(z=>set?.includes(z)||GE[GI[H[z][0]]]!==controller)},{label:'成局地支无六冲（稼穑不套用此项）',pass:s.el==='土'||!!set&&set.every(z=>!branches.includes((z+6)%12))}];
 return {name:s.name,checks,matched:checks.every(x=>x.pass),explanation:s.extra};
 });
 const wealthKill=auditWealthFeedsKill(ch,chosen,transformed),wealthFeedsKill=!!wealthKill;
 const decision=resolvePatternDecision(ch,{base,candidates,audits,wealthKill});
 return {...decision,transformed,wealthFeedsKill,wealthKill,audits};
}
patternAssessment=classifyPattern;
function definitivePatternMarkup(ch){
 const a=classifyPattern(ch),e=guideEscape;
 const state={supported:'配合成立',constrained:'配合受阻',unassisted:'单用本格','structural-checks-matched':'专旺结构成立'}[a.formation.state];
 const audit=checks=>'<div class="pattern-audit">'+checks.map(c=>'<div><b class="'+(c.pass?'is-pass':'is-fail')+'">'+(c.pass?'✓':'×')+'</b><span>'+e(c.label)+'</span><small>'+e(c.detail||'按本版所列结构条件核对')+'</small></div>').join('')+'</div>';
 const selected='<div class="pattern-route-result"><span class="pattern-label">主配合 · '+state+'</span><strong>'+e(a.formation.label)+'</strong><p>五行结构模型为'+e(a.formation.strength)+'，生扶占'+a.formation.supportPercent+'%。根气、透干、位置及牵制逐项参与判断，不以这个比例单独定成败。</p>'+(a.formation.checks.length?'<details class="guide-proof"><summary>查看本次结论的逐项依据</summary>'+audit(a.formation.checks)+'</details>':'')+'</div>';
 const routes=a.routes.length?'<details class="guide-proof pattern-route-alternatives"><summary>其他配合为何采用或排除</summary>'+a.routes.map(route=>'<section class="pattern-route-option"><h4>'+e(route.name)+' · '+(route.state==='supported'?'通过':'未通过')+'</h4><p>'+e(route.summary)+'</p>'+audit(route.checks)+'</section>').join('')+'</details>':'';
 const coUses=a.selection.coUses.length?'<details class="guide-proof"><summary>兼用与会支变化</summary>'+a.selection.coUses.map(text=>'<p>'+e(text)+'</p>').join('')+'<p>兼用不自动取代主格；本站采用固定次序保证同一输入得到相同结论，不把该次序宣称为所有流派的唯一标准。</p></details>':'';
 return '<section class="panel plain-reading fate-assessment" data-pattern-version="'+a.version+'"><div class="pattern-heading"><span class="pattern-label">命格判断 · 月令取格＋配合审查</span><h3>'+e(a.primary)+'</h3><p class="pattern-formation-status">'+e(a.formation.summary)+'</p></div>'+selected+'<div class="pattern-steps"><div><span>01 · 月令来源</span><b>'+Z[ch.p[1][1]]+'月</b><small>本气'+a.monthMain.stem+' · '+a.monthMain.god+'</small></div><div><span>02 · 最终取格</span><b>'+e(a.primary)+'</b><small>'+e(a.chosen.stem+' · '+a.chosen.god)+'</small></div><div><span>03 · 配合结论</span><b>'+state+'</b><small>'+e(a.formation.route)+'</small></div></div>'+coUses+routes+'<details class="guide-proof"><summary>取格过程与采用的规则</summary><p>日主'+G[ch.p[2][0]]+GE[ch.p[2][0]]+'，月令依次藏'+H[ch.p[1][1]].join('、')+'。'+e(a.selection.reason)+'</p><p>'+e(a.priority)+'</p><p>邻近按同柱或相邻柱筛查；根气分别记录同字本气、余气和六冲。辅助神只暗藏、无根或位置隔开，会列为不通过，不因两个十神同时出现就宣告成格。五合只记录合绊，不假定已经合化。</p><p>从格、化气等存在不同取法，本版未强贴这些名称；未通过严格特殊结构时，仍给出普通主格及配合结论。</p>'+a.sources.map(source=>'<p><a href="'+source.url+'" target="_blank" rel="noreferrer">《子平真诠》· '+e(source.name)+'</a></p>').join('')+'</details><details class="guide-proof"><summary>查看专旺特殊格检查</summary>'+a.audits.map(x=>'<h4>'+x.name+'：'+(x.matched?'通过':'未通过')+'</h4><ul>'+x.checks.map(c=>'<li>'+(c.pass?'✓':'—')+' '+c.label+'</li>').join('')+'</ul>').join('')+'</details>'+(a.concerns.length?'<aside class="pattern-conflict-note"><b>带忌与牵制</b><p>'+a.concerns.map(e).join('；')+'。</p></aside>':'')+'<p class="guide-meta pattern-boundary">'+e(a.formation.boundary)+'</p></section>';
}
patternMarkup=definitivePatternMarkup;
const patternFinalRender=render;
render=function(d,ch,w,temp){
 const answer=patternFinalRender(d,ch,w,temp),a=classifyPattern(ch),starts=$$('#reading-guide > .guide-start');
 // The older fate layer writes the same full card to Calendar and Structure.
 // Keep a single canonical full assessment in Structure and short references.
 $$('#pillar-details .fate-assessment').forEach(card=>card.remove());
 if(starts[1])starts[1].outerHTML=`<section class="panel guide-start pattern-reference"><span class="pattern-label">你的主格与配合</span><h3>${a.primary}</h3><p><b>${a.formation.label}</b></p><p>${a.formation.summary}</p><button type="button" data-pattern-structure>查看十神格局依据</button></section>`;
 const openStructure=()=>document.querySelector('[data-tab="structure"]')?.click();
 document.querySelector('[data-pattern-structure]')?.addEventListener('click',openStructure);
 const calendarLink=document.querySelector('#pillar-details .calendar-reading-link');
 if(calendarLink&&!calendarLink.querySelector('[data-pattern-structure]')){
  calendarLink.insertAdjacentHTML('beforeend','<button type="button" data-pattern-structure>查看十神格局依据</button>');
  calendarLink.querySelector('[data-pattern-structure]').addEventListener('click',openStructure);
 }
 if(starts[0]&&a.primary!==a.base)starts[0].querySelector('.guide-shortcuts')?.insertAdjacentHTML('beforebegin',`<p class="pattern-context-note">月令本气来源为${a.base}，本次依透干、会支与救应主取${a.primary}。下方生活专题另按相关十神展开，不会因此改写主格。</p>`);
 return {...answer,pattern:a.primary,patternVersion:a.version};
};
