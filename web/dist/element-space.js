/* Five-element relative weights: illustrative model, not measured energy. */
const spacePanel=document.createElement('section');
spacePanel.className='element-space panel element-map';
spacePanel.innerHTML=`<div class="em-heading"><div><small>五行 · 随时而变</small><h3>看清这段时间的五行变化</h3><p>① 选时间　② 看占比　③ 点五行看流向</p></div><span class="em-tag">本命 + 所选时段</span></div>
<div class="em-controls"><div class="em-segment"><button type="button" data-em-level="0">流年</button><button type="button" data-em-level="1">流月</button><button type="button" data-em-level="2">流日</button></div><div class="em-date"><button type="button" id="em-prev" aria-label="上一个时段">‹</button><input id="em-date" type="date" min="1900-01-01" max="2100-12-31" aria-label="查询日期"><button type="button" id="em-next" aria-label="下一个时段">›</button></div></div>
<p id="space-state" aria-live="polite">先填写出生信息并展开命象，再来查看五行变化。</p>
<div class="em-layout"><div><div class="em-orbit"><svg id="em-lines" viewBox="0 0 560 520" aria-hidden="true"></svg><div class="em-center"><small>五行占比</small><strong id="em-center-title">相生流转</strong><span id="em-center-sub">箭头指向受生的一方</span></div><div id="em-nodes"></div></div><div class="em-direction"><button type="button" data-em-mode="生">相生 · 滋养</button><button type="button" data-em-mode="克">相克 · 制约</button><span>沿箭头方向阅读</span></div></div><aside class="em-aside"><small>当前观察</small><h4 id="em-focus">点选五行节点</h4><p id="em-explain">节点越大，占比越高。</p><div id="em-breakdown"></div><p class="em-note">占比变化是相对变化，不代表现实能量增加或吉凶好坏。</p></aside></div>
<details class="em-method"><summary>这些占比怎么算？</summary><p>以本命五行权重为底，流年模式加入年柱；流月加入年、月柱；流日加入年、月、日柱。每柱天干与地支本气各加 1 个示意单位，再折算为总计 100% 的相对占比。箭头展示传统相生、相克关系，不额外扣减权重；这是用于比较时段的可视化规则，不是物理能量或吉凶测量。</p></details>`;
document.querySelector('.bw-tools').after(spacePanel);
let emLevel=1,emMode='生',emFocus=0,emValues=null;
const emEsc=value=>String(value??'').replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const emColors=['var(--gx-element-wood, #72d9af)','var(--gx-element-fire, #ff9a91)','var(--gx-element-earth, #d6b48e)','var(--gx-element-metal, #f2d680)','var(--gx-element-water, #8ecbff)'];
const emNames=['生长 · 舒展','温暖 · 表达','承载 · 稳定','收敛 · 秩序','流动 · 润泽'];
const emIcons=[
'<path d="M24 38V19m0 11C8 29 7 16 8 10c11 0 18 6 16 20Zm0-5c0-10 7-16 17-16 0 10-5 17-17 19"/>',
'<path d="M26 5c4 13-8 13-4 23 3-2 5-5 5-8 12 8 14 20 1 23C8 45 4 30 14 18c-1 8 2 9 4 10-4-9 8-13 8-23Z"/>',
'<path d="m4 36 12-21 8 12 7-18 14 27H4Zm12-21 5 15m10-21 6 22M8 42h34"/>',
'<path d="m7 18 9-10h19l9 10-19 26L7 18Zm0 0h37M16 8l9 36L35 8"/>',
'<path d="M25 5C20 15 9 24 9 32a16 16 0 0 0 32 0c0-8-11-17-16-27ZM16 33c0 5 3 8 8 9"/>'];
const emPos=E.map((e,i)=>({x:280+190*Math.sin(i*2*Math.PI/5),y:260-187*Math.cos(i*2*Math.PI/5)}));
function emPercent(values){const sum=values.reduce((a,b)=>a+b,0),raw=values.map(v=>sum?v/sum*100:20),out=raw.map(Math.floor),rank=raw.map((v,i)=>({i,f:v-out[i]})).sort((a,b)=>b.f-a.f);const left=100-out.reduce((a,b)=>a+b,0);for(let i=0;i<left;i++)out[rank[i].i]++;return out;}
function emSize(p){return 62+Math.min(65,p)*2.9;}
let emDisplay=null,emAnimation=0;
function emAnimate(){cancelAnimationFrame(emAnimation);emDisplay=emValues.pct.slice();spacePanel.querySelectorAll('[data-em-node]').forEach((button,i)=>{const size=emSize(emDisplay[i]);button.style.width=size/560*100+'%';button.style.height=size/520*100+'%';button.querySelector('b').innerHTML=emDisplay[i]+'<small>%</small>';});}
function spaceUpdate(){
 if(!bwCurrent)return;
 const {d,ch}=bwCurrent,flow=chart({...d,...bwSelected}),sc=scores(ch,20),base=E.map(e=>sc[e]),added=[0,0,0,0,0];
 flow.p.slice(0,emLevel+1).forEach(([g,z])=>[GE[g],ZE[z]].forEach(e=>added[E.indexOf(e)]++));
 emValues={pct:emPercent(base.map((v,i)=>v+added[i])),basePct:emPercent(base),added};
 $('#em-date').value=bwSelected.date;
 $('#space-state').textContent=bwSelected.date+' · '+['流年 '+flow.ec.getYear(),'流年 '+flow.ec.getYear()+' / 流月 '+flow.ec.getMonth(),'流年 '+flow.ec.getYear()+' / 流月 '+flow.ec.getMonth()+' / 流日 '+flow.localEc.getDay()][emLevel]+' · '+d.timezone;
 spacePanel.querySelectorAll('[data-em-level]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.emLevel===emLevel)));
 if(!$('#em-nodes').children.length)$('#em-nodes').innerHTML=E.map((e,i)=>`<button type="button" class="em-node" data-em-node="${i}" aria-label="${e}，占比 ${emValues.pct[i]}%，查看流向" style="--tone:${emColors[i]};left:${emPos[i].x/560*100}%;top:${emPos[i].y/520*100}%;width:${emSize(emValues.pct[i])/560*100}%;height:${emSize(emValues.pct[i])/520*100}%"><svg viewBox="0 0 50 50" aria-hidden="true">${emIcons[i]}</svg><span>${e}</span><b>${emValues.pct[i]}<small>%</small></b></button>`).join('');
 spacePanel.querySelectorAll('[data-em-node]').forEach(b=>b.onclick=()=>{emFocus=+b.dataset.emNode;emDescribe();});
 spacePanel.querySelectorAll('[data-em-node]').forEach((b,i)=>b.setAttribute('aria-label',E[i]+'，占比 '+emValues.pct[i]+'%，查看流向'));emAnimate();emDescribe();
}
function emDescribe(){
 if(!emValues)return;
 const i=emFocus,step=emMode==='生'?1:2,prev=(i-step+5)%5,next=(i+step)%5,diff=emValues.pct[i]-emValues.basePct[i];
 spacePanel.querySelectorAll('[data-em-node]').forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.emNode===i)));
 spacePanel.querySelectorAll('[data-em-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.emMode===emMode)));
 $('#em-center-title').textContent=emMode==='生'?'相生流转':'相克制约';
 $('#em-center-sub').textContent=emMode==='生'?'箭头指向受生的一方':'箭头指向被克的一方';
 $('#em-focus').textContent=E[i]+' · '+emValues.pct[i]+'%';$('#em-focus').style.color=emColors[i];
 $('#em-explain').textContent=emNames[i]+'。相较本命 '+emValues.basePct[i]+'%，当前占比'+(diff>0?'上升 '+diff:diff<0?'下降 '+Math.abs(diff):'不变')+(diff?' 个百分点':'')+'。所选时段为'+E[i]+'直接加入 '+emValues.added[i]+' 个示意单位。';
 const relation=E[i]+emMode+E[next],flowCopy=typeof window.editorialElementFlow==='function'?window.editorialElementFlow(E[i],E[next]):null,stateInfo=typeof window.editorialElementState==='function'&&bwCurrent?window.editorialElementState(bwCurrent.ch,E[i]):null;
 const authored=`<section class="em-editorial">${stateInfo?.copy?`<h5>${emEsc(E[i]+stateInfo.state)} · 当前 ${stateInfo.percent}%</h5><p><b>${emEsc(stateInfo.copy.directConclusion)}</b></p><p>${emEsc(stateInfo.copy.behavior)}</p><details><summary>条件、风险与判断边界</summary><p><b>有利条件：</b>${emEsc(stateInfo.copy.favorableConditions)}</p><p><b>风险：</b>${emEsc(stateInfo.copy.risk)}</p><p><b>不能直接推出：</b>${emEsc(stateInfo.copy.boundary)}</p></details>`:`<h5>${emEsc(E[i])}当前处于中间观察区</h5><p>这项占比没有跨过本页偏强或偏弱阈值，因此不硬套强弱文案。</p>`}${flowCopy?`<h5>当前流向 · ${emEsc(relation)}</h5><p><b>输出：</b>${emEsc(flowCopy.sourceOutput)}</p><p><b>增加：</b>${emEsc(flowCopy.targetIncrease)}</p><div class="em-flow-cases"><p><b>顺畅时：</b>${emEsc(flowCopy.smooth)}</p><p><b>堵塞时：</b>${emEsc(flowCopy.blocked)}</p></div><details><summary>把这条能量带想成一个画面</summary><p>${emEsc(flowCopy.visualCopy)}</p></details>`:''}</section>`;
 $('#em-breakdown').innerHTML=`<div class="em-route">${E[prev]} <small>${emMode} →</small> ${E[i]} <small>${emMode} →</small> ${E[next]}</div><div class="em-bars">${E.map((e,j)=>`<div><span style="color:${emColors[j]}">${e}</span><i><b style="width:${emValues.pct[j]}%;background:${emColors[j]}"></b></i><strong>${emValues.pct[j]}%</strong></div>`).join('')}</div>${authored}`;
 const key=emMode;
 if($('#em-lines').dataset.mode!==key){
 $('#em-lines').dataset.mode=key;
 $('#em-lines').innerHTML=E.map((e,j)=>{
 const k=(j+step)%5,a=emPos[j],b=emPos[k],dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy),bend=emMode==='生'?-36:22,cx=(a.x+b.x)/2-dy/len*bend,cy=(a.y+b.y)/2+dx/len*bend,path='M'+a.x+' '+a.y+' Q'+cx+' '+cy+' '+b.x+' '+b.y,tx=.1225*a.x+.455*cx+.4225*b.x,ty=.1225*a.y+.455*cy+.4225*b.y,angle=Math.atan2(.35*(cy-a.y)+.65*(b.y-cy),.35*(cx-a.x)+.65*(b.x-cx))*180/Math.PI;
 return `<defs><linearGradient id="em-band-${j}" gradientUnits="userSpaceOnUse" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"><stop stop-color="${emColors[j]}"/><stop offset="1" stop-color="${emColors[k]}"/></linearGradient></defs><g class="em-energy" data-source="${j}" data-target="${k}" style="--band:url(#em-band-${j})"><path class="em-halo" d="${path}"/><path class="em-ribbon" d="${path}"/><path class="em-current" pathLength="100" d="${path}"/><text x="${(a.x+b.x)/2*.5+cx*.5}" y="${(a.y+b.y)/2*.5+cy*.5-10}">${emMode}</text><polygon points="-5,-4 5,0 -5,4" transform="translate(${tx} ${ty}) rotate(${angle})" fill="${emColors[k]}"/></g>`;
 }).join('');
 }
 spacePanel.querySelectorAll('.em-energy').forEach(g=>g.classList.toggle('is-active',+g.dataset.source===i||+g.dataset.target===i));
}
function emSetDate(value){const input=$('#em-date');input.value=value;if(!value||!input.reportValidity()||!bwCurrent)return;bwSelected={...bwSelected,date:value,time:bwSelected.time||'12:00'};bwRenderPeriods();}
function emStep(dir){if(!bwCurrent)return;const [y,m,d]=$('#em-date').value.split('-').map(Number),date=new Date(Date.UTC(y,m-1,d));if(emLevel===2)date.setUTCDate(d+dir);else{date.setUTCDate(1);if(emLevel===0)date.setUTCFullYear(y+dir);else date.setUTCMonth(m-1+dir);const end=new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth()+1,0)).getUTCDate();date.setUTCDate(Math.min(d,end));}if(date.getUTCFullYear()>=1900&&date.getUTCFullYear()<=2100)emSetDate(date.toISOString().slice(0,10));}
spacePanel.querySelectorAll('[data-em-level]').forEach(b=>b.onclick=()=>{emLevel=+b.dataset.emLevel;spaceUpdate();});
spacePanel.querySelectorAll('[data-em-mode]').forEach(b=>b.onclick=()=>{emMode=b.dataset.emMode;emDescribe();});
$('#em-date').onchange=e=>emSetDate(e.target.value);$('#em-prev').onclick=()=>emStep(-1);$('#em-next').onclick=()=>emStep(1);
spacePanel.querySelectorAll('button,input').forEach(b=>b.disabled=true);
window.addEventListener('gx-theme-change',()=>{if(emValues){$('#em-lines').dataset.mode='';emDescribe();}});
const spacePeriods=bwRenderPeriods;bwRenderPeriods=function(){spacePeriods();$('#bw-periods').before(spacePanel);spacePanel.querySelectorAll('button,input').forEach(b=>b.disabled=false);spaceUpdate();};
