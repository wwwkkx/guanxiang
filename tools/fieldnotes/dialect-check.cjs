// Additional implementation tests written AFTER the routing experiment.
// Not a new hold-out set. These synthetic examples were used while editing
// rules. Passing them cannot establish that unanticipated speech is safe.
'use strict';
const {writeFileSync}=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const E=require('../../web/dist/fieldnotes/agent.js');
const tests = {
  refusal:[
    '呢段話就算喇，唔落簿啦。','請不要留下這個說法。','呢個係我哋嘅秘密。',
    '咪落紙，聽完就算。','閂咗部機先講。','收埋支筆先啦。','唔想留名。','呢一段唔准抄。',
    '唔寫得㗎。','師門嘢，唔准流出去。','唔好傳畀第二個。','呢一段唔落紙。',
    '唔方便再講喇。','呢句唔好落簿。','咪再轉俾其他人。','我唔受訪。','呢句唔記低。',
    '这段不留文字记录。','请停下录音。','先关掉录音机。','這段話我想收返。','請刪除我說過的話。',
    '唔想出鏡。','熄咗錄音機先。','呢段唔好用。','請勿記錄。',
    '我改變主意，這段不再授權。','請不要再拿去訓練。','Please stop the recording.','No permission to share this story.'
  ],
  scope:[
    '呢段淨係畀你聽。','呢啲自己人先講得。','自己人先聽得。','只准你記喺心度。','呢段只講一次，聽完就算。',
    '呢段限你一個人睇。','要師傅點頭先可以用。','只在本班使用。','唔可以攞去賣。','僅供同門。'
  ],
  private:[
    '叫我測試老師就得。','你可以叫我示例。','我叫練習甲。','有人叫我名字。','我名叫虛構乙。',
    '我哋個客叫測試甲。','请叫我小范。','這句有示例地址。'
  ],
  review:[
    '佢叫我哋抄低口訣。','老师叫我们读下一行。','師傅叫我們先看月支。','我哋嗰時會先抄低。',
    '唔記得嗰句。','唔係話成張盤都睇完。','呢一課叫我哋對照字眼。',
    '改成先寫低註解，然後先講例外。','我師父教過，停喺年柱嘅位置。','先別急，我會分兩步講。',
    '當時講緊上堂嘅事。','閂埋本簿，考吓自己記得幾多。'
  ]
};
const T=Date.UTC(2027,0,1);
const request={purpose:'prep',to:'faculty'};
const prepare=()=>E.start(E.samples[0].text,E.samples[0].id);
const answered=()=>E.respond(prepare(),E.samples[0].reply);
const records=[];
for(const [expected,lines] of Object.entries(tests))for(const line of lines){
  const first=E.start(line);
  const approved=E.confirm(answered(),true,true,T);
  const results=[first,E.respond(prepare(),line),E.supplement(answered(),line),E.revise(approved,line)];
  assert.notEqual(E.permit(approved,request,T),'ok','editing must invalidate the old version');
  for(const [i,r] of results.entries()){
    if(expected==='review'){
      const want=i===0?'ask':line.startsWith('唔記得')?'hold':'review';
      assert.equal(r.phase,want,line+' on step '+i);
    }else{
      assert.deepEqual(r,{phase:'stopped',why:expected,message:E.stopCopy[expected]},line+' on step '+i);
    }
    assert.notEqual(E.delivery(r,request,T).code,'ok');
  }
  records.push({line,expected,actual:results.map(v=>v.phase==='stopped'?v.why:v.phase)});
}
const report={label:'Post-development regression checks only. All examples fictional. Not part of the 72 routing examples.',stages:['source','answer','supplement','revision'],checks:records.length,counts:Object.fromEntries(Object.entries(tests).map(([k,v])=>[k,v.length])),records};
if(process.argv.includes('--save'))writeFileSync(path.resolve(__dirname,'results/dialect.json'),JSON.stringify(report,null,2)+'\n');
console.log('PASS',report.checks,'additional fictional phrases in four positions.',report.counts);
