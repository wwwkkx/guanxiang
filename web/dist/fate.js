/* Transparent, limited traditional pattern screening, not a destiny prediction. */
function patternAssessment(ch){
  const dm=ch.p[2][0],month=ch.p[1][1],hidden=H[month],visible=ch.p.filter((_,i)=>i!==2).map(p=>G[p[0]]);
  const candidates=hidden.map((h,i)=>({stem:h,god:god(dm,GI[h]),main:i===0,exposed:visible.includes(h)}));
  // Priority is an explicit product heuristic, not an exhaustive classical rule.
  const chosen=candidates.find(c=>c.main&&c.exposed)||candidates.find(c=>c.exposed)||candidates[0];
  const special=['比肩','劫财'].includes(chosen.god);
  return {candidates,chosen,title:special?'比劫当令 · 暂不按普通八格定格':chosen.god+'格候选',special};
}
function patternMarkup(ch){
  const a=patternAssessment(ch),c=a.chosen,loc=godLocations(ch),dm=ch.p[2][0];
  const signals=[['杀印相生',['七杀'],['正印','偏印']],['食神制杀',['食神'],['七杀']],['官印相生',['正官'],['正印','偏印']],['伤官配印',['伤官'],['正印','偏印']],['食伤生财',['食神','伤官'],['正财','偏财']]];
  const qualified=signals.filter(([,x,y])=>x.some(g=>loc[g])&&y.some(g=>loc[g]));
  return `<section class="panel plain-reading fate-assessment"><h3>命格判断 · ${a.title}</h3><p><b>本页初判：</b>${a.special?'月令筛选落在比劫，应另查建禄、月刃等体系；本页不自动给出这些格名。':`按本页“月令藏干与透干”筛选，优先以${c.god}格作为观察方向。${c.exposed?'月令中的'+c.stem+'在其他天干也出现（透干），候选依据相对明确。':'月令藏干没有透出，暂以本气取候选，依据有限。'}`}这里的格局是传统结构分类，不是命好命坏的等级。</p><div class="chart-scroll"><table class="birth-table"><caption>为什么这样判断</caption><thead><tr><th>月令藏干</th><th>相对${G[dm]}日主</th><th>是否透干</th><th>本页取舍</th></tr></thead><tbody>${a.candidates.map(x=>`<tr><td>${x.stem} · ${x.main?'本气':'余气'}</td><td>${x.god}</td><td>${x.exposed?'已透':'未透'}</td><td>${x===c?'优先候选':'保留为其他线索'}</td></tr>`).join('')}</tbody></table></div><p><b>白话解释：</b>本盘优先观察“${topicText[c.god][0]}”。${topicText[c.god][1]} 这是用传统符号提出观察角度，不是从出生日期确定你的性格或职业。</p><p><b>辅助结构：</b>${qualified.length?qualified.map(([n,x,y])=>`${n}（${[...x,...y].filter(g=>loc[g]).map(g=>g+'：'+loc[g].join('、')).join('；')}）`).join('；'):'未检出本页支持的组合线索'}。这些可以并见，但不能同时当成已经成立的多个命格。</p><p><b>尚未完成的判定：</b>本页未完整实现月令司令分日、合化条件、格局成败救应、从格与专旺格；${loc['正官']&&loc['七杀']?'本盘官杀同见，也需要进一步判断清浊与去留；':''}所以结论是候选，不声称完整定格，也不自动断富贵或灾祸。</p><details><summary>查看判断口径与出处</summary><p>参考《子平真诠·论用神》以月令观察格局的思路。产品简化规则：月令本气透干优先，其次选已透的月令藏干，均不透则暂取本气；多个余气透出时按表内藏干顺序保留优先候选。此排序不是古籍完整算法，月令取格也不等于喜用神判断。</p><a href="https://donglishuzhai.net/chapter/3721.html" target="_blank" rel="noreferrer">《子平真诠·论用神》原文</a></details></section>`;
}
function branchLinks(z,targets){
  const together=[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]],out=[];
  targets.forEach(({branch,label})=>{if(z===branch)out.push(label+'与'+Z[z]+'同支');else if(mod(z-branch,12)===6)out.push(Z[z]+'与'+label+Z[branch]+'相冲');else if(together.some(p=>p.includes(z)&&p.includes(branch)))out.push(Z[z]+'与'+label+Z[branch]+'六合');});
  return out;
}
function periodReading(gz,ch,kind,cycleGz){
  if(!gz)return '<p>尚未进入第一步大运。这一段称为童限，不虚构一柱大运；下方仍可查看各流年与原局的关系。</p>';
  const g=GI[gz[0]],z=Z.indexOf(gz[1]),dm=ch.p[2][0],tg=god(dm,g),bg=god(dm,GI[H[z][0]]),loc=godLocations(ch);
  const targets=ch.p.map((p,i)=>({branch:p[1],label:'原局'+pillarNames[i]}));
  if(cycleGz)targets.push({branch:Z.indexOf(cycleGz[1]),label:'所在大运'});
  const links=branchLinks(z,targets),same=ch.p.flatMap((p,i)=>G[p[0]]+Z[p[1]]===gz?[pillarNames[i]]:[]);
  const primary=patternAssessment(ch).chosen.god;
  let interaction=tg===primary?`与原局月令主线的${primary}同类，属于重复出现的观察主题，并非自动加强吉运。`:`与原局月令主线的${primary}不同，需要把“${topicText[tg][0]}”与“${topicText[primary][0]}”一起看，不能只按一个十神定吉凶。`;
  const combo=[];
  if(tg==='七杀'&&(loc['正印']||loc['偏印']))combo.push('这一柱带来七杀，而原局有印星，可观察“压力由学习与支持来承接”的杀印链条，但仍未证明成格');
  if(['正印','偏印'].includes(tg)&&loc['七杀'])combo.push('这一柱带来印星，原局已有七杀，可观察是否具备将挑战转成学习与方法的条件');
  if(tg==='食神'&&loc['七杀'])combo.push('食神与原局七杀相遇，可用“以技能和具体方案应对要求”理解候选制杀关系');
  return `<div class="period-reading"><p><b>${kind}主线：</b>${gz}，天干${gz[0]}为${tg}，地支${gz[1]}本气${H[z][0]}为${bg}。前者可理解为“${topicText[tg][0]}”，后者补充“${topicText[bg][0]}”；两层并看，不代表这一段只会发生某一种事情。</p><p><b>放回你的原局：</b>${interaction}${combo.length?combo.join('；')+'。':''}</p><p><b>组合变化：</b>${links.length?links.join('；')+'。同支是符号重复，相冲可作调整与拉扯的观察题，六合可作联结与协调的观察题；合不等于合化，也不一定吉，冲不一定凶。':'在本页检查的同支、六冲和六合中，未见与原局'+(cycleGz?'及所在大运':'')+'的对应关系；不代表没有其他关系。'}${same.length?'与原局'+same.join('、')+'干支完全相同（伏吟），仅标记重复，不据此预测事件。':''}</p><p><b>可用的提醒：</b>${topicText[tg][1]}${kind==='流年'?' 这一年要放在所选大运的背景下理解，不把年度标签当作事件预告。':' 这是十年层面的观察方向，不意味着十年内每年都相同；请继续看下方流年。'}</p></div>`;
}
const basicFortunes=renderFortunes;
renderFortunes=function(d,ch){
  basicFortunes(d,ch);
  const genders=d.gender==='0'?[0]:d.gender==='1'?[1]:[1,0];
  $$('#fortune-content .fortune-section').forEach((section,index)=>{
    const cycles=ch.ec.getYun(genders[index],2).getDaYun(10),buttons=[...section.querySelectorAll('.cycle')],detail=section.querySelector('.year-detail');
    buttons.forEach((btn,i)=>{const previous=btn.onclick;btn.onclick=()=>{previous();const cycle=cycles[i],gz=cycle.getGanZhi();detail.insertAdjacentHTML('afterbegin',`<p>${gz||'起运前'} · ${cycle.getStartYear()}–${cycle.getEndYear()} ${gz?'大运总览':'童限总览'}。完整解读集中在上方“所选时段如何读”，点选年份即可切换。</p><p>流年以立春换年。下列为历法库的年度分组，交运所在公历年不是整年都属于同一步大运；交运前后请分别比较相邻两步，不用本表推断具体月份的事件。</p>`);const years=cycle.getLiuNian();detail.querySelectorAll('.year-grid>article').forEach((card,j)=>{const year=years[j].getYear(),jump=document.createElement('button');jump.type='button';jump.dataset.fateYear=String(year);jump.textContent=year+'年 · 查看流年解读';jump.onclick=()=>window.dispatchEvent(new CustomEvent('gx-period-query',{detail:{year}}));card.appendChild(jump);});};});
    const active=buttons.find(b=>b.classList.contains('selected'))||buttons[0];active?.click();
  });
};
const beforeFateRender=render;
render=function(d,ch,w,temp){const answer=beforeFateRender(d,ch,w,temp);$('#pillar-details').insertAdjacentHTML('afterbegin',patternMarkup(ch));$('#patterns').insertAdjacentHTML('afterbegin',patternMarkup(ch));return answer;};
