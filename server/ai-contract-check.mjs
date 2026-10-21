// Isolated source contracts: imports are replaced by in-memory doubles.
// Never imports db.mjs, reads .env, or performs DNS / HTTPS / paid API calls.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {isIP} from 'node:net';
import {EventEmitter} from 'node:events';
import vm from 'node:vm';

const source=name=>readFileSync(new URL('./src/'+name,import.meta.url),'utf8').replace(/^import .*;\r?\n/gm,'').replace(/^export /gm,'');
const safeSource=source('safe-ai-fetch.mjs'),aiSource=source('openai.mjs');
const fixture=()=>({headline:'重点',summary:'概览',pattern:'格局',climate:'气候',life_topics:Array.from({length:3},()=>({title:'标题',reading:'第一段\n第二段',supporting_case:'支持',constraining_case:'限制',practical_question:'问题'})),decade_context:'大运',cautions:['边界一','边界二']});
const settings=new Map([['ai_provider','compatible'],['ai_key_compatible','fake-contract-key'],['ai_model','mock-model'],['ai_base_url','https://mock.example/v1']]);
let reply=()=>({ok:true,status:200,text:async()=>JSON.stringify({choices:[{message:{content:JSON.stringify(fixture())}}]})});
const calls=[];
const api=vm.createContext({console,URL,process:{env:{}},AbortController,setTimeout,clearTimeout,setting:(k,f)=>settings.get(k)??f,decryptSecret:x=>x,attachEditorialReference:x=>x,safeAiFetch:async(url,options)=>{calls.push({url,options});return reply(url,options);}});
vm.runInContext(aiSource,api);
const valid=value=>{api.testValue=value;return vm.runInContext('validateAnalysis(testValue)',api);};
assert.equal(valid(fixture()).headline,'重点');
const invalid=[null,[],{}, {...fixture(),unknown:'field'}, {...fixture(),summary:'   '},{...fixture(),headline:'x'.repeat(30001)},{...fixture(),life_topics:[]},{...fixture(),cautions:['only one']}];
const missingTopic=fixture();delete missingTopic.life_topics[0].reading;invalid.push(missingTopic);
const extraTopic=fixture();extraTopic.life_topics[0].unknown=true;invalid.push(extraTopic);
const excessive=fixture();for(const key of ['headline','summary','pattern','climate','decade_context'])excessive[key]='x'.repeat(30000);excessive.life_topics[0].reading='x'.repeat(30000);invalid.push(excessive);
for(const value of invalid)assert.throws(()=>valid(value),error=>error.status===502);
await vm.runInContext('generateAiAnalysis({birthData:{},chartSnapshot:{}})',api);
assert.equal(calls.at(-1).url,'https://mock.example/v1/chat/completions');
assert.equal(calls.at(-1).options.headers.Authorization,'Bearer fake-contract-key');
assert.equal(JSON.parse(calls.at(-1).options.body).response_format.type,'json_object');
const responseCases={
 openai:{id:'mock-response',status:'completed',output:[{content:[{type:'output_text',text:JSON.stringify(fixture())}]}]},
 anthropic:{id:'mock-response',stop_reason:'end_turn',content:[{type:'text',text:JSON.stringify(fixture())}]},
 gemini:{responseId:'mock-response',candidates:[{finishReason:'STOP',content:{parts:[{text:JSON.stringify(fixture())}]}}]},
 compatible:{id:'mock-response',choices:[{finish_reason:'stop',message:{content:JSON.stringify(fixture())}}]}
};
for(const [provider,response]of Object.entries(responseCases)){
 settings.set('ai_provider',provider);settings.set('ai_key_'+provider,'fake-contract-key');
 reply=()=>({ok:true,status:200,text:async()=>JSON.stringify(response)});
 const result=await vm.runInContext('generateAiAnalysis({chartSnapshot:{}})',api),last=calls.at(-1),payload=JSON.parse(last.options.body);
 assert.equal(result.provider,provider);assert.equal(result.responseId,'mock-response');assert.equal(result.analysis.headline,'重点');
 if(provider==='openai'){assert.equal(payload.store,false);assert.equal(payload.text.format.strict,true);assert.equal(payload.text.format.type,'json_schema');}
 if(provider==='anthropic'){assert.equal(last.options.headers['anthropic-version'],'2023-06-01');assert.match(payload.system,/JSON Schema/);}
 if(provider==='gemini'){assert.equal(last.options.headers['x-goog-api-key'],'fake-contract-key');assert.equal(payload.generationConfig.responseMimeType,'application/json');assert.equal(new URL(last.url).search,'');}
 if(provider==='compatible')assert.equal(payload.messages[0].role,'system');
}
settings.set('ai_provider','compatible');
for(const [provider,response]of Object.entries(responseCases)){
 const truncated=structuredClone(response);
 if(provider==='openai')truncated.status='incomplete';
 if(provider==='anthropic')truncated.stop_reason='max_tokens';
 if(provider==='gemini')truncated.candidates[0].finishReason='MAX_TOKENS';
 if(provider==='compatible')truncated.choices[0].finish_reason='length';
 settings.set('ai_provider',provider);reply=()=>({ok:true,status:200,text:async()=>JSON.stringify(truncated)});
 await assert.rejects(vm.runInContext('generateAiAnalysis({})',api),e=>e.status===502);
}
settings.set('ai_provider','compatible');
for(const status of [401,402,403,404,429,500]){
 reply=()=>({ok:false,status,text:async()=>JSON.stringify({error:{message:'SECRET-UPSTREAM-DETAIL'}})});
 await assert.rejects(vm.runInContext('generateAiAnalysis({})',api),e=>e.status===502&&!e.message.includes('SECRET'));
}
reply=()=>{const e=new Error('abort');e.name='AbortError';throw e;};
await assert.rejects(vm.runInContext('generateAiAnalysis({})',api),e=>e.status===504);
reply=()=>({ok:true,status:200,text:async()=>JSON.stringify({choices:[{message:{content:'not json'}}]})});
await assert.rejects(vm.runInContext('generateAiAnalysis({})',api),e=>e.status===502);
reply=()=>({ok:true,status:200,text:async()=>JSON.stringify({choices:[{message:{content:JSON.stringify({...fixture(),summary:''})}}]})});
await assert.rejects(vm.runInContext('generateAiAnalysis({})',api),e=>e.status===502);

function transport({dns=async()=>[{address:'8.8.8.8',family:4}],status=200,chunks=[Buffer.from('{}')],redirect=false,bodyError=false}={}){
 let requestCount=0,requestOptions,pinned,req,res;
 const environment={NODE_ENV:'production'};
 const request=(url,options,cb)=>{
  requestCount++;requestOptions=options;req=new EventEmitter();req.destroyed=false;
  req.destroy=()=>{req.destroyed=true;};req.setTimeout=()=>{};req.write=()=>{};
  req.end=()=>{queueMicrotask(()=>{res=new EventEmitter();res.statusCode=status;res.resume=()=>{};res.destroy=()=>{res.destroyed=true;};cb(res);if(redirect)return;if(bodyError){res.emit('error',new Error('private cause'));return;}for(const chunk of chunks)res.emit('data',chunk);res.emit('end');});};
  options.lookup(url.hostname,{all:true},(error,addresses)=>{assert.ifError(error);pinned=addresses;});return req;
 };
 const context=vm.createContext({URL,Buffer,process:{env:environment},isIP,lookup:dns,request});vm.runInContext(safeSource,context);
 return {context,environment,get requestCount(){return requestCount;},get pinned(){return pinned;},get req(){return req;},get res(){return res;},get requestOptions(){return requestOptions;},run:(url,options={})=>{context.testUrl=url;context.testOptions=options;return vm.runInContext('safeAiFetch(testUrl,testOptions)',context);}};
}
const t=transport();
for(const address of ['127.0.0.1','10.1.2.3','169.254.169.254','100.64.1.2','192.168.1.1','172.16.0.1','::1','fe80::1','fd00::1','::ffff:127.0.0.1','2001:db8::1','2002:7f00:1::']){
 t.context.address=address;assert.equal(vm.runInContext('isPublicAddress(address)',t.context),false,address);
}
for(const url of ['http://api.openai.com','https://api.openai.com:8443','https://secret@api.openai.com','https://api.openai.com#x','https://api.openai.com?key=x','https://127.0.0.1','https://unapproved.example'])await assert.rejects(t.run(url));
const result=await t.run('https://api.openai.com/v1/responses');assert.equal(await result.text(),'{}');assert.equal(result.status,200);assert.equal(t.requestCount,1);assert.equal(t.pinned[0].address,'8.8.8.8');assert.equal(t.requestOptions.agent,false);
const mixed=transport({dns:async()=>[{address:'8.8.8.8',family:4},{address:'127.0.0.1',family:4}]});await assert.rejects(mixed.run('https://api.openai.com'));assert.equal(mixed.requestCount,0);
const large=transport({chunks:[Buffer.alloc(2_000_001)]});await assert.rejects(large.run('https://api.openai.com'),/过大/);assert.equal(large.req.destroyed,true);
const redir=transport({status:302,redirect:true});await assert.rejects(redir.run('https://api.openai.com'),/重定向/);assert.equal(redir.requestCount,1);
const broken=transport({bodyError:true});await assert.rejects(broken.run('https://api.openai.com'),/读取/);
const controller=new AbortController();controller.abort();const aborted=transport();await assert.rejects(aborted.run('https://api.openai.com',{signal:controller.signal}),e=>e.name==='AbortError');assert.equal(aborted.requestCount,0);

// Reproduce cancellation while DNS is unresolved without touching actual DNS.
let finishDns;const slow=transport({dns:()=>new Promise(resolve=>{finishDns=resolve;})}),duringDns=new AbortController();let settled=false;
const pending=slow.run('https://api.openai.com',{signal:duringDns.signal}).catch(e=>{settled=true;assert.equal(e.name,'AbortError');});
duringDns.abort();await new Promise(resolve=>setTimeout(resolve,20));
const dnsAbortImmediate=settled;finishDns([{address:'8.8.8.8',family:4}]);await pending;
assert.equal(dnsAbortImmediate,true,'abort must reject while DNS lookup is unresolved');
assert.equal(slow.requestCount,0,'late DNS response after abort must never create HTTPS request');
assert.equal(redir.req.destroyed,true,'redirect rejection must close its socket');
console.log('PASS: analysis fields / limits / unknown fields, all four provider payloads, sanitized errors, timeout mapping, public address checks, production allowlist, DNS pinning, mixed-DNS rejection, size cap, redirect socket cleanup, pre-abort and DNS-stage abort');
