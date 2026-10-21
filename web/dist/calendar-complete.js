/* GX-calendar-3: labels are traditional lookup rules, never event predictions. */
const calendarBaseColors={木:'#72d3ab',火:'#ff8e87',土:'#cbb18a',金:'#f3c66e',水:'#7ebfff'};
const calendarElementTokens={木:'--gx-element-wood',火:'--gx-element-fire',土:'--gx-element-earth',金:'--gx-element-metal',水:'--gx-element-water'};
const calendarColors=Object.fromEntries(Object.entries(calendarBaseColors).map(([element,color])=>[element,`var(${calendarElementTokens[element]}, ${color})`]));
function calendarElementColor(element){return getComputedStyle(document.documentElement).getPropertyValue(calendarElementTokens[element]).trim()||calendarBaseColors[element];}
const colorElement=(text,el,large=false)=>`<span class="element-label${large?' element-large':''}" style="color:${calendarColors[el]}">${text}</span>`;
const lifeStages=['长生','沐浴','冠带','临官','帝旺','衰','病','死','墓','绝','胎','养'];
const lifeStart=[11,6,2,9,2,9,5,0,8,3];
function lifeStage(g,z){return lifeStages[mod((z-lifeStart[g])*(g%2?-1:1),12)]}
const stageNotes={长生:'取象为开始生长，可理解为学习、适应和逐步建立基础。',沐浴:'取象为整饰与变化，阅读重点是试探、调整与边界。',冠带:'取象为逐渐成形，关注准备是否能转成稳定的做事方式。',临官:'取象为开始承担职责，关注能力如何落实到具体任务。',帝旺:'取象为力量集中，既看主动发挥，也看是否留有调整余地。',衰:'取象为由盛转缓，更适合用整理和取舍理解，并非人生衰败。',病:'是十二阶段的术语，表示气势退缓，不代表身体疾病。',死:'是气势收藏的阶段名，不涉及寿命或死亡预测。',墓:'取象为收纳、积蓄，要结合藏干理解，不等于灾祸。',绝:'取象为旧势暂歇、新势未起，不代表没有发展机会。',胎:'取象为正在酝酿，关注尚未成形的想法与条件。',养:'取象为培养和积累，关注基础、支持与持续投入。'};
function chartStars(d,ch){
 const dm=ch.p[2][0],yg=ch.p[0][0],yz=ch.p[0][1],mz=ch.p[1][1],dz=ch.p[2][1],out=ch.p.map(()=>[]);
 const add=(i,name,rule,note)=>{if(!out[i].some(x=>x.name===name))out[i].push({name,rule,note})};
 const stemRule=(name,table,note)=>[...new Set([yg,dm])].forEach(g=>ch.p.forEach(([,z],i)=>{if(table[g].includes(z))add(i,name,`${G[g]}（年干或日干）查${table[g].map(x=>Z[x]).join('、')}，本柱见${Z[z]}`,note)}));
 stemRule('天乙贵人',[[1,7],[0,8],[11,9],[11,9],[1,7],[0,8],[1,7],[2,6],[3,5],[3,5]],'传统取象为支持与解难。可以从现实中辨认可靠的人、制度和资源，不代表一定有人替你解决困难。');
 stemRule('太极贵人',[[0,6],[0,6],[3,9],[3,9],[4,10,1,7],[4,10,1,7],[2,11],[2,11],[5,8],[5,8]],'传统取象偏向思考、探索与事物始终。可联系独立学习与系统梳理，不表示天生具有特殊能力。');
 stemRule('文昌贵人',[[5],[6],[8],[9],[8],[9],[11],[0],[2],[3]],'本页采用常用十干文昌表，象征学习与表达。更实际的阅读是重视练习、反馈和长期积累，而非推断学历或考试结果。');
 stemRule('国印贵人',[[10],[11],[1],[2],[1],[2],[4],[5],[7],[8]],'取象为规则、文书与职责。遇到重要约定时把材料、权限和流程核对清楚，比将其理解为官位保证更合适。');
 const groups=[[8,0,4],[2,6,10],[5,9,1],[11,3,7]],horse=[2,8,11,5],rob=[5,11,2,8],lost=[11,5,8,2];
 [...new Set([yz,dz])].forEach(ref=>{const k=groups.findIndex(a=>a.includes(ref));ch.p.forEach(([,z],i)=>{
  if(z===horse[k])add(i,'驿马',`${Z[ref]}（年支或日支）所属三合组查${Z[horse[k]]}`,'取象为流动、转换与跨环境适应。可以观察学习、工作是否需要切换场景，不直接预言搬家或出国。');
  if(z===rob[k])add(i,'劫煞',`${Z[ref]}（年支或日支）所属三合组查${Z[rob[k]]}`,'这是传统的外部扰动标签。可用来提醒核对资源边界和突发预案，不等于会失财或遇灾。');
  if(z===lost[k])add(i,'亡神',`${Z[ref]}（年支或日支）所属三合组查${Z[lost[k]]}`,'传统取象涉及内耗与心神分散。阅读时可关注任务过多、注意力分散等可调整因素，不作失去亲友等预测。');
 });});
 const moon=[8,6,2,0][groups.findIndex(a=>a.includes(mz))];
 ch.p.forEach(([g,z],i)=>{
  if(g===moon)add(i,'月德贵人',`${Z[mz]}月所属三合组取${G[moon]}，本柱天干相同`,'取象为协调与缓和。可理解为处理矛盾时多寻找可合作的条件，并不意味着所有问题自动化解。');
  if(z===mod(3-yz,12))add(i,'红鸾',`以年支${Z[yz]}顺序逆数，红鸾在${Z[mod(3-yz,12)]}`,'传统的人际、喜庆标签。只作关系主题的补充，不据此断结婚年龄或关系成败。');
  if(z===[6,8,2,7,4,4,10,9,0,8][dm])add(i,'红艳',`本页日干红艳表：${G[dm]}查${Z[z]}`,'传统取象为吸引与情感表达。不是品行评价，也不能据此推断出轨或桃色情节。');
  if(i===2&&['丙子','丁丑','戊寅','辛卯','壬辰','癸巳','丙午','丁未','戊申','辛酉','壬戌','癸亥'].includes(G[g]+Z[z]))add(i,'阴差阳错',`日柱${G[g]}${Z[z]}在本页十二日表内`,'传统关系标签，不能据此判定婚姻不好。更有用的提醒是明确表达期待、核实双方理解，而不是预设关系结局。');
 });
 const forward=(yg%2===0)===(d.gender==='1'),yuan=mod(yz+6+(forward?1:-1),12);
 ch.p.forEach(([,z],i)=>{if(z===yuan)add(i,'元辰',`按年干阴阳与排运性别，年支对冲位${forward?'后一':'前一'}位：${Z[yuan]}`,'取象为牵绊与反复。只用作检查沟通、计划是否反复的提示，不给人贴负面性格标签。')});
 const deXiu=[['壬癸戊己','丙辛甲己'],['丙丁','戊癸'],['庚辛','乙庚'],['甲乙','丁壬']][groups.findIndex(a=>a.includes(mz))];
 if(ch.p.some(([g])=>deXiu[0].includes(G[g]))&&ch.p.some(([g])=>deXiu[1].includes(G[g])))ch.p.forEach(([g],i)=>{if(deXiu.join('').includes(G[g]))add(i,'德秀贵人',`${Z[mz]}月德干${deXiu[0]}、秀干${deXiu[1]}均有透出；本柱见${G[g]}`,'本页只标记德、秀同时透出的线索，未据此证明无冲克。取象是把学习和修养转为清楚的表达与做事方式。')});
 return out;
}
function detailedLinks(ch){
 const stems=[],branches=[],pairs=[['六合',[[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]]],['相害',[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]]],['相破',[[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]]]];
 ch.p.forEach(([g,z],i)=>ch.p.slice(i+1).forEach(([h,b],j)=>{const label=`${pillarNames[i]}、${pillarNames[i+j+1]}：`;
  if(Math.abs(g-h)===5)stems.push(label+G[g]+G[h]+'相合（未判合化）');
  if([[0,6],[1,7],[2,8],[3,9]].some(a=>a.includes(g)&&a.includes(h)&&g!==h))stems.push(label+G[g]+G[h]+'相冲');
  if(E[(E.indexOf(GE[g])+2)%5]===GE[h])stems.push(label+G[g]+'克'+G[h]);else if(E[(E.indexOf(GE[h])+2)%5]===GE[g])stems.push(label+G[h]+'克'+G[g]);
  if(mod(z-b,12)===6)branches.push(label+Z[z]+Z[b]+'相冲');
  pairs.forEach(([name,list])=>{if(z!==b&&list.some(a=>a.includes(z)&&a.includes(b)))branches.push(label+Z[z]+Z[b]+name)});
  if(z===b&&[4,6,9,11].includes(z))branches.push(label+Z[z]+Z[b]+'自刑');
  if(z!==b&&([[0,3],[2,5],[5,8],[8,2],[1,10],[10,7],[7,1]].some(a=>a.includes(z)&&a.includes(b))))branches.push(label+Z[z]+Z[b]+'相刑（两支关系）');
 }));
 const zs=ch.p.map(p=>p[1]);
 [[8,0,4,'水'],[2,6,10,'火'],[5,9,1,'金'],[11,3,7,'木'],[2,3,4,'木'],[5,6,7,'火'],[8,9,10,'金'],[11,0,1,'水']].forEach((a,k)=>{const present=a.slice(0,3).filter(z=>zs.includes(z));if(present.length===3)branches.push(a.slice(0,3).map(z=>Z[z]).join('')+(k<4?'三合':'三会')+a[3]+'（齐支，未判化）');else if(present.length===2)branches.push(present.map(z=>Z[z]).join('')+(present.includes(a[1])?'半合／半会':'拱局')+a[3]+'（缺'+a.slice(0,3).filter(z=>!zs.includes(z)).map(z=>Z[z]).join('')+'，不作成局）')});
 return {stems,branches};
}
function completeCalendar(d,ch){
 const dm=ch.p[2][0],stars=chartStars(d,ch),links=detailedLinks(ch),attr=(i,suffix)=>(i<2?ch.ec:ch.localEc)['get'+['Year','Month','Day','Time'][i]+suffix]();
 const rows=[['干神',([g],i)=>i===2?'日主（自己）':colorElement(god(dm,g),GE[g])],['天干',([g])=>colorElement(G[g],GE[g],true)],['地支',([,z])=>colorElement(Z[z],ZE[z],true)],['藏干',([,z])=>H[z].map(h=>colorElement(h+' · '+GE[GI[h]],GE[GI[h]])).join('<br>')],['支神',([,z])=>H[z].map(h=>colorElement(god(dm,GI[h]),GE[GI[h]])).join('<br>')],['五行',([g,z])=>colorElement(GE[g],GE[g])+'／'+colorElement(ZE[z],ZE[z])],['阴阳',([g,z])=>(g%2?'阴':'阳')+'／'+(z%2?'阴':'阳')],['纳音',(_,i)=>colorElement(attr(i,'NaYin'),attr(i,'NaYin').slice(-1))],['空亡',(_,i)=>attr(i,'XunKong')],['地势',([,z])=>lifeStage(dm,z)],['自坐',([g,z])=>lifeStage(g,z)],['神煞',(_,i)=>stars[i].map(x=>`<a href="#star-${i}">${x.name}</a>`).join('<br>')||'无命中']];
 const table=$('#pillar-details .birth-table');table.classList.add('complete-table');table.querySelector('tbody').innerHTML=rows.map(([name,fn])=>`<tr><th scope="row">${name}</th>${ch.p.map((p,i)=>`<td>${fn(p,i)}</td>`).join('')}</tr>`).join('');
 const season=E.indexOf(ZE[ch.p[1][1]]),states=['旺','相','死','囚','休'];
 table.insertAdjacentHTML('afterend',`<div class="calendar-links"><p><b>天干关系</b> ${links.stems.join('；')||'未见本页所查合、冲、克'}</p><p><b>地支关系</b> ${links.branches.join('；')||'未见本页所查关系'}</p><div class="season-elements">${E.map((e,i)=>colorElement(e+states[mod(i-season,5)],e)).join('')}</div><small>旺相休囚死：按月支本气归季的简表；辰戌丑未按土月，不代替节内司令与全盘旺衰。</small></div>`);
 $('#pillar-details').insertAdjacentHTML('beforeend',`<section class="panel calendar-explain"><h3>新增栏目，落到你的四柱怎样读</h3><p>地势把同一个日干放到四个地支中比较；自坐则分别看每柱自己的天干与地支。参照不同，所以两行不同是正常的。采用阳干顺行、阴干逆行，土随火的十二长生表。</p>${ch.p.map(([g,z],i)=>`<article><h4>${pillarNames[i]} · ${G[g]}${Z[z]}</h4><p>以日主${G[dm]}看${Z[z]}，地势是<b>${lifeStage(dm,z)}</b>：${stageNotes[lifeStage(dm,z)]} 本柱${G[g]}坐${Z[z]}，自坐为<b>${lifeStage(g,z)}</b>：${stageNotes[lifeStage(g,z)]}</p><p>纳音为${attr(i,'NaYin')}，是这一组干支的传统音律归类；它不改变天干${GE[g]}、地支${ZE[z]}的本来属性。本柱所在旬的空亡是${attr(i,'XunKong')}，意思是十干配十二支时留下的两个支，不是本柱缺少这两种五行。</p><div id="star-${i}"><h4>本柱神煞 · 查法与白话解释</h4>${stars[i].map(x=>`<details><summary>${x.name}</summary><p>命中依据：${x.rule}。</p><p>${x.note}</p></details>`).join('')||'<p>本版已实现的神煞查表中，本柱没有命中；不表示这柱好或坏。</p>'}</div></article>`).join('')}<h4>合、冲、刑、害、破，不是事件通知</h4><p>本盘天干检出${links.stems.length}条、地支检出${links.branches.length}条关系（同一对干支可同时有不同关系）。相合可理解为关联，相冲是两股方向相对；刑、害、破是不同的牵制标签。比如同一对寅亥既列六合也列相破，是两张传统关系表同时命中，不是程序自相矛盾。三合三会还要看月令、透干和破坏条件，所以这里只写“齐支”，不直接写“合化成功”。缺一支的拱局只是待观察的关联，不计入新增五行。</p><h4>神煞口径</h4><p>已实现天乙、太极、文昌、国印、月德、德秀、驿马、劫煞、亡神、红鸾、红艳、元辰、阴差阳错。年／日干支查法会合并去重；德秀只标记同透线索。文昌与红艳采用本页列明的常用查表，不同流派可能不同。神煞不参与主格局优先级，不自动推断婚姻、疾病、灾祸。</p><a href="https://zh.wikisource.org/zh/三命通會/卷三" target="_blank" rel="noreferrer">参考《三命通会》卷三：神煞与空亡的多种口径</a></section>`);
}
const completeBeforeRender=render;
render=function(d,ch,w,temp){const result=completeBeforeRender(d,ch,w,temp);completeCalendar(d,ch);const a=analyze(ch,scores(ch,temp));$$('#patterns > .pattern').forEach(el=>el.remove());$('#patterns').insertAdjacentHTML('beforeend',`<article class="pattern active"><h3>日主承载 · ${a.strength}</h3><p>五行结构模型中，同类与印星生扶占五行总加权的${Math.round(a.ratio*100)}%。${a.strength==='偏弱'?'模型看到的支持少于消耗和约束；解读财官主题时，应先看根气、学习支持和制化是否足够，不能只说财官越多越好。':a.strength==='偏旺'?'同类与支持较集中；阅读重点是这些力量能否通过食伤表达、财星经营或官星约束得到合理发挥，而非继续一味增加支持。':'支持与消耗暂未显示明显悬殊；要进一步看力量出现的位置与季节，而不是仅凭比例选喜用。'}这是本页简化模型的提示，不是体力、能力或人生好坏分。下方十神线索模型只用于安排阅读，分母不同，不能拿它的阅读占比与此处直接比较。</p></article>`);return result;};
const miniSky=document.createElement('div');miniSky.className='mini-sky';miniSky.innerHTML=`<div class="season-preview"><small>四时节律 · 日期联动</small><div id="season-art" aria-hidden="true"></div><b id="season-preview-text"></b><div class="season-key"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V9M12 15C3 15 3 5 3 5c8 0 10 5 9 10Zm0-4c0-7 8-8 9-8 0 7-4 10-9 10"/></svg>春</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3M4 4l2 2M18 18l2 2M4 20l2-2M18 6l2-2"/></svg>夏</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 20 18 5M4 16C1 3 15 2 21 3c-1 11-4 19-17 13Z"/></svg>秋</span><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1v22M2 6l20 12M2 18 22 6M8 3l4 3 4-3M8 21l4-3 4 3"/></svg>冬</span></div><small>公历季节示意 · 非节气定月</small></div><div class="flow-preview"><small>五行流转 · 看箭头方向</small><div class="flow-switch" role="group" aria-label="五行关系"><button type="button" data-flow="生" aria-pressed="true">相生</button><button type="button" data-flow="克" aria-pressed="false">相克</button></div><svg id="flow-diagram" viewBox="0 0 300 280" role="img"></svg><p id="flow-description"></p></div>`;
document.querySelector('.workspace').appendChild(miniSky);
function updateSeasonPreview(){const month=+String(window.gxRenderedBirthDate||$('#date').value).slice(5,7),key=!month?null:month>=3&&month<=5?'spring':month>=6&&month<=8?'summer':month>=9&&month<=11?'autumn':'winter',season={spring:['春 · 生发','var(--gx-element-wood, #79d8ad)','<path d="M80 118V67M80 94C37 94 35 62 43 51C74 52 83 73 80 94M80 79C110 77 123 52 115 37C87 41 77 61 80 79"/><circle cx="45" cy="37" r="8"/>'],summer:['夏 · 生长','var(--gx-element-metal, #ffce72)','<circle cx="80" cy="78" r="28"/>'+Array.from({length:12},(_,i)=>`<path d="M80 24V36" transform="rotate(${i*30} 80 78)"/>`).join('')],autumn:['秋 · 收敛','var(--gx-element-earth, #eea376)','<path d="M81 126V51M80 103C24 91 37 37 117 29C120 86 106 103 80 103ZM80 103L107 58M80 103L56 69"/>'],winter:['冬 · 收藏','var(--gx-element-water, #95d6fc)',Array.from({length:6},(_,i)=>`<path d="M80 78V25M80 44L66 33M80 44L94 33" transform="rotate(${i*60} 80 78)"/>`).join('')]}[key];const host=miniSky.querySelector('.season-preview');host.dataset.season=key||'';host.style.setProperty('--season-color',season?.[1]||'var(--gx-graphic-muted, #bccddd)');$('#season-preview-text').textContent=season?.[0]||'选择出生日期';$('#season-art').innerHTML=season?`<svg viewBox="0 0 160 155">${season[2]}</svg>`:'';}
$('#date').addEventListener('input',updateSeasonPreview);updateSeasonPreview();
function drawElementFlow(mode){const step=mode==='生'?1:2,points=E.map((e,i)=>({e,x:150+104*Math.sin(i*2*Math.PI/5),y:140-104*Math.cos(i*2*Math.PI/5)})),paths=points.map((a,i)=>{const b=points[(i+step)%5],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),x=a.x+dx/len*27,y=a.y+dy/len*27,tx=b.x-dx/len*32,ty=b.y-dy/len*32;return `<path class="flow-arrow" d="M${x} ${y}L${tx} ${ty}" marker-end="url(#flow-head)"/><text class="flow-edge-label" x="${(x+tx)/2}" y="${(y+ty)/2-6}">${mode}</text>`}).join('');const svg=$('#flow-diagram');svg.dataset.mode=mode;svg.setAttribute('aria-label',points.map((a,i)=>a.e+mode+points[(i+step)%5].e).join('，'));svg.innerHTML=`<defs><marker id="flow-head" markerWidth="7" markerHeight="7" refX="6" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${mode==='生'?'var(--gx-element-wood, #79d8ad)':'var(--gx-element-fire, #f29f9e)'}"/></marker></defs>${paths}${points.map(a=>`<circle cx="${a.x}" cy="${a.y}" r="24" fill="var(--gx-graphic-surface, #142235)" stroke="${calendarColors[a.e]}"/><text class="flow-node" x="${a.x}" y="${a.y+7}" fill="${calendarColors[a.e]}">${a.e}</text>`).join('')}`;$('#flow-description').textContent=mode==='生'?'相生 · 滋养，沿实线箭头阅读':'相克 · 制约，沿虚线箭头阅读';miniSky.querySelectorAll('[data-flow]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.flow===mode)));}
miniSky.querySelectorAll('[data-flow]').forEach(b=>b.onclick=()=>drawElementFlow(b.dataset.flow));drawElementFlow('生');
window.addEventListener('gx-theme-change',()=>{updateSeasonPreview();drawElementFlow($('#flow-diagram').dataset.mode||'生');});
