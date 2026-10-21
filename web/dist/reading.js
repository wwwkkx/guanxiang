/* Explain observed chart relationships; do not infer real-world outcomes. */
const pillarNames=['年柱','月柱','日柱','时柱'];
const fiveElementWeightNote='五行结构模型：以五行总加权为分母；同类与印星生扶占比用于本页的简化承载提示。';
const tenGodWeightNote='十神线索模型：以全部透干与藏干位置线索权重为分母（不计日干本身），只安排阅读优先级，不用于判身强身弱；不能与五行生扶占比相加或直接比较。';
const topicText={
  比肩:['自主与同伴','把自己能独立完成的部分和需要协作的部分分清，避免把坚持变成不愿求助。'],
  劫财:['合作与资源边界','合作前约定分工与资源归属，比凭默契更稳妥；这并不表示一定破财。'],
  食神:['表达与技能积累','可把学习成果转成作品、讲解或可重复的方法，让输出形成积累。'],
  伤官:['创新与质疑','提出不同意见时配上证据和可执行方案，让质疑成为改进，而非只停留在反对。'],
  正财:['经营与稳定积累','可以用预算、进度表和复盘来管理投入；财星不等于实际财富多少。'],
  偏财:['机会与资源调配','面对新机会先核实成本与承受能力，不把机会感当成收益保证。'],
  正官:['规则与责任','把外部要求拆成清晰任务，同时划定责任边界，避免把所有要求都揽到自己身上。'],
  七杀:['压力与挑战','面对高要求，先拆解难点，再寻找训练与支持；七杀不是灾祸的代名词。'],
  正印:['学习与支持','遇到难题可借助系统学习、导师反馈与可靠资料，同时用实践检验理解。'],
  偏印:['独立探索','给独立研究留空间，再通过作品或反馈验证想法，避免只在自己的推演中打转。']
};
function godLocations(ch){const out={};ch.p.forEach(([g,z],i)=>{if(i!==2)(out[god(ch.p[2][0],g)]??=[]).push(pillarNames[i]+'天干'+G[g]);H[z].forEach(h=>(out[god(ch.p[2][0],GI[h])]??=[]).push(pillarNames[i]+Z[z]+'中藏'+h));});return out;}
function plainReading(d,ch,w,temp){
  const dm=ch.p[2][0],sc=scores(ch,temp),a=analyze(ch,sc),loc=godLocations(ch),rank=[...E].sort((x,y)=>sc[y]-sc[x]);
  const exposed=E.filter(e=>ch.p.some(([g])=>GE[g]===e)),hidden=E.filter(e=>ch.p.some(([,z])=>H[z].some(h=>GE[GI[h]]===e)));
  const missing=E.filter(e=>!exposed.includes(e)&&!hidden.includes(e));
  const roots=ch.p.flatMap(([,z],i)=>H[z].some(h=>GE[GI[h]]===GE[dm])?[pillarNames[i]+Z[z]]:[]);
  const month=Z[ch.p[1][1]],main=H[ch.p[1][1]][0],mg=god(dm,GI[main]);
  const origin=d.climate!=='auto'&&d.climate?'你选择的寒暖情境折算值':Number.isFinite(w.temp)?'历史气象再分析参考值':'气象缺失时的纬度／月份估计值';
  const decision=typeof classifyPattern==='function'?classifyPattern(ch):null;
  let cards=[['先把这张盘读成一句话',`你的四柱是 ${ch.p.map(([g,z])=>G[g]+Z[z]).join('、')}，以日干${G[dm]}${GE[dm]}作为分析中心（称为“日主”，不是生肖）。生在${month}月，月支主气是${main}${GE[GI[main]]}，相对日主属于${mg}。这是月令本气来源，不直接等于最终主格。${decision?'本版最终主取'+decision.primary+'，配合为'+decision.formation.label+'；逐项依据集中在十神格局页。':'取格还需看透干、会支与配合。'}不是先数缺哪一行。`],
  ['五行：看得见的与藏在里面的',`天干出现${exposed.join('、')}；地支藏干中有${hidden.join('、')}。${missing.length?'在这两层中未见'+missing.join('、')+'，但未见不等于必须补。':'把藏干也算进去，五行都有出现，不能只看表面就说缺某一行。'}本页加权模型中${rank[0]}分值最高、${rank.at(-1)}最低；这些分数包含月令和藏干权重，不是元素数量、吉凶分数或科学测量。`],
  ['日主承载：支持从哪里来',`${roots.length?'同五行藏在'+roots.join('、')+'，传统称为“有根”，意思是地支中有同类支持，不是日主孤立。':'四支藏干未见与日主同五行，传统称同类根气不足；仍需看印星与月令，不能仅凭这一点断弱。'}${fiveElementWeightNote}当前五行生扶占比为${Math.round(a.ratio*100)}%，给出“${a.strength}”。${a.strength==='偏弱'?'可把它理解为模型认为外部消耗或约束较突出，解读时更关注支持是否足够。':a.strength==='偏旺'?'可把它理解为模型认为同类和支持较集中，解读时更关注这些支持能否转成实际输出。':'可把它理解为模型未显示支持或消耗一方明显压倒另一方，应继续看具体组合。'}这不是体质、能力或人生好坏的评价。`],
  ['寒暖：与你的出生地怎样一起看',`${origin}约为${temp.toFixed(1)}℃。${temp<10?'当前情境偏冷，因此调候视角会多问“盘中有没有温养的条件”，而不是直接将火少判为坏。':temp>27?'当前情境偏热，因此调候视角会多问“有没有润泽与缓和的条件”，而不是火多就一定更好。':'当前情境没有落在本页明显寒热阈值外，气候层不应压过节令和组合本身。'}你的月柱仍是${G[ch.p[1][0]]}${month}，出生地温度不会把这个月柱改掉。气温只是额外情境，不能据此断言北方一定好、南方一定差，也不是已被科学验证的命运因素。`]];
  const structures=[['杀印相生',['七杀'],['正印','偏印'],'压力 → 学习与支持 → 自己','遇到挑战时通过训练、学习和支持系统消化要求'],['食神制杀',['七杀'],['食神'],'技能与表达 → 应对压力','以具体技能、方案和稳定输出回应高要求'],['官印相生',['正官'],['正印','偏印'],'规则与责任 → 学习与支持','通过理解规则、系统学习和可靠指导承接责任']];
  structures.forEach(([title,left,right,chain,meaning])=>{const ls=left.filter(k=>loc[k]),rs=right.filter(k=>loc[k]),routes=decision?.routes.filter(route=>route.name.includes(title))||[],passed=routes.find(route=>route.state==='supported'),checked=passed||routes[0],verdict=checked?(passed?'本版这条配合的结构检查已通过；通过的是所列规则，不是职业或成就保证。':checked.summary+'详见十神格局页的逐项依据。'):'这里仅列局部同见关系，不把它当作当前主格或已经成立的配合；最终结论以十神格局页为准。';cards.push([title+'：这张盘有没有线索？',ls.length&&rs.length?`本盘${ls.map(k=>k+'见于'+loc[k].join('、')).join('；')}；${rs.map(k=>k+'见于'+loc[k].join('、')).join('；')}。可观察“${chain}”的关系，通俗说是${meaning}。同见不等于成格，透干、根气、位置与制化要分开核对。${verdict}`:`本盘尚未同时检出${left.join('／')}与${right.join('／')}，所以不把“${title}”当作主要解释。不能因为这个格局名字好听，就给每张盘套用。`]);});
  const prominent=Object.keys(loc).sort((x,y)=>loc[y].length-loc[x].length).slice(0,2);
  cards.push(['落到日常：可以怎样使用这些解读',prominent.map(k=>`${k}出现在${loc[k].join('、')}，可作为“${topicText[k][0]}”的自我观察题：${topicText[k][1]}`).join(' ')+' 这些是供反思的建议，不是从生日证实的性格结论；若与你的经历不符，应以现实为准。']);
  return '<h3>你的生辰，白话解读</h3><p>逐条对应这张盘，不把术语当答案。以下是基于已展示规则的传统解释，不是人工命理师或大模型实时批命。</p>'+cards.map(([title,body],i)=>`<article class="reading-section"><h4>${String(i+1).padStart(2,'0')} · ${title}</h4><p>${body}</p></article>`).join('');
}
const detailedRender=render;
render=function(d,ch,w,temp){
  const answer=detailedRender(d,ch,w,temp),dm=ch.p[2][0];
  const rows=[['天干',([g])=>G[g]],['干神',([g],i)=>i===2?'日主（自己）':god(dm,g)],['地支',([,z])=>Z[z]],['藏干',([,z])=>H[z].map((h,j)=>h+' · '+(j?'余气':'本气')).join('<br>')],['支神',([,z])=>H[z].map(h=>h+' → '+god(dm,GI[h])).join('<br>')],['五行',([g,z])=>GE[g]+'／'+ZE[z]],['阴阳',([g,z])=>(g%2?'阴':'阳')+'／'+(z%2?'阴':'阳')],['纳音',(_,i)=>(i<2?ch.ec:ch.localEc)['get'+['Year','Month','Day','Time'][i]+'NaYin']()],['旬空',(_,i)=>(i<2?ch.ec:ch.localEc)['get'+['Year','Month','Day','Time'][i]+'XunKong']()]];
  const host=$('#pillar-details');host.className='';host.innerHTML='<div class="panel"><div class="chart-scroll" tabindex="0" role="region" aria-label="生辰四柱对照表，可横向滚动"><table class="birth-table"><caption>生辰四柱对照表</caption><thead><tr><th scope="col">项目</th>'+pillarNames.map(n=>'<th scope="col">'+n+'</th>').join('')+'</tr></thead><tbody>'+rows.map(([label,fn])=>'<tr><th scope="row">'+label+'</th>'+ch.p.map((p,i)=>'<td'+(i===2?' class="day-column"':'')+'>'+fn(p,i)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div><p class="table-guide">怎么看：先看日柱天干（自己），再横向比较其他三柱。干神是天干相对日主的十神；藏干是地支内含的天干；支神逐一对应藏干的十神，不是另一个独立干支。纳音和旬空是辅助标签，不单独用于定吉凶。</p></div><aside class="panel calendar-reading-link"><h3>四柱核对完成后，再看解读</h3><p>五行结构、承载提示与白话解读集中在总览中，这里保留历法与干支依据。</p><button type="button" data-reading-overview>查看总览解读</button></aside>';
  host.querySelector('[data-reading-overview]').onclick=()=>document.querySelector('[data-tab="overview"]')?.click();
  $('#reading').innerHTML=plainReading(d,ch,w,temp);
  // Avoid presenting co-occurrence checks as confirmed classical patterns.
  $$('#patterns .pattern p').forEach(p=>{p.textContent=p.textContent.replace('当前条件成立。','仅检出候选线索，不代表成格。')});
  $('#fortune-content').insertAdjacentHTML('afterbegin','<p class="context">已根据所填性别自动计算顺逆，无需自行选择排法。</p>');
  $$('.tab,.tab-panel').forEach(x=>x.classList.remove('active'));$('[data-tab="calendar"]').classList.add('active');$('#calendar').classList.add('active');
  return answer;
};
