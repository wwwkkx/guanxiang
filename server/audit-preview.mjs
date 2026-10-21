// Disposable local browser fixture. Never opens .env or the user's database.
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {DatabaseSync} from 'node:sqlite';
const dir=mkdtempSync(join(tmpdir(),'gx-browser-audit-')),origin='http://127.0.0.1:18790';
const child=spawn(process.execPath,['src/server.mjs'],{stdio:['ignore','pipe','pipe'],env:{...process.env,ENV_FILE:join(dir,'unused.env'),DATABASE_PATH:join(dir,'test.sqlite'),PID_FILE:join(dir,'server.pid'),NODE_ENV:'development',HOST:'127.0.0.1',PORT:'18790',PUBLIC_APP_URL:origin,ALLOWED_ORIGIN:origin,EMAIL_VERIFICATION_REQUIRED:'false',ADMIN_TOKEN:'disposable-audit-admin-32-characters',JOURNAL_ENCRYPTION_KEY:'disposable-audit-journal-32-characters',OPENAI_API_KEY:'',MAIL_API_KEY:'',MAIL_FROM:''}});
child.stderr.on('data',data=>process.stderr.write(data));
await new Promise((resolve,reject)=>{const timer=setTimeout(()=>reject(Error('Fixture startup timeout')),15000);child.stdout.once('data',()=>{clearTimeout(timer);resolve();});child.once('exit',()=>{clearTimeout(timer);reject(Error('Fixture stopped'));});});
const post=async(path,body,cookie='')=>{const r=await fetch(origin+path,{method:'POST',headers:{'Content-Type':'application/json',Cookie:cookie},body:JSON.stringify(body)});if(!r.ok)throw Error('Fixture request failed: '+r.status);return {data:await r.json(),cookie:r.headers.get('set-cookie')?.split(';')[0]};};
try{
 const credentials={email:'audit@example.test',password:'Audit-only-password-123'};
 await post('/api/users/register',credentials);const login=await post('/api/users/login',credentials);
 const birth={date:'2000-11-16',time:'04:30',gender:'1',lat:39.9,lon:116.4,timezone:'Asia/Shanghai',place:'北京（合成测试）'};
 await post('/api/birth-profiles',{name:'审查样本',birth},login.cookie);
 const db=new DatabaseSync(join(dir,'test.sqlite'));
 const report={headline:'合成测试报告：检查历史读取',summary:'这是一份软件测试夹具，不是实际 AI 解读。',pattern:'历史格局样本',climate:'历史调候样本',life_topics:Array.from({length:3},(_,i)=>({title:'主题'+i,reading:'第一段测试内容。\n第二段测试内容。',supporting_case:'测试支持',constraining_case:'测试约束',practical_question:'测试问题'})),decade_context:'测试时段',cautions:['仅为测试数据','未发起付费请求']};
 db.prepare("INSERT INTO analyses(id,user_id,birth_json,chart_json,ai_json,model,status) VALUES(?,?,?,?,?,?,'completed')").run('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',login.data.user.id,JSON.stringify(birth),JSON.stringify({selectedPeriod:{date:'2026-09-16',time:'12:00',timezone:'Asia/Shanghai'}}),JSON.stringify(report),'fixture-no-ai');db.close();
 console.log('Isolated preview ready at '+origin+'; synthetic account audit@example.test / Audit-only-password-123');
}catch(error){child.kill();throw error;}
for(const signal of ['SIGINT','SIGTERM'])process.on(signal,()=>{child.kill();process.exit();});
child.on('exit',code=>process.exit(code||0));
