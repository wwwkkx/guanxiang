/* Keep reading boundaries and mobile navigation consistent across every panel. */
(function(){
 const priorWeather=weather;
 weather=async d=>navigator.onLine===false?{source:'当前离线，保留节令与纬度情境，不查询历史气象'}:priorWeather(d);
 const boundary='当前基础内容免费，仅供传统文化研究、娱乐与自我观察；不等于专业测评，不代表价值或人生等级评判。不能用于医疗、投资、法律或其他重大决策。';
 const previous=render;
 render=function(d,ch,w,temp){
  const result=previous(d,ch,w,temp);
  document.querySelector('.result > .tabs')?.setAttribute('aria-label','解读模块，窄屏可横向滚动');
  document.querySelectorAll('#result > .tab-panel').forEach(panel=>{
   let footer=panel.querySelector(':scope > .gx-reading-boundary');
   if(!footer){footer=document.createElement('aside');footer.className='gx-reading-boundary';panel.appendChild(footer);}
   footer.replaceChildren();const label=document.createElement('strong');label.textContent='阅读提示';
   const text=document.createElement('p');text.textContent=boundary;
   const link=document.createElement('a');link.href='/learn.html';link.textContent='先认识一个概念 →';
   footer.append(label,text,link);
  });
  return result;
 };
 // The selection is calculated locally immediately. Only its public copy is
 // hydrated in the background, with a generation guard and retained disclosures.
 const priorPeriods=bwRenderPeriods;let periodEpoch=0;
 bwRenderPeriods=function(){
  const changed=priorPeriods();if(changed===false||!window.GuanxiangEditorial||!bwCurrent)return changed;
  const {ch,d}=bwCurrent,host=document.getElementById('bw-periods'),context=GuanxiangEditorial.currentPeriods(ch,d);
  if(!host||!context)return changed;
  const needs=Object.entries(context.periods).some(([kind,item])=>{
   const signal=window.editorialPeriodSignal?.(ch,item.gz,kind,item.cycleGz);
   return signal&&(!GuanxiangEditorial.isLoaded('tenGods',signal.stemGod)||kind!=='小运'&&!GuanxiangEditorial.isLoaded('periodGods',signal.stemGod+'/'+kind));
  });
  if(!needs)return changed;
  const token=++periodEpoch,key=host.dataset.bwRenderKey,reading=host.querySelector('.bw-period-reading'),status=document.createElement('p');status.className='bw-copy-status';status.setAttribute('role','status');status.textContent='当前时段已计算，正在按需载入条件说明…';reading?.prepend(status);
  GuanxiangEditorial.preparePeriods(ch,context.periods).then(report=>{
   if(token!==periodEpoch||bwCurrent.ch!==ch||!host.isConnected||reading&&!reading.isConnected||host.dataset.bwRenderKey!==key)return;
   if(!report.ok){status.textContent='延伸文案暂不可用，当前显示基础条件入口；重新选择时段可以重试。';return;}
   bwRememberPeriodDetails(host);
   if(reading)reading.innerHTML='<h4>所选时段如何读</h4>'+Object.entries(context.periods).filter(([kind])=>kind!=='小运').map(([kind,item])=>periodReading(item.gz,ch,kind,item.cycleGz)).join('');
   const small=host.querySelector('.bw-xiaoyun'),xiaoyun=context.periods['小运'];
   if(small&&xiaoyun){const summary=small.querySelector(':scope > summary'),note=small.querySelector(':scope > p');small.replaceChildren(...[summary,note].filter(Boolean));small.insertAdjacentHTML('beforeend',periodReading(xiaoyun.gz,ch,'小运',xiaoyun.cycleGz));}
   bwRestorePeriodDetails(host);window.dispatchEvent(new Event('gx-period-copy-loaded'));
  }).catch(()=>{if(token===periodEpoch&&status.isConnected)status.textContent='条件说明暂未加载，基础排盘不受影响。';});
  return changed;
 };
})();
