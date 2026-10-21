const G=['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'],Z=['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'],E=['木','火','土','金','水'],GE=['木','木','火','火','土','土','金','金','水','水'],ZE=['水','土','木','木','土','火','火','土','金','金','土','水'],C={木:'#39714d',火:'#b64735',土:'#aa7939',金:'#737b80',水:'#35617d'},H=[['癸'],['己','癸','辛'],['甲','丙','戊'],['乙'],['戊','乙','癸'],['丙','庚','戊'],['丁','己'],['己','丁','乙'],['庚','壬','戊'],['辛'],['戊','辛','丁'],['壬','甲']],GI=Object.fromEntries(G.map((x,i)=>[x,i]));
Object.assign(C,{木:'var(--gx-element-wood, #39714d)',火:'var(--gx-element-fire, #b64735)',土:'var(--gx-element-earth, #aa7939)',金:'var(--gx-element-metal, #737b80)',水:'var(--gx-element-water, #35617d)'});
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],mod=(n,m)=>((n%m)+m)%m;let chosen;
function jdn(y,m,d){let a=Math.floor((14-m)/12),Y=y+4800-a,M=m+12*a-3;return d+Math.floor((153*M+2)/5)+365*Y+Math.floor(Y/4)-Math.floor(Y/100)+Math.floor(Y/400)-32045}
function eot(y,m,d){let n=Math.floor((Date.UTC(y,m-1,d)-Date.UTC(y,0,0))/864e5),g=2*Math.PI/365*(n-1);return 229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g))}
function offset(zone,date,time){if(typeof civilInstant==='function'){const instant=civilInstant({timezone:zone,date,time});return (Date.parse(date+'T'+time+':00Z')-instant)/60000;}try{let [y,m,d]=date.split('-').map(Number),[h,mi]=time.split(':').map(Number),x=new Date(Date.UTC(y,m-1,d,h,mi)),p=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(x).filter(x=>x.type!='literal').map(x=>[x.type,x.value]));return(Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute)-x)/6e4}catch{return Math.round((chosen?.longitude||120)/15)*60}}
function solar(d){let[y,m,day]=d.date.split('-').map(Number),[h,mi]=d.time.split(':').map(Number),o=offset(d.timezone,d.date,d.time),eq=eot(y,m,day),corr=4*(d.lon-o/4)+eq,total=h*60+mi+corr,rounded=Math.round(total),n=mod(rounded,1440);return{h:Math.floor(n/60),m:n%60,corr,eq,central:o/4,shift:Math.floor(rounded/1440)}}
function monthOrd(m,d){let starts={1:6,2:4,3:6,4:5,5:6,6:6,7:7,8:8,9:8,10:8,11:7,12:7},x=m==1?11:m-2;if(d<starts[m])x--;return mod(x,12)}
function chart(d){let[y,m,day]=d.date.split('-').map(Number),s=solar(d),dt=new Date(Date.UTC(y,m-1,day+s.shift));y=dt.getUTCFullYear();m=dt.getUTCMonth()+1;day=dt.getUTCDate();let py=(m<2||m==2&&day<4)?y-1:y,yi=mod(py-1984,60),ys=yi%10,yb=yi%12,mo=monthOrd(m,day),mb=mod(mo+2,12),ms=mod([2,4,6,8,0][ys%5]+mo,10),di=mod(jdn(y,m,day)+49,60),ds=di%10,db=di%12,hb=mod(Math.floor((s.h+1)/2),12),hs=mod((ds%5)*2+hb,10);return{p:[[ys,yb],[ms,mb],[ds,db],[hs,hb]],s}}
function god(dm,o){let de=E.indexOf(GE[dm]),oe=E.indexOf(GE[o]),same=dm%2==o%2;if(oe==de)return same?'比肩':'劫财';if(oe==mod(de-1,5))return same?'偏印':'正印';if(oe==mod(de+1,5))return same?'食神':'伤官';if(oe==mod(de+2,5))return same?'偏财':'正财';return same?'七杀':'正官'}
function scores(ch,temp){let x=Object.fromEntries(E.map(e=>[e,0]));ch.p.forEach(([g,z],i)=>{x[GE[g]]++;x[ZE[z]]+=i==1?1.9:1.15;H[z].forEach((h,j)=>x[GE[GI[h]]]+=j?0.22:0.5)});let se=ZE[ch.p[1][1]],si=E.indexOf(se);x[se]+=1.25;x[E[mod(si-1,5)]]+=.35;E.forEach(e=>x[e]=Math.max(0,+x[e].toFixed(2)));return x}
function relations(ch){let b=ch.p.map(x=>Z[x[1]]),sets={六合:[['子','丑'],['寅','亥'],['卯','戌'],['辰','酉'],['巳','申'],['午','未']],六冲:[['子','午'],['丑','未'],['寅','申'],['卯','酉'],['辰','戌'],['巳','亥']],六害:[['子','未'],['丑','午'],['寅','巳'],['卯','辰'],['申','亥'],['酉','戌']]},out=[];Object.entries(sets).forEach(([n,ps])=>ps.forEach(p=>p.every(v=>b.includes(v))&&out.push(p.join('·')+' '+n)));[['寅','巳','申'],['丑','未','戌']].forEach(p=>p.every(v=>b.includes(v))&&out.push(p.join('·')+' 三刑'));return out}
let placeSearch=0,placeAbort,placeActive=-1,placeCandidates=[],placeMode='search',placeReplacement=null;
const appEscape=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function normalizeBirthDate(value){
 const text=String(value??'').normalize('NFKC').trim();
 const match=text.match(/^(\d{4})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{1,2})$/)||text.match(/^(\d{4})\s*年\s*(\d{1,2})\s*月\s*(\d{1,2})\s*(?:日|号)?$/)||text.match(/^(\d{4})(\d{2})(\d{2})$/);
 if(!match)return null;
 const [year,month,day]=match.slice(1).map(Number),actual=new Date(Date.UTC(year,month-1,day));
 if(year<1900||year>2100||actual.getUTCFullYear()!==year||actual.getUTCMonth()!==month-1||actual.getUTCDate()!==day)return null;
 return `${year}-${String(month).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
}
function normalizeBirthTime(value){
 const text=String(value??'').normalize('NFKC').trim();
 const match=text.match(/^(\d{1,2})\s*(?::|时|点)\s*(\d{1,2})\s*(?:分)?$/)||text.match(/^(\d{1,2})(\d{2})$/);
 if(!match)return null;
 const [hour,minute]=match.slice(1).map(Number);
 if(hour>23||minute>59)return null;
 return `${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')}`;
}
function validateBirthField(field,showError=false,normalize=false){
 const value=(field.id==='date'?normalizeBirthDate:normalizeBirthTime)(field.value),error=$('#'+field.id+'-error');
 const message=value?'':field.id==='date'?(field.value.trim()?'请输入 1900–2100 年内的真实公历日期，例如 1993-04-25。':'请填写公历日期，例如 1993-04-25。'):'请输入 24 小时制钟表时间，例如 16:45（00:00–23:59）。';
 field.setCustomValidity(message);error.textContent=showError?message:'';error.hidden=!showError||!message;
 if(showError&&message)field.setAttribute('aria-invalid','true');else field.removeAttribute('aria-invalid');
 if(value&&normalize&&field.value!==value){field.value=value;field.dispatchEvent(new Event('input',{bubbles:true}));}
 return Boolean(value);
}
function syncBirthGender(){
 const value=$('#gender').value;
 $$('input[name="gender-choice"]').forEach(input=>{input.checked=input.value===value;});
}
function validateBirthGender(showError=false){
 const valid=['0','1'].includes($('#gender').value),error=$('#gender-error');
 error.textContent=showError&&!valid?'请选择性别，用于传统大运顺逆计算。':'';error.hidden=!showError||valid;
 $$('input[name="gender-choice"]').forEach(input=>{if(showError&&!valid)input.setAttribute('aria-invalid','true');else input.removeAttribute('aria-invalid');});
 return valid;
}
function placeBusy(busy){
 const button=$('#place-btn');button.disabled=busy;button.classList.toggle('is-loading',busy);button.setAttribute('aria-busy',String(busy));
 $('#place-results').setAttribute('aria-busy',String(busy));
}
function closePlaceResults(cancel=false){
 if(cancel&&placeAbort){placeSearch++;placeAbort.abort();placeAbort=null;placeBusy(false);}
 $('#place-results').hidden=true;$('#place').setAttribute('aria-expanded','false');$('#place').removeAttribute('aria-activedescendant');placeActive=-1;
}
function openPlaceResults(){
 $('#place-results').hidden=false;$('#place-results').scrollTop=0;$('#place').setAttribute('aria-expanded','true');$('#place').removeAttribute('aria-activedescendant');placeActive=-1;
}
function placeState(kind,title,detail){
 placeCandidates=[];
 $('#place-results').innerHTML=`<div class="place-state is-${kind}" role="status"><span class="place-state-icon" aria-hidden="true">${kind==='loading'?'':kind==='error'?'!':'⌕'}</span><span class="place-state-copy"><strong>${appEscape(title)}</strong><small>${appEscape(detail)}</small></span></div>`;
 openPlaceResults();
}
function renderPlaceChoices(result,expanded=false){
 if(!result.all.length){placeState('empty','请选择具体城市或地区',result.hint||'区域中心不是具体出生地，请输入该区域内的城市或地区。');return;}
 placeCandidates=expanded?result.all:result.primary;
 const options=placeCandidates.map((p,i)=>`<button type="button" class="place-option" id="place-option-${placeSearch}-${i}" role="option" aria-selected="false" tabindex="-1" data-i="${i}"><span class="place-title"><b class="place-name">${appEscape(p.displayName||p.name)}</b><span class="place-kind">${appEscape(GuanxiangPlaces.coordinateKind(p))}</span></span><small class="place-admin">${appEscape(GuanxiangPlaces.adminLabel(p))}</small><span class="place-meta">${p.latitude.toFixed(3)}°, ${p.longitude.toFixed(3)}° · ${appEscape(p.timezone)}</span></button>`).join('');
 $('#place-results').innerHTML=`<div class="place-results-heading">请选择出生地${result.hint?`<span class="place-region-hint">${appEscape(result.hint)}</span>`:''}</div><div id="place-options" role="listbox" aria-label="出生地搜索结果">${options}</div>${result.secondary.length?`<button type="button" id="place-more" class="place-more" aria-expanded="${expanded}">${expanded?'收起其他地点':'其他同名或相关地点（'+result.secondary.length+'）'}</button>`:''}`;
 openPlaceResults();
 $('#place-results').querySelectorAll('[data-i]').forEach(button=>button.onclick=()=>{pick(placeCandidates[+button.dataset.i]);if(!placeReplacement)$('#place').focus();});
 const more=$('#place-more');if(more)more.onclick=()=>{renderPlaceChoices(result,!expanded);$('#place-more').focus();};
}
function activatePlace(index){
 if(!placeCandidates.length)return;
 placeActive=mod(index,placeCandidates.length);
 $('#place-results').querySelectorAll('[data-i]').forEach((button,i)=>{button.classList.toggle('is-active',i===placeActive);button.setAttribute('aria-selected',String(i===placeActive));if(i===placeActive){$('#place').setAttribute('aria-activedescendant',button.id);button.scrollIntoView({block:'nearest'});}});
}
async function lookupPlace(query){
 const ticket=++placeSearch;placeAbort?.abort();
 const controller=new AbortController();placeAbort=controller;
 placeBusy(true);placeState('loading','正在查找地点','正在确认地点、经纬度与时区…');
 const timer=setTimeout(()=>controller.abort(),8000);
 try{
  const request=async spec=>{
   const params=new URLSearchParams(spec.type==='get'?{id:String(spec.id),language:spec.language||'zh'}:{name:spec.name,count:'20',language:spec.language||'zh',format:'json'});
   if(spec.countryCode&&spec.type!=='get')params.set('countryCode',spec.countryCode);
   const response=await fetch('https://geocoding-api.open-meteo.com/v1/'+(spec.type==='get'?'get':'search')+'?'+params,{signal:controller.signal});
   if(!response.ok)throw Error('place-service');
   const data=await response.json();
   if(spec.type==='get'){
    if(!data||Number(data.id)!==spec.id)throw Error('place-identity');
    return [data];
   }
   return Array.isArray(data.results)?data.results:[];
  };
  const plan=GuanxiangPlaces.requestPlan(query);
  const replies=await Promise.allSettled(plan.requests.map(request));
  const successful=replies.filter(reply=>reply.status==='fulfilled');
  if(!successful.length)throw Error('place-service');
  let raw=successful.flatMap(reply=>reply.value);
  // Some city names are indexed without the Chinese administrative suffix.
  const name=query.normalize('NFKC').replace(/，/g,',');
  if(plan.mode==='search'&&!raw.length&&/^[\u3400-\u9fff]{2,}市$/.test(name))raw=await request({type:'search',name:name.slice(0,-1),language:'zh'});
  if(ticket!==placeSearch||$('#place').value.trim()!==query)return null;
  return GuanxiangPlaces.prepare(query,raw);
 }catch(error){
  if(ticket!==placeSearch||$('#place').value.trim()!==query)return null;
  console.warn('Location lookup failed:',error.name,error.message);
  placeState('error','暂时无法查询地点','可以稍后重试，或在下方手动填写经纬度与时区。');
  throw error;
 }finally{clearTimeout(timer);if(ticket===placeSearch){placeAbort=null;placeBusy(false);}}
}
async function findPlace(){
 const query=$('#place').value.trim();$('#form-error').hidden=true;
 if(query.length<2){placeState('empty','请输入城市或地区名称','至少输入两个字，例如“北京”；同名地点可加上省份或国家。');return;}
 try{const result=await lookupPlace(query);if(!result)return;if(result.all.length||result.regions.length)renderPlaceChoices(result);else placeState('empty','没有找到这个地点','试试城市名称，或用“城市, 省份/国家”缩小范围；也可手动填写。');}catch{/* The inline state already explains how to continue. */}
}
function pick(p,replaceManual=false){
 const prior=placeMode==='manual'?{lat:$('#lat').value,lon:$('#lon').value,tz:$('#tz').value,place:$('#place').value,chosen}:null;
 window.GuanxiangPlainReading?.cancelPreview(calculationTicket);calculationTicket++;placeSearch++;placeAbort?.abort();placeAbort=null;placeBusy(false);chosen=p;
 placeMode='search';placeReplacement=null;$('#place-replacement').hidden=true;
 $('#place').value=GuanxiangPlaces.label(p);$('#lat').value=p.latitude;$('#lon').value=p.longitude;$('#tz').value=p.timezone;
 closePlaceResults();$('#geo-chip').hidden=false;
 const elevation=Number.isFinite(p.elevation)?` · 海拔约 ${Math.round(p.elevation)}m`:'';
 $('#geo-chip').textContent=`${GuanxiangPlaces.coordinateKind(p)} · ${locationCoordinateLabel(p.latitude,p.longitude)}${elevation} · ${p.timezone}`;
 appendLocationAdjust();$('#manual-location').open=false;
 if(prior){
  const undo=document.createElement('button');undo.type='button';undo.textContent='撤销';undo.className='gx-location-undo';
  undo.onclick=()=>{
   if(chosen!==p||placeMode!=='search')return;
   window.GuanxiangPlainReading?.cancelPreview(calculationTicket);calculationTicket++;placeSearch++;placeAbort?.abort();chosen=prior.chosen;placeMode='manual';
   $('#lat').value=prior.lat;$('#lon').value=prior.lon;$('#tz').value=prior.tz;$('#place').value=prior.place;
   $('#geo-chip').textContent='已恢复手动位置 · '+locationCoordinateLabel(+prior.lat,+prior.lon)+' · '+prior.tz;appendLocationAdjust();window.dispatchEvent(new Event('gx-location-changed'));
  };$('#geo-chip').append(' · 已更新城市坐标 ',undo);
 }
 window.dispatchEvent(new Event('gx-location-changed'));
}
function locationCoordinateLabel(lat,lon){return (lat<0?'南纬 ':'北纬 ')+Math.abs(lat).toFixed(3)+'° · '+(lon<0?'西经 ':'东经 ')+Math.abs(lon).toFixed(3)+'°';}
function appendLocationAdjust(){const button=document.createElement('button');button.type='button';button.className='gx-location-undo';button.textContent='微调坐标';button.setAttribute('aria-controls','manual-location');button.onclick=()=>{$('#manual-location').open=true;$('#lat').focus();};$('#geo-chip').append(' ',button);}
async function weather(d){
 if(+d.date.slice(0,4)<1940)return{source:'早于历史气象资料范围'};
 try{
  const plan=window.GuanxiangWeatherSampling.plan(d),u=`https://archive-api.open-meteo.com/v1/archive?latitude=${d.lat}&longitude=${d.lon}&start_date=${plan.date}&end_date=${plan.date}&hourly=temperature_2m,apparent_temperature,relative_humidity_2m&temperature_unit=celsius&timezone=GMT&timeformat=unixtime`,r=await fetch(u,{signal:AbortSignal.timeout(8000)});if(!r.ok)throw Error();
  const x=await r.json(),i=x.hourly?.time?.indexOf(plan.utcSeconds),units=x.hourly_units||{},humidity=x.hourly?.relative_humidity_2m?.[i];
  if(i<0||!Number.isFinite(x.hourly?.temperature_2m?.[i])||units.temperature_2m&&units.temperature_2m!=='°C')throw Error();
  const validHumidity=Number.isFinite(humidity)&&humidity>=0&&humidity<=100&&(!units.relative_humidity_2m||units.relative_humidity_2m==='%');
  return{temp:x.hourly.temperature_2m[i],feel:!units.apparent_temperature||units.apparent_temperature==='°C'?x.hourly.apparent_temperature?.[i]:null,hum:validHumidity?humidity:null,sampleAt:window.GuanxiangWeatherSampling.formatSample(plan.utcSeconds,d.timezone),sampleUtcSeconds:plan.utcSeconds,humidityUnavailable:!validHumidity,elevation:Number.isFinite(x.elevation)?x.elevation:null,source:'ERA5 / ERA5-Land 再分析'};
 }catch{return{source:'气象服务暂不可用，采用纬度节令代理'}}
}
function tempOf(d,w){let map={cold:3,cool:10,mild:19,hot:30};if(map[d.climate]!=null)return map[d.climate];if(Number.isFinite(w.temp))return w.temp;let m=+d.date.slice(5,7);return 17+13*Math.cos((m-(d.lat<0?1:7))/6*Math.PI)-Math.abs(d.lat)*.15}
function analyze(ch,sc){let dm=ch.p[2][0],all=[];ch.p.forEach(([g,z],i)=>{if(i!=2)all.push(god(dm,g));H[z].forEach(h=>all.push(god(dm,GI[h])))});let total=Object.values(sc).reduce((a,b)=>a+b),de=E.indexOf(GE[dm]),ratio=(sc[E[de]]+sc[E[mod(de-1,5)]])/total,strength=ratio>.58?'偏旺':ratio<.38?'偏弱':'较均衡',kill=all.includes('七杀'),seal=all.includes('正印')||all.includes('偏印'),food=all.includes('食神'),officer=all.includes('正官');return{dm,ratio,strength,rels:relations(ch),patterns:[['杀印相生',kill&&seal,'七杀与印星同时出现，具备结构条件；仍须服从月令、强弱与通关。'],['食神制杀',kill&&food,'七杀与食神同见，可观察以输出、才智制约压力的链条。'],['官印相生',officer&&seal,'官星与印星同现，可观察责任、规则与学习承接的连续性。'],['日主承载',strength!='偏弱',`同类与生扶约占 ${Math.round(ratio*100)}%，日主评为${strength}。`]]}}
function render(d,ch,w,temp){let sc=scores(ch,temp),a=analyze(ch,sc),max=Math.max(...Object.values(sc)),month=Z[ch.p[1][1]],season=ZE[ch.p[1][1]],tw=temp<5?'寒':temp<13?'凉':temp<24?'和':'热',sign=ch.s.corr>=0?'+':'';$('#result-name').textContent=(d.name?d.name+'的':'你的')+'时空命象';$('#confidence').textContent=Number.isFinite(w.temp)?'资料完整':'气候为代理判断';$('#solar-time').textContent=String(ch.s.h).padStart(2,'0')+':'+String(ch.s.m).padStart(2,'0');$('#context').innerHTML=`出生地 <b>${(+d.lat).toFixed(2)}° / ${(+d.lon).toFixed(2)}°</b>，${month}月令，环境判为<b>「${tw}」</b>。以下把数量、旺衰、调候与格局分开研判。`;
$('#pillars').innerHTML=ch.p.map((p,i)=>`<article class="pillar"><span class="role">${['年柱','月柱','日柱','时柱'][i]}</span><strong>${G[p[0]]}${Z[p[1]]}</strong><div class="gods">${i==2?'日主':god(a.dm,p[0])}</div><div class="hidden">藏干 ${H[p[1]].join(' · ')}</div></article>`).join('');$('#day-master').textContent=G[a.dm]+GE[a.dm];$('#strength').textContent='日主 '+a.strength;$('#element-dots').innerHTML=E.map((e,i)=>`<span class="el-dot" style="background:${C[e]};left:${77+70*Math.sin(i*1.256)}px;top:${77-70*Math.cos(i*1.256)}px">${e}</span>`).join('');$('#bars').innerHTML=E.map(e=>`<div class="bar-row"><b style="color:${C[e]}">${e}</b><div class="track"><div class="fill" style="background:${C[e]};width:${sc[e]/max*100}%"></div></div><span>${sc[e]}</span></div>`).join('');let rank=[...E].sort((x,y)=>sc[y]-sc[x]),active=a.patterns.filter(x=>x[1]).map(x=>x[0]);$('#reading').innerHTML=`<h3>综合主线</h3><p class="lead">${G[a.dm]}${GE[a.dm]}日主，生于${month}月。数量上${rank[0]}较显，但第一问是：<b>${season}气是否得时、日主能否承载、寒暖是否需调候。</b></p><div class="reason"><b>月令</b><span>${month}月以${season}为主气，是旺衰权重最高的一层。</span></div><div class="reason"><b>寒暖</b><span>当地约 ${temp.toFixed(1)}℃，${temp<10?'温养优先':temp>27?'润燥优先':'重在流通'}，不能等同于“缺什么补什么”。</span></div><div class="reason"><b>结构</b><span>${active.join('、')||'未见单一格局压倒性成立'}；${a.rels.join('，')||'地支关系相对简洁'}。</span></div><div class="reason"><b>结论</b><span>${rank.at(-1)}是“少见”而非必然“有害”；是否为用，服从月令、强弱、调候与组合。</span></div>`;
$('#climate-contrast').innerHTML=`<article><h3>若当地已经寒冷</h3><p>寒会强化冬令收藏与水气，使月令和环境更一致、结构更成象；同时温养需求也会上升，不能只因火少断差。</p></article><article class="warm"><h3>若当地仍然温暖</h3><p>温暖会削弱寒水的现实强度，火少未必等于寒重；但历法之时与生活之地出现张力，应分层解释。</p></article>`;$('#ten-gods').innerHTML=ch.p.map((p,i)=>`<article class="god-card"><small>${['年干','月干','日干','时干'][i]}</small><b>${i==2?'日主':god(a.dm,p[0])}</b><span>${G[p[0]]}${GE[p[0]]} · ${p[0]%2?'阴':'阳'}</span></article>`).join('');$('#patterns').innerHTML=a.patterns.map(x=>`<article class="pattern ${x[1]?'active':''}"><h3>${x[1]?'●':'○'} ${x[0]}</h3><p>${x[2]}${x[1]?' 当前条件成立。':' 当前条件未齐，不强判此格。'}</p></article>`).join('');
$('#time-correction').innerHTML=`<div class="time-step"><b>钟表时间</b><i></i><p>${d.date} ${d.time} · ${d.timezone} 自动识别</p></div><div class="time-step"><b>经度校正</b><i></i><p>中央经线 ${ch.s.central.toFixed(1)}°，出生地 ${(+d.lon).toFixed(2)}°，每经度折合约4分钟。</p></div><div class="time-step"><b>均时差</b><i></i><p>太阳视运动近似修正 ${ch.s.eq>=0?'+':''}${ch.s.eq.toFixed(1)} 分钟。</p></div><div class="time-step"><b>真太阳时</b><i></i><p>合计 ${sign}${ch.s.corr.toFixed(1)} 分钟，据此定时柱。</p></div>`;$('#weather').innerHTML=`<h3>出生时环境校验</h3><div class="weather-metrics"><div><b>${Number.isFinite(w.temp)?w.temp+'℃':'—'}</b><small>气温</small></div><div><b>${Number.isFinite(w.feel)?w.feel+'℃':'—'}</b><small>体感</small></div><div><b>${Number.isFinite(w.hum)?w.hum+'%':'—'}</b><small>湿度</small></div></div><p>${w.source}。网格再分析不是家门口实测，你的寒暖记忆可覆盖这一层。</p>${w.sampleAt?`<p class="weather-sampling">取样：${appEscape(w.sampleAt)}。小时级网格样本按当地历史时区显示，不是出生分钟的现场测量。${w.humidityUnavailable?'湿度缺失、超出范围或单位异常，未参与核对。':''}</p>`:''}`;
let ev=[['历法层',`${G[ch.p[0][0]]}${Z[ch.p[0][1]]}年、${G[ch.p[1][0]]}${month}月；月柱按节气切换。`,'确定规则'],['天文层',`真太阳时修正 ${sign}${ch.s.corr.toFixed(1)} 分钟。`,'近似计算'],['气候层',`${w.source}，环境为「${tw}」。`,'情境证据'],['旺衰层',`生扶约 ${Math.round(a.ratio*100)}%，日主${a.strength}。`,'模型推断'],['格局层',active.join('、')||'未强立格','条件判断'],['关系层',a.rels.join('，')||'未见突出合冲刑害','规则扫描']];$('#evidence-list').innerHTML=ev.map(x=>`<div class="evidence"><b>${x[0]}</b><p>${x[1]}</p><span>${x[2]}</span></div>`).join('');$('#result').hidden=false;if(!window.gxKeepReadingPosition)$('#result').scrollIntoView({behavior:'smooth'});return{pillars:ch.p.map(p=>G[p[0]]+Z[p[1]]),solar:`${ch.s.h}:${ch.s.m}`,strength:a.strength,patterns:active}}
let calculationTicket=0;
const GX_EXAMPLE_BIRTH=Object.freeze({date:'1990-01-01',time:'12:00',gender:'1',lat:39.9075,lon:116.39723,timezone:'Asia/Shanghai',place:'北京 · 公开示例',name:'公开示例',climate:'auto'});
async function calculate(raw,options={}){
 const example=options.example===true&&raw===GX_EXAMPLE_BIRTH;
 const savedProfile=options.savedProfile===true&&window.gxAccountState?.loggedIn===true&&window.gxAccountState.user?.legalCurrent===true&&typeof bwProfiles!=='undefined'&&bwProfiles.some(profile=>profile.birth===raw);
 if(options.savedProfile===true&&!savedProfile&&!$('#guest-consent')?.checked)throw Error('请先到账号中心确认最新协议，或关闭档案面板，在出生表单主动勾选本次排盘同意。');
 if(!example&&!savedProfile&&!$('#guest-consent')?.checked)throw Error('请先阅读并主动勾选用户服务协议与隐私政策。');
 const date=normalizeBirthDate(raw.date),time=normalizeBirthTime(raw.time);
 if(!date)throw Error('请输入 1900–2100 年内的真实公历日期，例如 1993-04-25。');
 if(!time)throw Error('请输入 24 小时制钟表时间，例如 16:45（00:00–23:59）。');
 raw={...raw,date,time};if(!example){syncBirthGender();validateBirthGender();['#date','#time'].forEach(id=>validateBirthField($(id)));}
 if(!raw.date||!raw.time||!raw.timezone||raw.lat==null||raw.lon==null||raw.lat===''||raw.lon===''||!Number.isFinite(+raw.lat)||!Number.isFinite(+raw.lon)||Math.abs(+raw.lat)>90||Math.abs(+raw.lon)>180)throw Error('请先搜索并选择出生地，或填写完整经纬度与时区。');
 if(!['0','1'].includes(String(raw.gender)))throw Error('请选择性别，用于大运顺逆计算。');
 const d={...raw,gender:String(raw.gender),lat:+raw.lat,lon:+raw.lon},ticket=++calculationTicket,wasHidden=$('#result').hidden,wasExpanded=document.body.classList.contains('gx-has-chart'),wasContext=window.gxBirthContext;$('#loading').hidden=false;
 try{
  const ch=chart(d);window.GuanxiangPlainReading?.preview(d,ch,{ticket,example});
  const w=example?{source:'公开示例采用节令估算，未查询历史气象'}:await weather(d),t=tempOf(d,w);if(ticket!==calculationTicket)throw Error('输入或测算已更新，请重新展开命象。');
  $('#product-copy-ready')?.remove();let pendingCopy=null;
  if(window.GuanxiangEditorial){
   const preparation=GuanxiangEditorial.prepare(ch,d,w,t);let timeout;
   const waited=await Promise.race([preparation,new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),2000);})]);clearTimeout(timeout);
   if(waited===null)pendingCopy=preparation;
  }
  if(ticket!==calculationTicket)throw Error('输入或测算已更新，请重新展开命象。');
  window.gxBirthContext={example};document.body.classList.add('gx-has-chart');const answer=render(d,ch,w,t);
  if(pendingCopy){
   const note=document.createElement('aside');note.id='product-copy-ready';note.className='panel editorial-loading-status';note.setAttribute('role','status');note.textContent='计算结果已就绪，当前使用基础条件说明；延伸条目正在按需载入。';$('#result').prepend(note);
   pendingCopy.then(report=>{
    if(ticket!==calculationTicket||!note.isConnected)return;
    if(!report.ok){note.remove();return;}
    note.textContent='延伸条目已载入。你可以继续当前阅读，或更新这张盘的详细解读。';
    const update=document.createElement('button');update.type='button';update.textContent='更新详细解读';
    update.onclick=()=>{if(ticket===calculationTicket){render(d,ch,w,t);note.remove();}};note.append(update);
   }).catch(()=>{if(note.isConnected)note.textContent='延伸条目暂未载入，基础排盘仍可使用。';});
  }
  return answer;
 }
 catch(error){window.GuanxiangPlainReading?.cancelPreview(ticket);if(ticket===calculationTicket){$('#result').hidden=wasHidden;document.body.classList.toggle('gx-has-chart',wasExpanded);window.gxBirthContext=wasContext;}throw error;}
 finally{if(ticket===calculationTicket)$('#loading').hidden=true;}
}

$('#place-btn').onclick=findPlace;$('#place').onkeydown=e=>{
 if(e.isComposing)return;
 if((e.key==='ArrowDown'||e.key==='ArrowUp')&&!$('#place-results').hidden&&placeCandidates.length){e.preventDefault();activatePlace(placeActive<0?(e.key==='ArrowDown'?0:placeCandidates.length-1):placeActive+(e.key==='ArrowDown'?1:-1));}
 else if(e.key==='Enter'){e.preventDefault();if(!$('#place-results').hidden&&placeActive>=0)pick(placeCandidates[placeActive]);else findPlace();}
 else if(e.key==='Escape'){e.preventDefault();closePlaceResults(true);}
};$('#birth-form').onsubmit=async e=>{e.preventDefault();try{await calculate(Object.fromEntries(new FormData(e.currentTarget)))}catch(x){$('#loading').hidden=true;alert(x.message)}};$$('.tab').forEach(b=>b.onclick=()=>{$$('.tab,.tab-panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');$('#'+b.dataset.tab).classList.add('active')});if(document.modelContext?.registerTool)document.modelContext.registerTool({name:'calculate_contextual_bazi',title:'生成时空命理研判',description:'结合出生时空、真太阳时、气候、十神和格局生成分析。',inputSchema:{type:'object',properties:{date:{type:'string'},time:{type:'string'},name:{type:'string'},lat:{type:'number'},lon:{type:'number'},timezone:{type:'string'},climate:{type:'string'},gender:{type:'string',enum:['0','1']}},required:['date','time','lat','lon','timezone','gender']},annotations:{readOnlyHint:false},execute:x=>calculate({...x,climate:x.climate||'auto'})});
async function resolveTypedPlace(){
  if(!$('#guest-consent')?.checked)throw Error('请先阅读并主动勾选协议，才能识别出生地。');
  const manualIds=['#lat','#lon','#tz'];
  if(manualIds.some(id=>$(id).value!=='')){
   if(manualIds.some(id=>!$(id).value.trim())){$('#manual-location').open=true;throw Error('手动位置需要同时填写纬度、经度和时区。请补全缺少的项目，或清空手动信息后搜索城市。');}
   if(!Number.isFinite(+$('#lat').value)||Math.abs(+$('#lat').value)>90||!Number.isFinite(+$('#lon').value)||Math.abs(+$('#lon').value)>180)throw Error('纬度须在 −90～90，经度须在 −180～180。');
   try{new Intl.DateTimeFormat('zh-CN',{timeZone:$('#tz').value.trim()}).format(0);}catch{$('#manual-location').open=true;$('#tz').setAttribute('aria-invalid','true');throw Error('时区名称无法识别，请使用 Asia/Shanghai、Asia/Hong_Kong 等有效时区。');}
   $('#tz').value=$('#tz').value.trim();return;
  }
  const query=$('#place').value.trim();
  if(query.length<2)throw Error('请填写出生地，例如“哈尔滨”或“广州”。');
  try{
    const result=await lookupPlace(query);
    if(!result)throw Error('place-changed');
    if(!result.all.length){if(result.regions.length){renderPlaceChoices(result);throw Error('place-region');}placeState('empty','没有找到这个地点','试试城市名称，或用“城市, 省份/国家”缩小范围；也可手动填写。');throw Error('place-empty');}
    if(!result.confident){renderPlaceChoices(result);$('#place').focus();throw Error(result.hint?'place-region':result.all.length>1?'place-ambiguous':'place-confirm');}
    pick(result.primary[0]);
  }catch(error){
    if(error.message==='place-ambiguous')throw Error('这个名称对应多个地点，请先在出生地列表中确认一个。');
    if(error.message==='place-region')throw Error('请先选择具体城市或地区，区域中心不能直接作为出生地。');
    if(error.message==='place-confirm')throw Error('请先确认列表中的地点；精确出生位置也可手动填写。');
    if(error.message==='place-changed')throw Error('地点查询已更新或取消，请确认后重新展开命象。');
    throw Error('暂时无法识别这个地点。请点“搜索”选择结果，或手动填写经纬度与时区。');
  }
}
function birthError(message){
 const host=$('#form-error');host.textContent=message;host.hidden=false;host.focus({preventScroll:true});host.scrollIntoView({behavior:'smooth',block:'center'});
}
async function submitBirthData(){
  const button=$('#calculate-btn');if(button.disabled)return;const error=$('#form-error'),form=$('#birth-form');
  error.hidden=true;
  ['#date','#time'].forEach(id=>validateBirthField($(id),true,true));validateBirthGender(true);
  if(!form.checkValidity()){
    const invalid=[...form.elements].filter(el=>el.validity&&!el.validity.valid);
    invalid.forEach(el=>{el.setAttribute('aria-invalid','true');if(el.closest('details'))el.closest('details').open=true;});
    const fieldName={name:'称谓',date:'公历日期',time:'钟表时间',gender:'性别','gender-choice':'性别',lat:'纬度（−90～90）',lon:'经度（−180～180）',timezone:'有效时区'};
    const names=[...new Set(invalid.map(el=>el.id==='guest-consent'?'主动勾选协议同意':fieldName[el.name]||'输入信息'))],dateTimeErrors=invalid.filter(el=>['date','time'].includes(el.name)).map(el=>el.validationMessage);
    birthError('还需要检查：'+names.join('、')+'。'+(dateTimeErrors.join(' ')||'请补全或修正后再展开命象。'));return;
  }
  button.disabled=true;button.textContent='正在识别时空…';
  try{
    await resolveTypedPlace();
    button.textContent='正在展开命象…';
    const birth=Object.fromEntries(new FormData(form));delete birth['gender-choice'];if(placeMode==='manual')birth.place='手动坐标';
    await calculate(birth);
  }catch(err){
    $('#loading').hidden=true;
    birthError(err?.message||'暂时无法完成测算，请稍后重试。');
  }finally{button.disabled=false;button.textContent='展开命象　→'}
}
$('#guest-consent').addEventListener('change',()=>{if($('#guest-consent').checked)$('#form-error').hidden=true;});
$('#birth-form').onsubmit=e=>{e.preventDefault();submitBirthData()};
$('#place').addEventListener('input',()=>{placeSearch++;placeAbort?.abort();placeAbort=null;placeBusy(false);closePlaceResults();placeCandidates=[];chosen=null;placeReplacement=null;$('#place-replacement').hidden=true;if(placeMode!=='manual'){$('#lat').value='';$('#lon').value='';$('#tz').value='';$('#geo-chip').hidden=true;}});
['#lat','#lon','#tz'].forEach(id=>$(id).addEventListener('input',()=>{
 closePlaceResults(true);chosen=null;placeReplacement=null;$('#place-replacement').hidden=true;
 placeMode=['#lat','#lon','#tz'].some(selector=>$(selector).value!=='')?'manual':'search';$('#geo-chip').hidden=placeMode!=='manual';
 if(placeMode==='manual')$('#geo-chip').textContent='使用手动位置；主动选择城市后更新坐标，并可撤销。';
}));
$('#place-replace-accept').onclick=()=>{if(placeReplacement)pick(placeReplacement,true);};
$('#place-replace-cancel').onclick=()=>{placeReplacement=null;$('#place-replacement').hidden=true;$('#lat').focus();};
$('#birth-form').addEventListener('input',event=>{event.target.removeAttribute('aria-invalid');calculationTicket++;});
['#date','#time'].forEach(id=>{
 const field=$(id);field.addEventListener('input',()=>validateBirthField(field));
 // Showing an error during button mousedown would move the button before its click.
 field.addEventListener('blur',event=>validateBirthField(field,event.relatedTarget?.id!=='calculate-btn',true));
});
$$('input[name="gender-choice"]').forEach(input=>input.addEventListener('change',()=>{$('#gender').value=input.value;validateBirthGender();}));
$('#gender').addEventListener('change',syncBirthGender);syncBirthGender();
document.addEventListener('click',event=>{if(!event.composedPath().some(node=>node instanceof Element&&node.matches('.place-field, #calculate-btn')))closePlaceResults(true);});
document.addEventListener('focusin',event=>{if(!event.target.closest('.place-field, #form-error'))closePlaceResults(true);});
