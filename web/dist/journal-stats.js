/* Descriptive, month/year-level comparison; no causal or predictive claims. */
function journalComparison(rows,target){
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,sd=a=>a.length<2?0:Math.sqrt(a.reduce((s,v)=>s+(v-mean(a))**2,0)/(a.length-1)),periods=new Map();
 for(const r of rows){const key=r.period;if(!periods.has(key))periods.set(key,[]);periods.get(key).push(r);}
 const units=[...periods].filter(([,rs])=>rs.length>=3).map(([period,rs])=>({period,god:rs[0].god,n:rs.length,metric:rs[0].kind==='career'?mean(rs.map(x=>x.value)):sd(rs.map(x=>x.value))}));
 const yes=units.filter(x=>x.god===target),no=units.filter(x=>x.god!==target),eligible=yes.length>=3&&no.length>=3&&yes.reduce((s,x)=>s+x.n,0)>=10&&no.reduce((s,x)=>s+x.n,0)>=10;
 return {eligible,yes,no,excluded:periods.size-units.length,total:rows.length,meanYes:yes.length?mean(yes.map(x=>x.metric)):null,meanNo:no.length?mean(no.map(x=>x.metric)):null};
}
if(typeof module!=='undefined')module.exports={journalComparison};
