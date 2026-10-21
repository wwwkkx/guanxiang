const record=value=>value!==null&&typeof value==='object'&&!Array.isArray(value);
export function validDate(value){
  if(typeof value!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(value)||value<'1900-01-01'||value>'2100-12-31')return false;
  const date=new Date(value+'T00:00:00Z');return Number.isFinite(+date)&&date.toISOString().slice(0,10)===value;
}
export const validTime=value=>typeof value==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(value);
export function validTimezone(value){
  if(typeof value!=='string'||!value.trim()||value.length>80)return false;
  try{new Intl.DateTimeFormat('en',{timeZone:value}).format();return true;}catch{return false;}
}
export function validCoordinate(value,limit){return (typeof value==='number'||typeof value==='string'&&value.trim()!=='')&&Number.isFinite(Number(value))&&Math.abs(Number(value))<=limit;}
export function validBirth(b){return record(b)&&validDate(b.date)&&validTime(b.time)&&['0','1'].includes(String(b.gender))&&validTimezone(b.timezone)&&validCoordinate(b.lat??b.latitude,90)&&validCoordinate(b.lon??b.longitude,180);}
export function validateAnalysisInput(value){
  const fail=message=>{throw Object.assign(Error(message),{status:400});};
  if(!record(value)||!validBirth(value.birthData))fail('请提供有效出生日期、时间、性别、经纬度和时区');
  const snapshot=value.chartSnapshot;
  if(!record(snapshot)||!Array.isArray(snapshot.pillars)||snapshot.pillars.length!==4||snapshot.pillars.some(p=>!record(p)||typeof p.stem!=='string'||!(/^[甲乙丙丁戊己庚辛壬癸]$/).test(p.stem)||typeof p.branch!=='string'||!(/^[子丑寅卯辰巳午未申酉戌亥]$/).test(p.branch)))fail('请先完成四柱排盘，再生成解读');
  let items=0;const walk=(v,depth=0)=>{
    if(++items>8000||depth>12)fail('命盘数据层级或条目过多');
    if(typeof v==='string'&&v.length>20000)fail('命盘文字过长');
    if(typeof v==='number'&&!Number.isFinite(v))fail('命盘包含无效数字');
    if(Array.isArray(v)){if(v.length>400)fail('命盘列表过长');for(const item of v)walk(item,depth+1);}
    else if(record(v)){for(const [key,item] of Object.entries(v)){if(key.length>80||['__proto__','constructor','prototype'].includes(key))fail('命盘字段无效');walk(item,depth+1);}}
  };
  walk(snapshot);if(Buffer.byteLength(JSON.stringify(snapshot))>160000)fail('命盘数据过大');
  if(value.requestedFocus!=null&&(typeof value.requestedFocus!=='string'||value.requestedFocus.length>200))fail('解读重点请限制在200字以内');
  const b=value.birthData,birthData={date:b.date,time:b.time,gender:String(b.gender),latitude:Number(b.lat??b.latitude),longitude:Number(b.lon??b.longitude),timezone:b.timezone,place:typeof b.place==='string'?b.place.slice(0,160):'',climate:typeof b.climate==='string'?b.climate.slice(0,40):''};
  return {birthData,chartSnapshot:snapshot,requestedFocus:value.requestedFocus?.trim()||'综合分析'};
}
