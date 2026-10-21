/* GX workbench: shared calendar state. All fortune dates use the birth timezone. */
const birthDefaults={solar:true,lateZi:true,months:true,days:true,hours:true,translation:true,disabledStars:['红艳']};
const birthStarNames=['天乙贵人','太极贵人','文昌贵人','国印贵人','月德贵人','德秀贵人','驿马','劫煞','亡神','红鸾','红艳','元辰','阴差阳错','禄神','羊刃','桃花','华盖','将星','天喜'];
function cleanBirthSettings(x={}){return {...Object.fromEntries(Object.entries(birthDefaults).filter(([k])=>k!=='disabledStars').map(([k,v])=>[k,typeof x[k]==='boolean'?x[k]:v])),disabledStars:Array.isArray(x.disabledStars)?x.disabledStars.filter(n=>birthStarNames.includes(n)):[...birthDefaults.disabledStars]};}
let birthSettings=cleanBirthSettings();
try{birthSettings=cleanBirthSettings(JSON.parse(localStorage.getItem('gx-birth-settings')||'{}'));}catch{}
const birthSolarBase=solar;
solar=function(d){if(birthSettings.solar)return birthSolarBase(d);const [h,m]=d.time.split(':').map(Number);return {h,m,corr:0,eq:0,central:offset(d.timezone,d.date,d.time)/4,shift:0};};
const birthChartBase=chart;
chart=function(d){const ch=birthChartBase(d);ch.localEc.setSect(birthSettings.lateZi?2:1);ch.p[2]=[GI[ch.localEc.getDayGan()],Z.indexOf(ch.localEc.getDayZhi())];ch.p[3]=[GI[ch.localEc.getTimeGan()],Z.indexOf(ch.localEc.getTimeZhi())];return ch;};
function birthTimeRule(){return (birthSettings.solar?'真太阳时':'当地钟表时间')+'；'+(birthSettings.lateZi?'00:00换日，晚子时日柱属当天':'23:00子初换日')+'；年柱立春换年，月柱按节交接';}
const bwOriginalPeriodReading=periodReading;
periodReading=function(gz,ch,kind,cycleGz){const result=bwOriginalPeriodReading(gz,ch,kind,cycleGz);return ['流月','流日','流时'].includes(kind)?result.replace('这是十年层面的观察方向，不意味着十年内每年都相同；请继续看下方流年。','这是'+kind+'层面的短时段符号，需要同时参照大运与流年；不用于预测当天具体事件。'):result;};
const birthStarsBase=chartStars;
chartStars=function(d,ch){
 const out=birthStarsBase(d,ch),dm=ch.p[2][0],yz=ch.p[0][1],dz=ch.p[2][1],groups=[[8,0,4],[2,6,10],[5,9,1],[11,3,7]];
 const add=(i,name,rule,note)=>{if(!out[i].some(s=>s.name===name))out[i].push({name,rule,note});};
 ch.p.forEach(([,z],i)=>{
  if(z===[2,3,5,6,5,6,8,9,11,0][dm])add(i,'禄神',`以日干${G[dm]}查禄位${Z[z]}`,'传统取象为能反复使用的技能与基础。可以关注如何让自己的经验稳定发挥，不代表固定收入或职位承诺。');
  if(dm%2===0&&z===[3,-1,6,-1,6,-1,9,-1,0,-1][dm])add(i,'羊刃',`本版仅取五阳干帝旺刃：${G[dm]}见${Z[z]}`,'取象为集中、直接的行动力量。遇到分歧时先明确边界，再讨论方法；它不是暴力、伤害或灾祸的预测。');
  for(const ref of new Set([yz,dz])){
   const k=groups.findIndex(a=>a.includes(ref));
   for(const [name,table,note]of [['桃花',[9,3,6,0],'传统人际表达标签，可以观察怎样既保持吸引力又尊重彼此边界，不推断私生活。'],['华盖',[4,10,1,7],'传统取象偏向独立思考、审美与专注。独处与合作都需要适度，不能据此认定孤独。'],['将星',[0,6,9,3],'传统取象为协调和组织，适合观察任务如何分工，不保证拥有领导职务。']])if(z===table[k])add(i,name,`以年支或日支${Z[ref]}所属三合组查${Z[z]}`,note);
  }
  if(z===mod(9-yz,12))add(i,'天喜',`取年支${Z[yz]}的红鸾对宫${Z[z]}`,'传统喜庆与联结标签。可以作为珍惜沟通机会的提醒，不能确定婚期或喜事发生。');
 });
 return out.map(xs=>xs.filter(x=>!birthSettings.disabledStars.includes(x.name)));
};
function birthParameters(ch){
 const [[yg],[mg,mz],[dg,dz],[,tz]]=ch.p,mi=mod(mz-2,12)+1,ti=mod(tz-2,12)+1;
 let ming=mi+ti;ming=(ming>=14?26:14)-ming;
 let shen=mi+tz+1;if(shen>12)shen-=12;
 const palace=n=>G[mod((yg+1)*2+n-1,10)]+Z[mod(n+1,12)];
 const yang=ch.p.flat().filter(n=>n%2===0).length;
 return {胎元:G[mod(mg+1,10)]+Z[mod(mz+3,12)],胎息:G[mod(dg+5,10)]+Z[[1,0,11,10,9,8,7,6,5,4,3,2][dz]],命宫:palace(ming),身宫:palace(shen),阴阳:`阳${yang} / 阴${8-yang} · ${yang===4?'阴阳等数':yang>4?'偏阳':'偏阴'}`};
}
function birthCivilAt(instant,zone){const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date(instant)).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};}
function bwExtraPair(z,b,g,h){const out=[];for(const [name,pairs]of [['相害',[[0,7],[1,6],[2,5],[3,4],[8,11],[9,10]]],['相破',[[0,9],[1,4],[2,11],[3,6],[5,8],[7,10]]],['相刑',[[0,3],[2,5],[5,8],[8,2],[1,10],[10,7],[7,1]]]])if(z!==b&&pairs.some(a=>a.includes(z)&&a.includes(b)))out.push(Z[z]+Z[b]+name);if(z===b&&[4,6,9,11].includes(z))out.push(Z[z]+Z[b]+'自刑');if(g!==h&&[[0,6],[1,7],[2,8],[3,9]].some(a=>a.includes(g)&&a.includes(h)))out.push(G[g]+G[h]+'天干相冲');if(E[mod(E.indexOf(GE[h])+2,5)]===GE[g])out.push(G[h]+'克'+G[g]);return out;}
function birthTerms(year){
 const names=['立春','惊蛰','清明','立夏','芒种','小暑','立秋','白露','寒露','立冬','大雪','小寒'],table=Solar.fromYmdHms(year,6,1,12,0,0).getLunar().getJieQiTable();
 return names.map((name,i)=>{const expected=i===11?year+1:year;let s=Object.values(table).find(s=>s.getYear()===expected&&s.getMonth()===(i===11?1:i+2)&&s.getLunar().getJie()===name);if(!s){const t=Solar.fromYmdHms(expected,i===11?1:i+2,15,12,0,0).getLunar().getJieQiTable();s=t[name];}return {name,instant:Date.parse(s.toYmdHms().replace(' ','T')+'+08:00')};});
}
function birthCycleAt(ch,gender,instant){const yun=ch.ec.getYun(Number(gender),2),start=yun.getStartSolar(),boundary=Date.parse(start.toYmdHms().replace(' ','T')+'+08:00');if(instant<ch.instant)return null;if(instant<boundary)return yun.getDaYun(10)[0];const y=new Date(instant+8*36e5).getUTCFullYear()-start.getYear();let i=Math.floor(y/10)+1;const anniversary=Solar.fromYmdHms(start.getYear()+Math.max(0,i-1)*10,start.getMonth(),start.getDay(),start.getHour(),start.getMinute(),start.getSecond());if(instant<Date.parse(anniversary.toYmdHms().replace(' ','T')+'+08:00'))i--;return yun.getDaYun(15)[Math.max(0,i)]||null;}
