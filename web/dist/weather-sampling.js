/* Hourly archive samples are UTC instants, not wall-time strings with today's offset. */
(function(){
 'use strict';
 function plan(d){
  if(typeof civilInstant!=='function')throw Error('历史气候时间校正尚未就绪。');
  const instant=civilInstant(d);
  if(!Number.isFinite(instant))throw Error('无法确定历史气候的查询时刻。');
  // Choose the preceding real UTC hour. Fractional-offset zones can therefore
  // display :30 / :45 locally; do not misrepresent it as an exact birth-minute value.
  const utcSeconds=Math.floor(instant/3600000)*3600;
  const sample=new Date(utcSeconds*1000);
  if(!Number.isFinite(sample.getTime()))throw Error('历史气候查询时刻超出范围。');
  return Object.freeze({utcSeconds,date:sample.toISOString().slice(0,10)});
 }
 function formatSample(utcSeconds,timezone){
  if(!Number.isSafeInteger(utcSeconds))throw Error('历史气候取样时间无效。');
  const sample=new Date(utcSeconds*1000);
  if(!Number.isFinite(sample.getTime())||typeof timezone!=='string'||!timezone.trim())throw Error('历史气候取样时区无效。');
  const formatter=new Intl.DateTimeFormat('en-CA-u-ca-gregory-nu-latn',{timeZone:timezone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
  const p=Object.fromEntries(formatter.formatToParts(sample).filter(part=>part.type!=='literal').map(part=>[part.type,part.value]));
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute} · ${timezone}`;
 }
 window.GuanxiangWeatherSampling=Object.freeze({plan,formatSample});
})();
