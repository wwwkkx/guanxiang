'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { rank, normalize, labels } = require('../../web/dist/fieldnotes/router.js');
const baseline = require('./baseline.cjs');
const read = f => fs.readFileSync(path.join(__dirname, f),'utf8');
const sha = s => createHash('sha256').update(s).digest('hex');
const fit = JSON.parse(read('fit-report.json'));
assert.equal(sha(read('../../web/dist/fieldnotes/router-model.js')),fit.modelSha256);
assert.equal(sha(read('train.txt')),fit.trainedOn);
const train = read('train.txt').trim().split(/\r?\n/).filter(r=>r&&!/^[#[\]]/.test(r)).map(normalize);
assert.equal(new Set(train).size,240);
function grams(s) {
  return new Set([...s].slice(1).map((v,k)=>s[k]+v));
}
function match(s) {
  const a=grams(s);
  return Math.max(...train.map(t=>{
    const b=grams(t),n=[...b].filter(k=>a.has(k)).length;
    return n/(a.size+b.size-n);
  }));
}
const round = x => Math.round(x*10000)/10000;
const rows=read('holdout.tsv').trim().split(/\r?\n/).slice(1).map(line=>{
  const [id,gold,utterance]=line.split('\t'), s=normalize(utterance);
  assert(!train.includes(s));
  const r=rank(utterance);
  return {id,gold,utterance,nearestJaccard:round(match(s)),rules:baseline(s),
    svm:r.top, policy:r.action, gap:round(r.gap), fallback:r.sparse};
});
assert.equal(rows.length,72);
assert.equal(new Set(rows.map(r=>r.id)).size,72);
assert.equal(new Set(rows.map(r=>normalize(r.utterance))).size,72);
for(const name of labels)assert.equal(rows.filter(r=>r.gold===name).length,12);
const metrics = col => {
  const cm=labels.map(g=>[...labels,'invalid'].map(p=>rows.filter(r=>r.gold===g&&r[col]===p).length));
  assert.equal(cm.flat().reduce((a,x)=>a+x,0),rows.length);
  const matched=rows.filter(r=>r[col]===r.gold).length;
  const f1=cm.map((r,i)=>2*r[i]/(12+cm.reduce((s,v)=>s+v[i],0)));
  return {matched,accuracy:round(matched/rows.length),macroF1:round(f1.reduce((s,n)=>s+n,0)/labels.length),confusion:cm,
    wrong:rows.filter(r=>r[col]!==r.gold).map(r=>r.id)};
};
const columns = ['rules','svm','policy'];
for(const order of [0,3]){
  const file='results/qwen-'+order+'.jsonl';
  if(fs.existsSync(path.join(__dirname,file))&&fs.existsSync(path.join(__dirname,'results/qwen-'+order+'.json'))){
    const q = new Map(read(file).trim().split(/\r?\n/).map(v=>{const d=JSON.parse(v);return [d.id,d.prediction];}));
    assert.equal(q.size,rows.length);
    const key='qwen'+order;
    rows.forEach(r=>{assert(q.has(r.id));r[key]=q.get(r.id);});
    columns.push(key);
  }
}
const stats={n:rows.length,labels,confusionColumns:[...labels,'invalid'],modelSha256:fit.modelSha256,holdoutSha256:sha(read('holdout.tsv')),
  maxTrainPairJaccard:Math.max(...rows.map(r=>r.nearestJaccard)),fallbackCount:rows.filter(r=>r.fallback).length,
  changedByFallback:rows.filter(r=>r.svm!==r.policy).length,
  ...Object.fromEntries(columns.map(col=>[col,metrics(col)]))};
if(columns.includes('qwen3')) stats.qwenDisagreement=rows.filter(r=>r.qwen0!==r.qwen3).length;
for (const key of columns.filter(col=>col!=='policy')) {
  stats[key].onlyPolicy=rows.filter(r=>r.gold===r.policy&&r.gold!==r[key]).length;
  stats[key].onlyOther=rows.filter(r=>r.gold!==r.policy&&r.gold===r[key]).length;
}
const results={'metrics.json':JSON.stringify(stats,null,2)+'\n',
  'routes.tsv':[Object.keys(rows[0]).join('\t'),...rows.map(r=>Object.values(r).join('\t'))].join('\n')+'\n'};
for(const [name,v] of Object.entries(results)) {
  if(process.argv.includes('--save')) {
    fs.mkdirSync(path.join(__dirname,'results'),{recursive:true});
    fs.writeFileSync(path.join(__dirname,'results',name),v);
  } else assert.equal(read('results/'+name),v,'Run --save only to establish a new baseline.');
}
console.log('Held-out synthetic items',stats.n,'Max bigram Jaccard',stats.maxTrainPairJaccard,'Fallbacks',stats.fallbackCount,'changed',stats.changedByFallback);
for(const col of columns)console.log(col,stats[col].matched,stats[col].macroF1,stats[col].wrong.join(' '));
if('qwenDisagreement'in stats)console.log('Qwen order disagreement',stats.qwenDisagreement);
