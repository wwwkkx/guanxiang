import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const read=n=>readFileSync(new URL('../web/dist/'+n,import.meta.url),'utf8');
const journal=read('life-journal.js'),elements=new Map();
function node(id){
 if(!elements.has(id))elements.set(id,{value:'',textContent:'',html:'',set innerHTML(value){this.html=value;if(id==='#journal-profile')this.value='';},get innerHTML(){return this.html;}});
 return elements.get(id);
}
const context=vm.createContext({Date,console,$:node,bwEsc:String,window:{gxAccountState:{loggedIn:true,ready:true}}});
const run=source=>vm.runInContext(source,context);
run("let journalEntries=[],journalProfiles=[],journalEdit='',journalLoaded=false,journalEpoch=0,journalLoggedIn=window.gxAccountState.loggedIn;const journalStatus=t=>$('#journal-status').textContent=t;function journalList(){ $('#journal-result').textContent=''; }function journalAccountGate(){}");
for(const name of ['journalCancelEdit','journalClear'])run(journal.split(/\r?\n/).find(line=>line.startsWith('function '+name+'(')));
run(journal.split(/\r?\n/).find(line=>line.startsWith('function journalRequireAccount(')));
run(journal.slice(journal.indexOf('async function journalLoad()'),journal.indexOf('function journalList()')));
context.bwApi=async()=>({profiles:[{id:'test-profile',name:'测试',birth:{timezone:'America/New_York'}}]});
context.journalApi=async()=>({entries:[]});
await run('journalLoad()');
assert.equal(node('#journal-profile').value,'test-profile');
assert.equal(node('#journal-zone').value,'America/New_York','automatic single-profile selection sets timezone');
run("journalEdit='already-deleted';$('#journal-note').value='private';");
await run('journalLoad()');
assert.equal(run('journalEdit'),'','missing edited record does not keep a dead PUT ID');
assert.equal(node('#journal-note').value,'');
node('#journal-result').textContent='private comparison';
node('#journal-value').value='5';
run('journalClear()');
assert.equal(node('#journal-result').textContent,'');
assert.equal(node('#journal-profile').value,'');
assert.equal(node('#journal-value').value,'');
assert.equal(run('journalLoaded'),false);

let guestRequests=0;
context.bwApi=async()=>{guestRequests++;return {profiles:[]};};
context.journalApi=async()=>{guestRequests++;return {entries:[]};};
run('journalLoggedIn=false');
await run('journalLoad()');
assert.equal(guestRequests,0,'guest records show login guidance before making private API requests');
assert.match(node('#journal-status').textContent,/请先登录/);
run('journalLoggedIn=true');
context.journalApi=async()=>({entries:[]});

let finish;
context.bwApi=()=>new Promise(resolve=>{finish=resolve;});
const pending=run('journalLoad()');
run('journalClear()');
finish({profiles:[{id:'old-account',name:'must not reappear',birth:{timezone:'Asia/Shanghai'}}]});
await pending;
assert.equal(run('journalProfiles.length'),0,'session change invalidates late private-data responses');

const workbench=read('birth-workbench.js'),query=workbench.split(/\r?\n/).find(line=>line.startsWith(' const choose='));
let renders=0,notice='',queried;
context.chart=d=>{queried=d;return {p:[[0,0],[0,0],[0,0],[0,0]],localEc:{getDay:()=> '甲子',getTime:()=> '甲子'}};};context.bwRenderPeriods=()=>{renders++;};context.bwNotice=text=>{notice=text;};
run("let bwSelected={date:'2026-09-16',time:'12:00'},bwCurrent={d:{timezone:'Asia/Shanghai'}};const civil=bwSelected,d=bwCurrent.d;");
const appSource=read('app.js');
run(appSource.slice(appSource.indexOf('function normalizeBirthDate('),appSource.indexOf('function validateBirthField(')));
run(workbench.slice(workbench.indexOf('function bwChoosePeriod('),workbench.indexOf("window.addEventListener('gx-period-query'")));
run(query);
run("choose('', '12:00')");
assert.equal(renders,0);assert.match(notice,/完整日期/);
run("choose('2101-01-01', '12:00')");assert.equal(renders,0);
run("choose('2026-09-17', '12:00')");assert.equal(renders,1);
assert.equal(queried.date,'2026-09-17');assert.equal(queried.time,'12:00');
assert.equal(queried.timezone,'Asia/Shanghai','shared query keeps the birth timezone');
run("choose('２０２６年９月１７日', '１６：４５')");assert.equal(renders,2);
assert.equal(queried.date,'2026-09-17');assert.equal(queried.time,'16:45','query uses the same pasted Chinese date/time normalization as the birth form');
run("choose('2026-02-30', '12:00')");assert.equal(renders,2,'impossible dates do not reach the renderer');
assert.match(workbench,/id="bw-flow-date" type="text" inputmode="numeric" required/);
assert.match(workbench,/id="bw-flow-time" type="text" inputmode="numeric" required/);

// Exercise the real selector handlers through the shared query, rather than
// testing a second implementation of date/month/year/hour selection.
const selectorButtons=new Map(),button=(selector,dataset)=>{const b={dataset};selectorButtons.set(selector,[b]);return b;};
context.$$=selector=>selectorButtons.get(selector)||[];
context.birthTerms=year=>Array.from({length:12},(_,month)=>({instant:Date.UTC(year,month,4,8,30)}));
run(read('birth-workbench-core.js').split(/\r?\n/).find(line=>line.startsWith('function birthCivilAt(')));
run("const terms=birthTerms(2026),birthSettings={days:true,hours:true},flow={p:[[0,0],[0,0],[0,0],[0,0]]};");
const runHandler=selector=>run(workbench.split(/\r?\n/).find(line=>line.includes("$$('"+selector+"')")));
const yearButton=button('[data-bw-year]',{bwYear:'2027'});runHandler('[data-bw-year]');yearButton.onclick();
assert.equal(queried.date,'2027-01-04');assert.equal(queried.time,'16:31','year jumps to one minute after its boundary in the birth timezone');
const monthButton=button('[data-bw-month]',{bwMonth:'8'});runHandler('[data-bw-month]');monthButton.onclick();
assert.equal(queried.date,'2026-09-04');assert.equal(queried.time,'16:31','month uses the selected term boundary');
context.bwGz=String;
const dayButton=button('[data-bw-day]',{bwDay:'2026-09-22'});runHandler('[data-bw-day]');dayButton.onclick();
assert.equal(queried.date,'2026-09-22');assert.equal(queried.time,'12:00','daily buttons query noon on their own date');
assert.match(node('#bw-days').innerHTML,/aria-label="2026年9月1日 · 甲子流日"/,'daily accessible names include the complete date');
const hourButton=button('[data-bw-hour]',{bwHour:'17:00'});runHandler('[data-bw-hour]');hourButton.onclick();
assert.equal(queried.date,'2026-09-16');assert.equal(queried.time,'17:00','hour buttons keep the date shown by that selector');

const exportSource=read('birth-workbench-export.js'),drawn=[],canvas={width:0,height:0,getContext:()=>({fillRect(){},drawImage(){},save(){},restore(){},beginPath(){},moveTo(){},arcTo(){},closePath(){},stroke(){},fill(){},clip(){},measureText(text){return {width:Array.from(String(text)).length*20};},fillText(text,x,y){drawn.push({text,x,y});}})};
const poster=vm.createContext({window:{},document:{documentElement:{dataset:{theme:'dark'}},createElement:()=>canvas},bwCurrent:{d:{name:'test'},ch:{p:[[0,0],[0,0],[0,0],[0,0]]}},
 chartStars:()=>Array.from({length:4},()=>Array.from({length:19},(_,i)=>({name:'star-'+i}))),birthTimeRule:()=>'',pillarNames:['年','月','日','时'],god:()=>'',G:['甲'],Z:['子'],H:[['甲']],GI:{甲:0},GE:['木'],ZE:['木'],calendarColors:{木:'#72d9af'},LunarUtil:{NAYIN:{甲子:''},getXunKong:()=>''},lifeStage:()=>'',classifyPattern:()=>({primary:'测试'}),birthParameters:()=>({}),bwSelected:null});
vm.runInContext(read('qr-code.js'),poster);vm.runInContext(read('share-artwork.js'),poster);
vm.runInContext(exportSource.slice(exportSource.indexOf('function bwExportCanvas('),exportSource.indexOf('async function bwUpdateExport(')),poster);
vm.runInContext('bwExportCanvas(false)',poster);
const lastStar=Math.max(...drawn.filter(x=>x.text.startsWith('star-')).map(x=>x.y)),footer=drawn.find(x=>x.text.startsWith('主格局'));
assert.ok(footer.y-lastStar>=72,'poster grows before stars can overlap its footer');
assert.ok(Math.max(...drawn.map(x=>x.y))<canvas.height,'all poster lines remain inside the image');
assert.ok(!drawn.some(x=>x.text.includes('test')),'the default full calendar does not draw the optional name');
console.log('PASS: guest preflight, private-state clearing, stale-response isolation, deleted-edit recovery, automatic timezone, shared query validation and year/month/day/hour mapping, variable-height poster');
