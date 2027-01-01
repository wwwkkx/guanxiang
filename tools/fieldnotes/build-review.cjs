// Derive the review fixtures and keyword baseline from the frozen TSV
// and integration files. No training or server. Use --save only after review.
'use strict';
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const digest=s=>createHash('sha256').update(s).digest('hex');
const file=f=>path.join(__dirname,f);
const read=f=>fs.readFileSync(file(f),'utf8');
const tsv=f=>{const [header,...rows]=read(f).trim().split(/\r?\n/).map(r=>r.split('\t'));
 return rows.map(r=>Object.fromEntries(r.map((v,i)=>[header[i],v])));};
const metrics=JSON.parse(read('results/metrics.json'));
assert.equal(metrics.modelSha256,digest(read('../../web/dist/fieldnotes/router-model.js')));
assert.equal(metrics.holdoutSha256,digest(read('holdout.tsv')));
const inputs=tsv('holdout.tsv'),out=tsv('results/routes.tsv'),result=JSON.parse(read('results/product.json')).fullPath;
const stops=new Map(result.stops.map(o=>[o.id,o.why]));
assert.equal(inputs.length,72);assert.equal(out.length,72);assert.equal(stops.size,2);
const examples=[],key={};
for(const [i,r] of inputs.entries()){
 const v=out[i];
 assert.deepEqual([r.id,r.utterance,r.action],[v.id,v.utterance,v.gold]);
 examples.push({id:r.id,line:r.utterance});
 key[r.id]=[v.gold,v.rules,v.svm,v.policy,stops.get(r.id)||v.policy,Number(v.gap).toFixed(4),v.fallback==='true'];
}
assert.equal(Object.values(key).filter(([g,,,,a])=>g===a).length,result.hit);
const base=read('baseline.cjs').replace('module.exports = function keywordBaseline','const keywords = function keywordBaseline');
assert.ok(base.includes('const keywords'));
const source='// Rebuild via node tools/fieldnotes/build-review.cjs --save.\n'+base+'\nconst examples='+JSON.stringify(examples)+';\nconst key='+JSON.stringify(key)+';\n';
if(process.argv.includes('--save'))fs.writeFileSync(file('review-data.js'),source);
else assert.equal(read('review-data.js'),source);
console.log('PASS: 72 published prompts with separate reference labels and keyword baseline.');
