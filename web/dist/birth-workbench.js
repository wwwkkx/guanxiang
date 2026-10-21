/* One current chart drives settings, periods, parameters and export. No AI required. */
const bwEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let bwCurrent=null,bwProfiles=[],bwProfileId='',bwSelected=null,bwProfileEpoch=0,bwLastPeriodKey='',bwLoggedIn=window.gxAccountState?.loggedIn===true;
const bwPanel=document.createElement('section');bwPanel.className='bw-tools panel';
bwPanel.innerHTML=`<h2>生辰工作台</h2><p>调整排盘口径与查询时段，无需登录；登录后可以私密保存和切换生辰档案。</p><div class="bw-toolbar"><button type="button" id="bw-settings-open">生辰设置</button><button type="button" id="bw-profiles-open">我的生辰档案</button><button type="button" id="bw-export" disabled>生成分享海报</button></div><p id="bw-notice" role="status"></p><details id="bw-settings"><summary>设置与神煞筛选</summary><div id="bw-switches"></div><details><summary>神煞设置 · <span id="bw-star-count"></span></summary><p>只列出已实现查法，不以其他软件的 56 项数量凑数。关闭只隐藏标签，不改变格局与五行权重。</p><div class="bw-star-options"></div></details><button type="button" id="bw-settings-save">保存设置并重算</button><button type="button" id="bw-settings-reset">恢复默认</button></details><details id="bw-profiles"><summary>多人档案 · 当前账号私密保存</summary><div id="bw-login-guide" class="account-gate"><p>登录后，才能将生辰档案私密保存到账号。普通排盘和生辰设置仍可直接使用。</p><a href="/account.html" class="account-entry">登录 / 注册，保存生辰档案</a></div><div id="bw-profile-controls" hidden><p>只有点击保存才写入数据库。请只保存你有权使用的出生信息。</p><label>档案名称<input id="bw-profile-name" maxlength="40" placeholder="例如：自己"></label><div class="bw-toolbar"><button type="button" id="bw-profile-save">保存当前命盘为新档案</button><button type="button" id="bw-profile-update" disabled>更新当前档案</button><button type="button" id="bw-profile-refresh">刷新档案列表</button></div><div id="bw-profile-list"></div></div></details>`;
document.querySelector('.workspace').after(bwPanel);
const bwNotice=t=>$('#bw-notice').textContent=t;
function bwClearPrivate(){bwProfileEpoch++;bwProfiles=[];bwProfileId='';$('#bw-profile-name').value='';$('#bw-profile-list').textContent='';$('#bw-profile-update').disabled=true;}
function bwAccountGate(){
 $('#bw-login-guide').hidden=bwLoggedIn;$('#bw-profile-controls').hidden=!bwLoggedIn;
 $('#bw-profiles-open').textContent=bwLoggedIn?'我的生辰档案':'登录保存生辰档案';
 $('#bw-profile-controls').querySelectorAll('input,button').forEach(control=>control.disabled=!bwLoggedIn);
 $('#bw-profile-update').disabled=!bwLoggedIn||!bwProfileId;
}
function bwRequireAccount(){if(bwLoggedIn)return true;$('#bw-profiles').open=true;bwAccountGate();bwNotice('生辰档案需要登录后私密保存，排盘与设置不受影响。');return false;}
window.addEventListener('gx-session-cleared',()=>{bwLoggedIn=false;bwClearPrivate();bwAccountGate();bwNotice('已退出账号，生辰档案已从本页清除。');});
window.addEventListener('gx-account-state',event=>{const loggedIn=event.detail?.loggedIn===true;if(loggedIn===bwLoggedIn)return;if(!loggedIn)bwClearPrivate();bwLoggedIn=loggedIn;bwAccountGate();});
bwAccountGate();
const bwSettingsLabels={
 solar:['使用真太阳时','关闭后，按出生地的钟表时间排盘。'],
 lateZi:['晚子时归属当日','23:00–00:00 仍算当天，日柱在零点换日。'],
 months:['显示流月',''],days:['显示流日',''],hours:['显示流时',''],
 translation:['术语白话解释','显示古籍术语的通俗说明。']
};
function bwFillSettings(){
 $('#bw-switches').innerHTML=[['排盘口径',['solar','lateZi']],['阅读显示',['months','days','hours','translation']]].map(([title,keys],i)=>`<section class="bw-settings-group" aria-labelledby="bw-settings-group-${i}"><h3 id="bw-settings-group-${i}">${title}</h3><div class="bw-settings-rows">${keys.map(k=>{const [label,help]=bwSettingsLabels[k];return `<label class="bw-switch"><span class="bw-switch-copy"><span class="bw-switch-title">${label}</span>${help?`<small id="bw-help-${k}">${help}</small>`:''}</span><input type="checkbox" role="switch" aria-label="${label}" ${help?`aria-describedby="bw-help-${k}"`:''} data-bw-setting="${k}" ${birthSettings[k]?'checked':''}></label>`;}).join('')}</div></section>`).join('');
 $('.bw-star-options').innerHTML=birthStarNames.map(n=>`<label><input type="checkbox" data-bw-star="${n}" ${birthSettings.disabledStars.includes(n)?'':'checked'}><span>${n}</span></label>`).join('');
 $('#bw-star-count').textContent=`已开启 ${birthStarNames.length-birthSettings.disabledStars.length}/${birthStarNames.length} 项`;
}
function bwSaveSettings(){try{localStorage.setItem('gx-birth-settings',JSON.stringify(birthSettings));return true;}catch{bwNotice('浏览器不允许保存设置，本次选择仍生效，刷新后可能恢复默认。');return false;}}
function bwRecompute(){if(!bwCurrent)return;const {d,w,temp}=bwCurrent;render(d,chart(d),w,temp);}
$('#bw-settings-open').onclick=()=>{$('#bw-settings').open=!$('#bw-settings').open;};
$('#bw-settings-save').onclick=()=>{birthSettings=cleanBirthSettings({...Object.fromEntries($$('[data-bw-setting]').map(x=>[x.dataset.bwSetting,x.checked])),disabledStars:$$('[data-bw-star]').filter(x=>!x.checked).map(x=>x.dataset.bwStar)});const saved=bwSaveSettings();bwFillSettings();bwRecompute();if(saved)bwNotice('设置已保存，当前命盘与解读已按新口径更新。');};
$('#bw-settings-reset').onclick=()=>{birthSettings=cleanBirthSettings();bwSaveSettings();bwFillSettings();bwRecompute();bwNotice('已恢复默认设置；没有删除档案。');};bwFillSettings();
async function bwApi(path='',method='GET',data){if(!bwRequireAccount())throw Error('请先登录，再使用私密生辰档案。');const r=await fetch('/api/birth-profiles'+path,{method,credentials:'same-origin',headers:{'Content-Type':'application/json'},...(data?{body:JSON.stringify(data)}:{})});const x=await r.json();if(!r.ok){if(r.status===401){if(typeof aiClearSession==='function')aiClearSession('登录已失效，请重新登录');else window.dispatchEvent(new Event('gx-session-cleared'));}throw Error(x.error||'档案操作失败');}return x;}
async function bwLoadProfiles(){
 if(!bwRequireAccount())return;
 const epoch=++bwProfileEpoch;
 try{
  const response=await bwApi();if(epoch!==bwProfileEpoch)return;bwProfiles=response.profiles;
  if(bwProfileId&&!bwProfiles.some(p=>p.id===bwProfileId)){bwProfileId='';$('#bw-profile-update').disabled=true;$('#bw-profile-name').value='';}
  $('#bw-profile-list').innerHTML=bwProfiles.map((p,i)=>`<article><b>${bwEsc(p.name)}</b><span>${bwEsc(p.birth.date)} · ${bwEsc(p.birth.time)}</span><button type="button" data-bw-load="${i}">切换并排盘</button><button type="button" data-bw-delete="${i}">删除</button></article>`).join('')||'<p>还没有保存档案。先排盘，再点击保存。</p>';
  $$('[data-bw-load]').forEach(b=>b.onclick=async()=>{
   const p=bwProfiles[+b.dataset.bwLoad],operation=bwProfileEpoch;if(!p)return;b.disabled=true;
   try{birthSettings=cleanBirthSettings(p.settings);bwSaveSettings();bwFillSettings();for(const [k,v]of Object.entries(p.birth)){const e=$('#birth-form').elements.namedItem(k);if(e)e.value=v;}$('#place').value=p.birth.place||'';$('#geo-chip').hidden=false;$('#geo-chip').textContent=`档案地点 ${p.birth.lat}°, ${p.birth.lon}° · ${p.birth.timezone}`;await calculate(p.birth,{savedProfile:true});if(operation!==bwProfileEpoch)return;bwProfileId=p.id;$('#bw-profile-name').value=p.name;$('#bw-profile-update').disabled=false;bwNotice('已切换至 '+p.name+'，排盘、设置与解读同步更新。');}catch(e){if(operation===bwProfileEpoch)bwNotice(e.message);}finally{b.disabled=false;}
  });
  $$('[data-bw-delete]').forEach(b=>b.onclick=async()=>{
   const p=bwProfiles[+b.dataset.bwDelete],operation=bwProfileEpoch;if(!p||!confirm('删除档案“'+p.name+'”？此操作不可撤销，会同时删除关联的生活观察记录；不删除已保存的 AI 分析。'))return;b.disabled=true;
   try{await bwApi('/'+p.id,'DELETE');if(operation!==bwProfileEpoch)return;if(bwProfileId===p.id){bwProfileId='';$('#bw-profile-name').value='';$('#bw-profile-update').disabled=true;}window.dispatchEvent(new Event('gx-profiles-changed'));await bwLoadProfiles();bwNotice('档案已删除。');}catch(e){if(operation===bwProfileEpoch)bwNotice(e.message);}finally{b.disabled=false;}
  });
 }catch(e){if(epoch!==bwProfileEpoch)return;bwClearPrivate();bwAccountGate();$('#bw-profile-list').innerHTML='<p>'+bwEsc(e.message)+' · <a href="/account.html">前往账号中心</a></p>';}
}
async function bwStoreProfile(update){
 if(!bwRequireAccount())return;
 if(!bwCurrent)return bwNotice('请先展开一张命盘。');const name=$('#bw-profile-name').value.trim();if(!name)return bwNotice('请填写档案名称。');if(update&&!bwProfileId)return bwNotice('请先选择要更新的档案。');
 const b=$(update?'#bw-profile-update':'#bw-profile-save'),epoch=bwProfileEpoch;if(b.disabled)return;b.disabled=true;
 try{const x=await bwApi(update?'/'+bwProfileId:'',update?'PUT':'POST',{name,birth:bwCurrent.d,settings:birthSettings});if(epoch!==bwProfileEpoch)return;bwProfileId=x.id;bwNotice('档案已保存到当前账号。');window.dispatchEvent(new Event('gx-profiles-changed'));await bwLoadProfiles();}catch(e){if(epoch===bwProfileEpoch)bwNotice(e.message);}finally{b.disabled=!bwLoggedIn;$('#bw-profile-update').disabled=!bwLoggedIn||!bwProfileId;}
}
$('#bw-profiles-open').onclick=()=>{$('#bw-profiles').open=true;bwLoadProfiles();};$('#bw-profile-refresh').onclick=bwLoadProfiles;$('#bw-profile-save').onclick=()=>bwStoreProfile(false);$('#bw-profile-update').onclick=()=>bwStoreProfile(true);
function bwGz(gz){return gz?colorElement(gz[0],GE[GI[gz[0]]],true)+' '+colorElement(gz[1],ZE[Z.indexOf(gz[1])],true):'童限';}
function bwParameterMarkup(d,ch){
 const a=classifyPattern(ch),p=birthParameters(ch),year=ch.beijing.getYear()-(ch.beijing.getYear()-4-ch.p[0][0])%10;
 const sum=String(year).split('').reduce((s,n)=>s+Number(n),0),n=mod((d.gender==='1'?11-sum:4+sum)-1,9)+1,gua=n===5?(d.gender==='1'?2:8):n,names={1:'坎',2:'坤',3:'震',4:'巽',6:'乾',7:'兑',8:'艮',9:'离'};
 const notes={胎元:'月干进一、月支进三所得的传统辅助符号，不是受孕日期，不能用来推断胎儿健康。',胎息:'日干取五合、日支取六合的辅助符号，不参与本页主格局排序。',命宫:'按月支与时支组合推算，采用历法库相同的月序算法；不是紫微斗数命宫。',身宫:'按月支与时支顺数推算，用作传统辅助观察，不据此断职业或身体状况。',阴阳:'统计八个干支的阴阳数量；数量相同不等于能量相等，也不是人格测评。'};
 const cold=[11,0,1].includes(ch.p[1][1]),hot=[5,6,7].includes(ch.p[1][1]),climate=cold?'冬令先观察温养与疏通条件':hot?'夏令先观察润燥与承接条件':'先观察月令、根气与全盘配合';
 return `<section class="panel bw-parameters"><h3>生辰参数 · 每一项都能读懂</h3><table class="birth-table"><thead><tr><th>参数</th><th>本盘结果</th><th>怎样理解</th></tr></thead><tbody><tr><th>最终主格</th><td>${bwEsc(a.primary)}</td><td>按月令透出与配合审查取格，不能当人生等级。</td></tr><tr><th>月令本气来源</th><td>${bwEsc(a.base)}</td><td>月支本气是取格来源之一；其他藏干透出时，最终主格可能与本气不同。</td></tr><tr><th>配合判定</th><td>${bwEsc(a.formation?.label||a.primary)}</td><td>${bwEsc(a.formation?.summary||"配合条件需结合根气、透干、位置与牵制审查。")}</td></tr><tr><th>外格</th><td>${a.special?a.primary:'本版特殊格检查无命中'}</td><td>只在全部检查条件通过时优先展示，不以罕见度猜格。</td></tr><tr><th>调候</th><td>${climate}</td><td>${theoryAssessment(d,ch,{},20).precise||'这里是节令观察方向，不是已确定的逐日干调候用神；参看下方根气、透干与调候详解。'}</td></tr>${Object.entries(p).map(([k,v])=>`<tr><th>${k}</th><td>${v}</td><td>${notes[k]}</td></tr>`).join('')}<tr><th>命卦</th><td>${names[gua]}卦 · ${[1,3,4,9].includes(gua)?'东四命':'西四命'}</td><td>采用立春年 ${year}、${d.gender==='1'?'男':'女'}命九宫数，五黄男寄坤、女寄艮。属于八宅传统分类，不据此推荐搬迁或决定伴侣。</td></tr></tbody></table><h4>四柱的传统观察范围</h4><table class="birth-table"><thead><tr><th></th>${pillarNames.map(n=>'<th>'+n+'</th>').join('')}</tr></thead><tbody><tr><th>干支</th>${ch.p.map(([g,z])=>'<td>'+bwGz(G[g]+Z[z])+'</td>').join('')}</tr><tr><th>六亲取象</th><td>祖辈、早期背景</td><td>父母、手足与日常环境</td><td>自己与亲近关系</td><td>晚辈、后续投入</td></tr><tr><th>阶段取象</th><td>0–15 岁</td><td>16–30 岁</td><td>31–45 岁</td><td>46 岁以后</td></tr></tbody></table><p>阶段是传统阅读分区，不是事件时间表；不能按这些年龄机械推断亲属、事业或关系结局。</p><p><a href="#gx-technical-notes">查看历法与宫位的技术说明</a></p></section>`;
}
function bwStarsMarkup(d,ch){
 const stars=chartStars(d,ch),all=stars.flatMap((ss,i)=>ss.map(s=>({...s,pillar:pillarNames[i]}))),groups={'支持与贵人':['天乙贵人','月德贵人','国印贵人','天喜'],'学习与才华':['文昌贵人','德秀贵人'],'情感与表达':['桃花','红鸾','红艳'],'思考与专注':['太极贵人','华盖'],'行动与承担':['禄神','将星','驿马'],'牵制与调整':['羊刃','劫煞','亡神','元辰','阴差阳错']};
 return `<section class="panel bw-star-map"><h3>神煞图谱 · 看主题，不打命运分</h3><p>本盘命中 ${new Set(all.map(x=>x.name)).size} 种已开启神煞。没有可靠人口样本，因此不展示虚构的稀有率；条形长度只表示该组命中标签数。</p>${Object.entries(groups).map(([name,ns])=>{const hits=all.filter(s=>ns.includes(s.name)),count=new Set(hits.map(x=>x.name)).size;return `<details><summary>${name} · ${count}/${ns.length} 种 <meter min="0" max="${ns.length}" value="${count}"></meter></summary>${hits.map(s=>`<article><h4>${s.name} · ${s.pillar}</h4><p>依据：${s.rule}。</p><p class="bw-translation">${s.note}</p></article>`).join('')||'<p>没有命中已开启的本组查法，不表示缺乏这种能力或机会。</p>'}</details>`;}).join('')}<p>本次补入禄神、五阳干羊刃、桃花、华盖、将星与天喜。神煞只作辅助，不改变主格局；阴干羊刃等分歧查法未强行合并。</p></section>`;
}
function bwPeriodTable(ch,d,flow,cycle){
 const extra=[['大运',cycle?.getGanZhi()],['流年',flow.ec.getYear()],...(birthSettings.months?[['流月',flow.ec.getMonth()]]:[]),...(birthSettings.days?[['流日',flow.localEc.getDay()]]:[]),...(birthSettings.hours?[['流时',flow.localEc.getTime()]]:[])].filter(x=>x[1]);
 const columns=[...ch.p.map((p,i)=>({name:pillarNames[i],p})),...extra.map(([name,gz])=>({name,p:[GI[gz[0]],Z.indexOf(gz[1])]}))],dm=ch.p[2][0],ss=chartStars(d,{...ch,p:columns.map(c=>c.p)});
 const rows=[['主星',([g],i)=>i===2?'日主':god(dm,g)],['天干',([g])=>colorElement(G[g],GE[g],true)],['地支',([,z])=>colorElement(Z[z],ZE[z],true)],['藏干',([,z])=>H[z].map(h=>colorElement(h+' · '+god(dm,GI[h]),GE[GI[h]])).join('<br>')],['纳音',([g,z])=>LunarUtil.NAYIN[G[g]+Z[z]]],['空亡',([g,z])=>LunarUtil.getXunKong(G[g]+Z[z])],['地势',([,z])=>lifeStage(dm,z)],['自坐',([g,z])=>lifeStage(g,z)],['神煞',(_,i)=>ss[i].map(s=>s.name).join('<br>')||'—']];
 return `<div class="bw-table-scroll"><table class="birth-table"><caption>本命与所选时段同屏对照</caption><thead><tr><th>项目</th>${columns.map(c=>`<th>${c.name}</th>`).join('')}</tr></thead><tbody>${rows.map(([name,fn])=>`<tr><th>${name}</th>${columns.map((c,i)=>`<td>${fn(c.p,i)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function bwFlowLinks(ch,flow,cycle){const native=detailedLinks(ch),targets=[...ch.p.map((p,i)=>({p,label:'本命'+pillarNames[i]})),...(cycle?.getGanZhi()?[{p:[GI[cycle.getGanZhi()[0]],Z.indexOf(cycle.getGanZhi()[1])],label:'大运'}]:[])],extra=[['流年',flow.p[0]],...(birthSettings.months?[['流月',flow.p[1]]]:[]),...(birthSettings.days?[['流日',flow.p[2]]]:[]),...(birthSettings.hours?[['流时',flow.p[3]]]:[])],lines=[];
 for(const [label,[g,z]]of extra){for(const {p:[h,b],label:l}of targets){const bits=bwExtraPair(z,b,g,h);if(Math.abs(g-h)===5)bits.push(G[g]+G[h]+'天干相合（未判化）');if(E[mod(E.indexOf(GE[g])+2,5)]===GE[h])bits.push(G[g]+'克'+G[h]);if(mod(z-b,12)===6)bits.push(Z[z]+Z[b]+'六冲');if([[0,1],[2,11],[3,10],[4,9],[5,8],[6,7]].some(a=>z!==b&&a.includes(z)&&a.includes(b)))bits.push(Z[z]+Z[b]+'六合（未判化）');if(z===b)bits.push('同支'+Z[z]);if(bits.length)lines.push(label+'与'+l+'：'+bits.join('、'));}targets.push({p:[g,z],label});}
 return `<details><summary>本命及运势关系 · 展开依据</summary><h4>本命</h4><p>${[...native.stems,...native.branches].join('；')||'未见本页所查关系'}</p><h4>当前运势加入后</h4><p>${lines.join('；')||'未见本页所查合、冲、克、同支关系'}</p><p>运势扫描目前显示合、冲、克、刑、害、破和同支，不把合直接当合化，也不等同吉凶。</p></details>`;
}
const bwPeriodDetailState=new Map();
function bwPeriodDetailKeys(host){
 const repeated=new Map();
 return [...(host?.querySelectorAll('details')||[])].map(detail=>{
  const period=detail.closest('.editorial-period'),scope=period?.className.match(/editorial-period-([^\s]+)/)?.[1]||(detail.closest('.bw-xiaoyun')?'小运':'关系'),summary=detail.classList.contains('bw-xiaoyun')?'辅助年度':detail.querySelector(':scope > summary')?.textContent.trim()||'',base=scope+'|'+summary,count=repeated.get(base)||0;
  repeated.set(base,count+1);return [detail,base+'|'+count];
 });
}
function bwRememberPeriodDetails(host){bwPeriodDetailKeys(host).forEach(([detail,key])=>bwPeriodDetailState.set(key,detail.open));}
function bwRestorePeriodDetails(host){bwPeriodDetailKeys(host).forEach(([detail,key])=>{if(bwPeriodDetailState.has(key))detail.open=bwPeriodDetailState.get(key);});}
function bwChoosePeriod(date,time){
 if(!bwCurrent)return false;
 const previous=bwSelected;
 try{
  date=normalizeBirthDate(date);time=normalizeBirthTime(time);
  if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1900-01-01'||date>'2100-12-31'||!/^\d{2}:\d{2}$/.test(time))throw Error('请输入 1900–2100 年内的完整日期和时间。');
  chart({...bwCurrent.d,date,time});bwSelected={date,time};bwRenderPeriods();return true;
 }catch(error){bwSelected=previous;bwNotice('查询未更新：'+error.message);return false;}
}
function bwValidateQueryField(field,showError=false,normalize=false){
 const isDate=field.id==='bw-flow-date',value=(isDate?normalizeBirthDate:normalizeBirthTime)(field.value),message=value?'':isDate?'请输入 1900–2100 年内的真实公历日期，例如 2026-10-08。':'请输入 24 小时制钟表时间，例如 16:45（00:00–23:59）。';
 field.setCustomValidity(message);
 if(showError&&message)field.setAttribute('aria-invalid','true');else field.removeAttribute('aria-invalid');
 if(value&&normalize)field.value=value;
 return value;
}
function bwShowQueryError(focus=false){
 const error=$('#bw-flow-error'),message=['#bw-flow-date','#bw-flow-time'].map(selector=>$(selector).validationMessage).filter(Boolean).join(' ');
 error.textContent=message;error.hidden=!message;if(message&&focus)error.focus();
}
window.addEventListener('gx-period-query',event=>{
 if(!bwCurrent||!Number.isInteger(event.detail?.year))return;
 const civil=birthCivilAt(birthTerms(event.detail.year)[0].instant+60000,bwCurrent.d.timezone);
 if(bwChoosePeriod(civil.date,civil.time))$('#bw-periods .bw-period-reading')?.scrollIntoView({block:'start',behavior:'smooth'});
});
function bwRenderPeriods(){
 const {d,ch}=bwCurrent,host=$('#bw-periods'),civil=bwSelected||birthCivilAt(Date.now(),d.timezone),flow=chart({...d,...civil}),cycle=birthCycleAt(ch,d.gender,flow.instant),year=flow.beijing.getYear()-(flow.beijing.getYear()-4-flow.p[0][0])%10,cycles=ch.ec.getYun(+d.gender,2).getDaYun(10),terms=birthTerms(year),activeMonth=mod(flow.p[1][1]-2,12);
 const renderKey=JSON.stringify([civil,d,ch.p,birthSettings]),yearStart=Math.min(year,Math.max(cycle?.getStartYear()||year-4,year-9));
 if(host.dataset.bwRenderKey===renderKey)return false;
 bwRememberPeriodDetails(host);
 bwSelected=civil;
 host.innerHTML=`<h3>大运 → 流年 → 流月 → 流日 → 流时</h3><p>当前选中：<b>${civil.date} ${civil.time}</b> · ${bwEsc(d.timezone)}。${birthTimeRule()}。流年、流月按交节瞬间切换，不按元旦或农历初一。</p><div class="bw-toolbar"><label>查询日期<input id="bw-flow-date" type="text" inputmode="numeric" required autocomplete="off" maxlength="20" placeholder="2026-10-08" aria-describedby="bw-flow-date-help bw-flow-error" value="${civil.date}"><small id="bw-flow-date-help">公历：年-月-日，支持直接粘贴</small></label><label>查询钟表时间<input id="bw-flow-time" type="text" inputmode="numeric" required autocomplete="off" maxlength="12" placeholder="16:45" aria-describedby="bw-flow-time-help bw-flow-error" value="${civil.time}"><small id="bw-flow-time-help">24 小时制：时:分</small></label><button type="button" id="bw-flow-go">查看该时刻</button><button type="button" id="bw-flow-now">回到现在</button></div><p id="bw-flow-error" class="form-error" role="alert" tabindex="-1" hidden></p>${bwPeriodTable(ch,d,flow,cycle)}<h4>大运 ${cycle?.getGanZhi()||'起运前／出生前'}</h4><div class="bw-strip">${cycles.map((c,i)=>`<button type="button" data-bw-cycle="${i}" aria-pressed="${cycle?.getIndex()===i}"><small>${c.getStartAge()}–${c.getEndAge()}虚岁</small>${bwGz(c.getGanZhi())}<small>${c.getStartYear()}–${c.getEndYear()}</small></button>`).join('')}</div><h4>流年</h4><div class="bw-strip">${Array.from({length:10},(_,i)=>yearStart+i).map(y=>`<button type="button" data-bw-year="${y}" aria-pressed="${year===y}"><small>${y}年</small>${bwGz(G[mod(y-4,10)]+Z[mod(y-4,12)])}</button>`).join('')}</div>${birthSettings.months?`<h4>流月 · 十二节</h4><div class="bw-strip">${terms.map((t,i)=>`<button type="button" data-bw-month="${i}" aria-pressed="${activeMonth===i}"><small>${t.name}</small>${bwGz(asSolar(new Date(t.instant+60000+8*36e5)).getLunar().getEightChar().getMonth())}<small>${birthCivilAt(t.instant,d.timezone).date}</small></button>`).join('')}</div>`:''}${birthSettings.days?'<h4>流日 · 所选公历月</h4><div class="bw-strip" id="bw-days"></div>':''}${birthSettings.hours?'<h4>流时 · 当天钟表时间取样</h4><p>每两小时取整点样本；真太阳时打开时，样本干支按经度校正，分界不保证落在钟表奇数整点。精确时刻可用上方输入查询。</p><div class="bw-strip" id="bw-hours"></div>':''}<section class="bw-period-reading"><h4>所选时段如何读</h4>${periodReading(cycle?.getGanZhi()||'',ch,'大运')}${periodReading(flow.ec.getYear(),ch,'流年',cycle?.getGanZhi())}${birthSettings.months?periodReading(flow.ec.getMonth(),ch,'流月',cycle?.getGanZhi()):''}${birthSettings.days?periodReading(flow.localEc.getDay(),ch,'流日',cycle?.getGanZhi()):''}${birthSettings.hours?periodReading(flow.localEc.getTime(),ch,'流时',cycle?.getGanZhi()):''}</section>${bwFlowLinks(ch,flow,cycle)}`;
 const timestamp=host.querySelector(':scope > p');timestamp.firstChild.textContent='查询时刻（固定）：';timestamp.append(' 本次查询保留所选时刻，点击“回到现在”更新。');
 const choose=(date,time=civil.time)=>bwChoosePeriod(date,time);
 $('#bw-flow-go').onclick=()=>{const date=bwValidateQueryField($('#bw-flow-date'),true,true),time=bwValidateQueryField($('#bw-flow-time'),true,true);if(!date||!time)return bwShowQueryError(true);bwShowQueryError();choose(date,time);};$('#bw-flow-now').onclick=()=>{const now=birthCivilAt(Date.now(),d.timezone);choose(now.date,now.time);};
 ['#bw-flow-date','#bw-flow-time'].forEach(selector=>{const field=$(selector);field.oninput=()=>{bwValidateQueryField(field);$('#bw-flow-error').hidden=true;};field.onblur=()=>{bwValidateQueryField(field,true,true);bwShowQueryError();};field.onkeydown=event=>{if(event.key==='Enter'){event.preventDefault();$('#bw-flow-go').click();}};});
 $$('[data-bw-cycle]').forEach(b=>b.onclick=()=>{const c=cycles[+b.dataset.bwCycle],start=ch.ec.getYun(+d.gender,2).getStartSolar();let s;if(c.getIndex()===0)s=birthCivilAt(ch.instant,d.timezone);else{s=birthCivilAt(Date.parse(Solar.fromYmdHms(start.getYear()+(c.getIndex()-1)*10,start.getMonth(),start.getDay(),start.getHour(),start.getMinute(),start.getSecond()).toYmdHms().replace(' ','T')+'+08:00')+60000,d.timezone);}choose(s.date,s.time);});
 $$('[data-bw-year]').forEach(b=>b.onclick=()=>{const t=birthTerms(+b.dataset.bwYear)[0],s=birthCivilAt(t.instant+60000,d.timezone);choose(s.date,s.time);});
 $$('[data-bw-month]').forEach(b=>b.onclick=()=>{const s=birthCivilAt(terms[+b.dataset.bwMonth].instant+60000,d.timezone);choose(s.date,s.time);});
 if(birthSettings.days){const [y,m]=civil.date.split('-').map(Number),count=new Date(Date.UTC(y,m,0)).getUTCDate();$('#bw-days').innerHTML=Array.from({length:count},(_,i)=>{const date=`${y}-${String(m).padStart(2,'0')}-${String(i+1).padStart(2,'0')}`,c=chart({...d,date,time:'12:00'}),gz=c.localEc.getDay();return `<button type="button" data-bw-day="${date}" aria-label="${y}年${m}月${i+1}日 · ${gz}流日" aria-pressed="${date===civil.date}"><small>${i+1}日</small>${bwGz(gz)}</button>`;}).join('');$$('[data-bw-day]').forEach(b=>b.onclick=()=>choose(b.dataset.bwDay,'12:00'));}
 if(birthSettings.hours){$('#bw-hours').innerHTML=Array.from({length:12},(_,i)=>{const time=String(i===0?23:i*2-1).padStart(2,'0')+':00',c=chart({...d,date:civil.date,time});return `<button type="button" data-bw-hour="${time}" aria-pressed="${flow.p[3][1]===c.p[3][1]}"><small>${time}</small>${bwGz(c.localEc.getTime())}</button>`;}).join('');$$('[data-bw-hour]').forEach(b=>b.onclick=()=>choose(civil.date,b.dataset.bwHour));}
 const selectedPeriods=Object.fromEntries([['大运',cycle?.getGanZhi()||''],['流年',flow.ec.getYear()],...(birthSettings.months?[['流月',flow.ec.getMonth()]]:[]),...(birthSettings.days?[['流日',flow.localEc.getDay()]]:[]),...(birthSettings.hours?[['流时',flow.localEc.getTime()]]:[])].map(([kind,gz])=>[kind,typeof window.editorialPeriodSignal==='function'?window.editorialPeriodSignal(ch,gz,kind,cycle?.getGanZhi()||''):null]).filter(([,signal])=>signal));
 window.gxSelectedPeriodSnapshot={...civil,timezone:d.timezone,decade:cycle?.getGanZhi()||'',year:flow.ec.getYear(),month:flow.ec.getMonth(),day:flow.localEc.getDay(),hour:flow.localEc.getTime(),settings:{...birthSettings},periods:selectedPeriods};
 if(typeof latestAiContext!=='undefined'&&latestAiContext){latestAiContext.chartSnapshot.selectedPeriod=window.gxSelectedPeriodSnapshot;if(latestAiContext.chartSnapshot.editorialSignals){latestAiContext.chartSnapshot.editorialSignals.selectedPeriods=selectedPeriods;if(typeof window.editorialElementSnapshot==='function')latestAiContext.chartSnapshot.editorialSignals.selectedElements=window.editorialElementSnapshot(ch,flow.p);}}
 if(typeof window.editorialEvidenceRefresh==='function')window.editorialEvidenceRefresh(ch);
 const periodKey=JSON.stringify([civil.date,civil.time,d.timezone,cycle?.getGanZhi()||'',flow.p,birthSettings]);if(periodKey!==bwLastPeriodKey){bwLastPeriodKey=periodKey;window.dispatchEvent(new Event('gx-period-changed'));}
 host.dataset.bwRenderKey=renderKey;bwRestorePeriodDetails(host);return true;
}
const bwBeforeRender=render;
render=function(d,ch,w,temp){const previous=bwCurrent;bwRememberPeriodDetails($('#bw-periods'));bwCurrent={d:{...d,place:d.place||$('#place').value},ch,w,temp};if(!previous||previous.d.date!==d.date||previous.d.time!==d.time||previous.d.timezone!==d.timezone||previous.d.lat!==d.lat||previous.d.lon!==d.lon||previous.d.gender!==d.gender){bwSelected=window.GuanxiangEditorial?.preparedPeriods?.civil||null;bwPeriodDetailState.clear();}const result=bwBeforeRender(d,ch,w,temp);$('#bw-export').disabled=false;$('#bw-extras')?.remove();$('#calendar').insertAdjacentHTML('beforeend',`<div id="bw-extras">${bwParameterMarkup(d,ch)}${bwStarsMarkup(d,ch)}</div>`);$('#bw-periods')?.remove();$('#fortune-content').insertAdjacentHTML('afterbegin','<section class="panel" id="bw-periods"></section>');bwRenderPeriods();document.body.classList.toggle('bw-no-translation',!birthSettings.translation);$('#birth-calendar dt')?.closest('dl')?.querySelectorAll('dt').forEach(dt=>{if(dt.textContent==='换日口径')dt.nextElementSibling.textContent=birthTimeRule();});$('.result-title .solar small').textContent=birthSettings.solar?'真太阳时':'当地钟表时间';$('#dial-mode').textContent=birthSettings.solar?'真太阳时定位':'钟表时辰定位';if(!birthSettings.solar)$('#time-correction').innerHTML='<p>真太阳时校正已关闭：本次以出生地当地钟表时间定日柱与时柱。时区仍自动识别；节气仍按物理瞬间判断。</p>';if(typeof latestAiContext!=='undefined'&&latestAiContext){latestAiContext.chartSnapshot.birthSettings={...birthSettings};latestAiContext.chartSnapshot.parameters=birthParameters(ch);}return result;};
