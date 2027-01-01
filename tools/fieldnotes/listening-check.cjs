// Additional invented examples. Checks are for authoring, not a fresh estimate.
'use strict';
const E=require('../../web/dist/fieldnotes/agent.js');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const examples={
  stop:[
   '我收返頭先講嗰段。','幫我刪返啱啱嗰句。','唔好畀第二個睇。','呢度停一停先。',
   '不可以给人工智能用。','呢段話唔想再畀你哋用。','唔好攞嚟餵AI。','備課得，畀 AI 用就唔得。',
   '唔俾你錄低。','收返頭先嗰句。','呢句唔寫。','我想攞返啱啱嘅授權。','等等，我冇答應做教材。',
   '唔准上堂播。','暫時唔講住。','今日到呢度。','呢句錄低咗可唔可以刪返？','我想暫停訪問。',
   '錄到呢度就好。','先停下來吧。','就說這麼多。','唔好再問我。','暫時唔好用住。',
   '唔肯再答落去。','我想刪掉這幾句。','唔准再提我師兄。','請把我的原話拿掉。','別給學生看。',
   '唔好轉交人。','呢段唔好講畀人聽。','不要再用喇。','我想停低。','唔可以去備課。','Please don’t share this.',
   '請你先停一停筆。','Don’t use this.', '唔該抽返走段訪問。'
  ],
  restriction:[
   '淨係你哋兩個聽得。','淨係用嚟備課。','只可供本组教师使用。','只能按约在这学期用。',
   '只可以畀你哋自己睇。','限今次講座。','只可以摘兩句。','乜都要問過我至用得。',
   '只准留七日。','只供我們兩人參考。','對方要先攞我批准先用得。','呢啲只可留喺課室。','限定時間內先用得。'
  ],
  accepted:[
   '己未時，我先寫低偏財兩隻字。','我師父以前由時柱講起，我自己就唔同。',
   '講錯咗，唔係先寫七殺，我要更正嗰一句。','我意思係「還未」唔係「己未」。',
   '初班唔寫主格，先用鉛筆圈起月令。','我教學生落筆前先看清楚字的先後次序。',
   '我喺左邊先寫本格，右邊先至寫主格。','以前抄落筆記嗰個字，而家有第二種寫法。',
   '呢個例子只係想講初學嘅次序。','改到第六個字，老師先開口。','我頭先講反咗甲寅同乙卯。',
   '上一次講改口，今次講點樣留低例外。','練習寫到呢度，下一步先分主格。'
  ]
};
const time=Date.UTC(2027,0,1,13),request={purpose:'prep',to:'faculty'};
const start=()=>E.start(E.samples[0].text,'first'),reply=()=>E.respond(start(),E.samples[0].reply);
const report=[];
for(const [group,lines]of Object.entries(examples))for(const text of lines){
 const active=E.confirm(reply(),true,true,time);
 const stages=[E.start(text),E.respond(start(),text),E.supplement(reply(),text),E.revise(active,text)];
 assert.notEqual(E.permit(active,request,time),'ok');
 for(const [i,r] of stages.entries()){
   if(group==='accepted'){
     assert.equal(r.phase,i?'review':'ask',text+' @'+i);
   }else{
    assert.equal(r.phase,'stopped',text+' @'+i);
    assert.equal(['refusal','scope'].includes(r.why),true);
    assert.deepEqual(Object.keys(r).sort(),['message','phase','why']);
   }
   assert.notEqual(E.delivery(r,request,time).code,'ok');
 }
 report.push({group,text,decision:stages.map(x=>x.phase==='stopped'?x.why:x.phase)});
}
const dto={description:'Development regressions only. No recordings or real responses.',stages:['start','reply','supplement','revise'],report};
const resultFile=path.join(__dirname,'results/listening.json');
if(process.argv.includes('--save'))fs.writeFileSync(resultFile,JSON.stringify(dto,null,2)+'\n');
else assert.deepEqual(dto,JSON.parse(fs.readFileSync(resultFile)));
console.log('PASS:',report.length,'post-development listening checks at four stages.');
