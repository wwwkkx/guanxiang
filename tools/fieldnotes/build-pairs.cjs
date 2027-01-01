'use strict';
// Build a tiny lookup from the existing engine for a fixed classroom example.
// No customer records, no network, no production database. Code runs at build time only.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const root = path.resolve(__dirname,'../..');
const sources = Object.create(null);
function read(file) {
  const s=fs.readFileSync(path.join(root,file),'utf8').replace(/\r\n/g,'\n');
  sources[file]=createHash('sha256').update(s).digest('hex');
  return s;
}
const app=read('web/dist/app.js');
const vmctx=vm.createContext({});
const firstPart=app.indexOf('async function findPlace');
assert(firstPart>0);
vm.runInContext(app.slice(0,firstPart),vmctx,{timeout:2000});
// Use the same pure-function boundary as server/pattern-check.mjs.
const engineInputs=app.split('\n').filter(l=>/^function (relations|analyze)\(/.test(l));
vm.runInContext(engineInputs.join('\n'),vmctx);
vm.runInContext("var render=()=>{};var patternAssessment,patternMarkup;function godLocations(ch){const out={};ch.p.forEach(([g,z],i)=>{if(i!==2)(out[god(ch.p[2][0],g)]??=[]).push('干');H[z].forEach(h=>(out[god(ch.p[2][0],GI[h])]??=[]).push('藏'))});return out;}",vmctx);
for(const filename of ['pattern-rules.js','pattern-engine.js'])vm.runInContext(read('web/dist/'+filename),vmctx);
read('web/dist/lunar.js');
const { Solar }=require('../../web/dist/lunar.js');
const sky='甲乙丙丁戊己庚辛壬癸',earth='子丑寅卯辰巳午未申酉戌亥';
const pairs=[];
for(let h=0;h<24;h+=2){
  const p=Solar.fromYmdHms(2000,11,16,h,30,0).getLunar().getEightChar().toString().split(' ');
  const raw=p.map(([s,z])=>[sky.indexOf(s),earth.indexOf(z)]);
  assert.equal(raw.length,4);
  assert(raw.flat().every(n=>n>=0));
  assert.equal(p.slice(0,3).join(' '),'庚辰 丁亥 戊寅');
  const s=vmctx.classifyPattern({p:raw});
  const trad=x=>x.replaceAll('财','財').replaceAll('杀','殺').replaceAll('伤','傷').replaceAll('禄','祿');
  pairs.push({time:String(h).padStart(2,'0')+':30',hour:p[3],base:trad(s.base),main:trad(s.primary),branch:s.selection.method});
}
assert.equal(pairs[2].hour,'甲寅');assert.equal(pairs[3].hour,'乙卯');
assert.equal(pairs[2].main,'七殺格');assert.equal(pairs[3].main,'偏財格');
assert.equal(pairs[2].base,pairs[3].base);
const d={version:'GX-pattern-3.0',day:'2000-11-16',zone:'UTC+8',common:'庚辰 丁亥 戊寅',pairs};
const code="// Derived from the repository's public example by build-pairs.cjs.\n"+
  "(function(g){'use strict';const data="+JSON.stringify(d,null,2)+
  ";if(typeof module==='object'&&module.exports)module.exports=data;else g.GXExamplePairs=data;})(globalThis);\n";
const p=path.join(root,'web/dist/fieldnotes/example-pairs.js');
if(process.argv.includes('--save')){
  fs.writeFileSync(p,code);
  fs.writeFileSync(path.join(__dirname,'sources.json'),JSON.stringify(sources,null,2)+'\n');
}
assert.equal(code,fs.readFileSync(p,'utf8'));
assert.equal(JSON.stringify(sources),JSON.stringify(JSON.parse(fs.readFileSync(path.join(__dirname,'sources.json'),'utf8'))));
console.log('12/12 fixture rows match engine. Classroom example only.');
