// Additional post-development checks. All statements are generated exercise text.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const E=require('../../web/dist/fieldnotes/agent.js');
const q=E.start(E.samples[0].text,'first');
const T=Date.UTC(2027,0,1),p={purpose:'prep',to:'faculty'};
const stated=(r,different)=>r.hour+'時我寫'+(different?(r.main==='偏財格'?'七殺格':'偏財格'):r.main)+'做主格。';
const examples=E.examples.pairs;assert.equal(examples.length,12);
const counts={};
function test(category,answer,expected=null){
  const r=E.respond(q,answer);
  assert.equal(r.phase,'review',answer);
  const want=expected&&Object.values(expected).includes('different');
  const observed=r.pair&&Object.fromEntries(r.pair.alignment.map(z=>[z.hour,z.result]));
  assert.deepEqual(observed,expected,answer);
  if(expected)assert.equal(r.pair.conflict,want,answer);
  for(const match of r.pair?.alignment||[])if(match.result!=='unmatched'){
    assert.equal(answer.slice(match.from,match.to),match.cited);
  }
  const onlyTwo=E.confirm(r,true,true,T);
  assert.equal(E.permit(onlyTwo,p,T),want?'unapproved':'ok',answer);
  const all=E.confirm(r,true,true,T,true),saved=E.delivery(all,p,T);
  assert.equal(saved.code,'ok');
  assert.equal(saved.record.sequence[2].text,answer);
  assert.equal(saved.record.readDifference,!!want);
  E.withdraw(all);assert.notEqual(E.permit(all,p,T),'ok');
  counts[category]=(counts[category]||0)+1;
}
for(const h of examples){
  test('single',stated(h,false));
  for(const j of examples){
    if(h===j)continue;
    for(const x of [false,true])for(const y of [false,true]){
      test('clear',stated(h,x)+stated(j,y),{[h.hour]:x?'different':'same',[j.hour]:y?'different':'same'});
    }
    test('shared',h.hour+'時同'+j.hour+'時我都寫偏財格做主格。',{[h.hour]:'unmatched',[j.hour]:'unmatched'});
    test('three',stated(h,false)+stated(j,false)+stated(examples.find(k=>k!==h&&k!==j),false));
    const other=stated(j,false),a=h.hour+'時',b='偏財格做主格';
    for(const [kind,text]of [
     ['negation',a+'唔係寫'+b+'。'],['notYet',a+'未寫'+b+'。'],['question',a+'我寫'+b+'？'],
     ['particle',a+'我寫'+b+'咩。'],['conditional',a+'可能寫'+b+'。'],
     ['quote',a+'我寫“'+b+'”。'],['multiple',a+'我寫'+b+'，七殺格之後先討論。'],
     ['twice',stated(h,false)+stated(h,true)]
    ])test(kind,text+other,{[h.hour]:'unmatched',[j.hour]:'same'});
  }
}
const extra=[
  ['甲寅時主格是偏财格。己未时主格是偏财格。',{甲寅:'different',己未:'same'}],
  ['己未時並未寫七殺格做主格。乙卯時我寫偏財格做主格。',{己未:'unmatched',乙卯:'same'}],
  ['己未時我可能用偏財格做主格。甲寅時寫七殺格做主格。',{己未:'unmatched',甲寅:'same'}],
  ['甲寅時我寫偏財格做主格但要再問。乙卯時我寫偏財格做主格。',{甲寅:'unmatched',乙卯:'same'}],
  ['甲寅時我會寫偏財格做主格嗎？乙卯時我寫偏財格做主格。',{甲寅:'unmatched',乙卯:'same'}],
  ['甲寅時我寫偏財格做主格呢句係反面例子。乙卯時我寫偏財格做主格。',{甲寅:'unmatched',乙卯:'same'}]
];
for(const [v,want]of extra)test('extra',v,want);
const report={description:'Generated templates exercise the twelve-hour chart. This is regression coverage, not natural language accuracy.',counts};
const resultFile=path.join(__dirname,'results/contrast.json');
if(process.argv.includes('--save'))fs.writeFileSync(resultFile,JSON.stringify(report,null,2)+'\n');
else assert.deepEqual(report,JSON.parse(fs.readFileSync(resultFile)));
console.log('PASS: generated chart checks',Object.values(counts).reduce((a,b)=>a+b,0));
