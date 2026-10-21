/* Original rule-based editorial readings. No AI or remote requests. */
const guideEscape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const readingTopics=[
 {id:'work',title:'事业与做事方式',intro:'面对要求时，你可以怎样组织行动？',gods:['正官','七杀','食神','伤官'],fallback:'duty'},
 {id:'relationship',title:'关系与相处边界',intro:'自主、表达与照顾，怎样放在同一段关系里？',gods:['比肩','劫财','正印','食神'],fallback:'peer'},
 {id:'resources',title:'投入与资源安排',intro:'当机会和责任同时出现，怎样把握投入的节奏？',gods:['正财','偏财','劫财','伤官'],fallback:'resource'},
 {id:'learning',title:'学习与个人成长',intro:'准备、探索和输出，哪一环值得先梳理？',gods:['正印','偏印','食神','伤官'],fallback:'learning'}
];
function guideSignals(ch){
 const signals={};
 ch.p.forEach(([g,z],i)=>{
   if(i!==2){const k=god(ch.p[2][0],g);(signals[k]??=[]).push({weight:i===1?3:2,label:pillarNames[i]+'天干'+G[g]+'（透出）'});}
   H[z].forEach((h,j)=>{const k=god(ch.p[2][0],GI[h]);(signals[k]??=[]).push({weight:(i===1?2:1)*(j?0.4:1),label:pillarNames[i]+Z[z]+'藏'+h+'（'+(j?'余气':'本气')+'）'});});
 });
 return signals;
}
function topicEvidence(ch,topic){const signals=guideSignals(ch);return topic.gods.filter(g=>signals[g]).map(g=>({god:g,signals:signals[g],weight:signals[g].reduce((sum,x)=>sum+x.weight,0)})).sort((a,b)=>b.weight-a.weight);}
function guideInteraction(ch,first,second){
 if(!second)return '这一主题只检出一组较直接的线索，因此下面围绕它展开。其他十神未进入本篇主线，不表示你没有相应能力或经历。';
 const f=themeFor(first),s=themeFor(second);
 if((f==='duty'&&s==='learning')||(s==='duty'&&f==='learning'))return '要求与支持同时进入视野：如果任务的难度上升，而训练、资料和指导也能跟上，压力便有机会转化为方法；如果只有责任增加，支持没有到位，则更需要先拆分任务。这里观察的是两种条件能否接上，而不是仅凭官杀与印星同见就宣布成格。';
 if((f==='output'&&s==='duty')||(s==='output'&&f==='duty'))return '表达与规范同时出现：你的方案即使有新意，也需要让负责验收的人看懂它怎样解决问题。支持条件较好时，可以用作品、演示和证据来回应要求；限制较多时，则宜先确认目标和评价标准，避免把讨论变成单纯的反对或服从。';
 if((f==='resource'&&s==='peer')||(s==='resource'&&f==='peer'))return '资源安排与共同参与交织：值得关注的不只是可用条件有多少，还包括这些条件由谁支配、投入由谁承担。合作稳定时，明确分工能让安排持续；边界不清时，即使大家原本愿意付出，也可能因为期待不同而反复协商。';
 if(f===s)return `本篇的${first}与${second}属于相近主题，但具体侧重不同：前者看“${topicText[first][0]}”，后者看“${topicText[second][0]}”。你可以把两者用于区分日常做法，例如什么时候需要坚持已有方法，什么时候需要根据反馈调整。相近线索集中并不等于每个场景都适合同一种处理方式。`;
 return `把${first}单独看，容易只注意“${topicText[first][0]}”；同时看到${second}，就还需要照顾“${topicText[second][0]}”。例如，推进一件事情时，可以分别检查你希望达到什么目标，以及配合这个目标的时间、分工和反馈是否齐备。两层能够衔接时，行动更容易持续；相互牵扯时，宜先解决最具体的冲突，而不是简单增加投入。`;
}
function guideArticle(d,ch,w,temp,topic){
 const evidence=topicEvidence(ch,topic),primary=evidence[0]?.god,secondary=evidence[1]?.god;
 if(!primary)return `<h3>${topic.title}</h3><p>本盘在本篇检查的${topic.gods.join('、')}中未检出直接线索。这里不为凑齐栏目生成个性结论。你可以先阅读命格与五行，再结合现实情况理解这一主题。</p>`;
 const theme=lifeThemes[themeFor(primary)],sc=scores(ch,temp),strength=analyze(ch,sc).strength;
 const paragraphs=[
 ['先说这篇与你的盘怎样相关',`本篇以${primary}为主要线索${secondary?'，再结合'+secondary+'作补充':''}。${primary}在本盘见于${evidence[0].signals.map(x=>x.label).join('、')}，因此先从“${topicText[primary][0]}”切入。这里按透干、月令与藏干位置安排阅读优先级，并不把出现次数当作命运评分。`],
 ['放进生活里，是什么样的情境',topic.id==='relationship'?theme.family:theme.work],
 ['为什么不能只拿一个十神下结论',guideInteraction(ch,primary,secondary)],
 ['结合这张盘，还要多看一层',`你的日主是${G[ch.p[2][0]]}${GE[ch.p[2][0]]}，月柱为${G[ch.p[1][0]]}${Z[ch.p[1][1]]}。简化旺衰模型给出${strength}，所以${strength==='偏弱'?'读到外部要求和投入时，更值得核对支持、时间与承受范围是否足够':strength==='偏旺'?'读到自主和支持时，还需要看这些条件是否转成具体成果，避免只停留在准备或坚持原有方式':'这篇不把生扶或约束中的某一方固定判好，重点看二者怎样配合'}。${relations(ch).length?'原局还检出'+relations(ch).join('、')+'，可继续到组合关系里看对应位置。':'本页未检出突出的合冲刑害组合，因此不添加由这些关系推出来的情节。'}`],
 ['如果现实支持比较充足',theme.support],['如果现实限制比较明显',theme.pressure],
 ['读完以后，可以核对什么',`${topicText[primary][1]}你可以回想最近一次相关经历：当时真正帮助你的是什么，阻碍你的又是什么？若不符合这些情境，就保留本盘的规则信息，略过生活类比。出生资料不能验证一个人实际的工作、关系或能力。`]
 ];
 return `<div class="guide-meta">本地规则解读 · 无需 AI · 约 ${Math.max(2,Math.ceil(paragraphs.reduce((n,p)=>n+p[1].length,0)/400))} 分钟</div><h3>${topic.title}</h3><p class="guide-deck">${topic.intro}</p><details class="guide-proof"><summary>本篇为什么出现在你的解读里</summary>${evidence.map(e=>`<p><b>${e.god}</b>：${e.signals.map(s=>s.label).join('、')}</p>`).join('')}<p>阅读优先级：月干透出 3、其他天干 2、月支本气 2、其他支本气 1，余气按对应本气权重的 0.4 计。仅用于组织文章，不代表旺衰或吉凶。</p></details>${paragraphs.map(([h,p])=>`<section class="guide-paragraph"><h4>${h}</h4><p>${p}</p></section>`).join('')}<details class="guide-proof"><summary>相关术语：${primary}${secondary?'、'+secondary:''}</summary><p>${godNotes[primary]}</p>${secondary?'<p>'+godNotes[secondary]+'</p>':''}<p>透干：藏干在其他天干出现；有根：地支含同类五行。命格候选是结构筛选，不能由单一十神直接定格。</p></details>`;
}
const originalGuidePeriod=concisePeriodReading;
periodReading=function(gz,ch,kind,cycleGz){
 const base=originalGuidePeriod(gz,ch,kind,cycleGz);if(!gz)return base;
 const periodGod=god(ch.p[2][0],GI[gz[0]]),origin=patternAssessment(ch).chosen.god,theme=lifeThemes[themeFor(periodGod)];
 return base+`<details class="guide-proof"><summary>继续读：${gz}${kind}，怎样与原局一起理解</summary><h4>这一阶段在原局之外增加了什么</h4><p>${kind==='流年'?'先看十年大运，再看这一年的变化。'+(cycleGz?'所在大运为'+cycleGz+'，流年为'+gz+'。':'当前属于起运前，尚无大运干支。'):'大运是十年的阶段背景，各流年的组合仍会不同。'}原局优先候选为${origin}，这一柱天干为${periodGod}；${guideInteraction(ch,periodGod,origin)}</p><h4>放到实际安排中</h4><p>${theme.work}</p><h4>支持与限制怎样改变读法</h4><p>${theme.support}</p><p>${theme.pressure}</p><p>阶段关系只提供传统解释角度。具体是否转换工作、建立关系或取得成果，仍需现实资料，不能由这个年度标签断定。</p></details>`;
};
const guidePreviousRender=render;
render=function(d,ch,w,temp){
 const result=guidePreviousRender(d,ch,w,temp);
 let guide=$('#reading-guide');if(!guide){guide=document.createElement('div');guide.id='reading-guide';guide.className='tab-panel';$('#result').appendChild(guide);const tab=document.createElement('button');tab.className='tab';tab.dataset.tab='reading-guide';tab.textContent='我的解读';document.querySelector('.tabs').prepend(tab);}
 const candidate=patternAssessment(ch).chosen,dm=ch.p[2][0];
 guide.innerHTML=`<section class="panel guide-start"><div class="guide-meta">已完成排盘 · 以下内容全部由本地规则生成</div><h3>先看主线，再读你关心的主题</h3><p>${G[dm]}${GE[dm]}日主，${Z[ch.p[1][1]]}月出生。本盘从${candidate.god}的“${topicText[candidate.god][0]}”切入，结合藏干、位置与其他十神展开。气候层${d.climate!=='auto'?'采用你选择的寒暖情境':Number.isFinite(w.temp)?'有历史再分析资料':'暂用月份与纬度估计'}，与节令分开解释。</p><div class="guide-shortcuts"><button type="button" data-jump="calendar">核对生辰与四柱</button><button type="button" data-jump="fortune">查看大运流年</button><button type="button" data-jump="structure">查看命格依据</button><button type="button" data-jump="spacetime">查看出生地与寒暖</button></div></section><div class="guide-layout"><nav class="guide-topics" aria-label="解读主题">${readingTopics.map((t,i)=>`<button type="button" data-topic="${t.id}" aria-pressed="${i===0}"><strong>${t.title}</strong><span>${t.intro}</span></button>`).join('')}</nav><article id="guide-article" class="panel guide-article" aria-live="polite"></article></div><p class="guide-meta">阅读方法：看依据 → 看解释 → 对照实际经历。命理属于传统文化解释体系，本文采用原创规则文案。</p>`;
 function selectTopic(id){const topic=readingTopics.find(t=>t.id===id);$('#guide-article').innerHTML=guideArticle(d,ch,w,temp,topic);guide.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===id)));}
 guide.querySelectorAll('[data-topic]').forEach(b=>b.onclick=()=>selectTopic(b.dataset.topic));selectTopic('work');
 function activate(id){$$('.tab,.tab-panel').forEach(x=>x.classList.remove('active'));$('[data-tab="'+id+'"]').classList.add('active');$('#'+id).classList.add('active');}
 guide.querySelectorAll('[data-jump]').forEach(b=>b.onclick=()=>activate(b.dataset.jump));
 $$('.tab').forEach(b=>b.onclick=()=>activate(b.dataset.tab));activate('reading-guide');
 return result;
};
