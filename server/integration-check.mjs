import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const testDir=mkdtempSync(join(tmpdir(),'guanxiang-review-'));
const token='test-only-admin-token-32-characters';
const child=spawn(process.execPath,['src/server.mjs'],{env:{...process.env,ENV_FILE:join(testDir,'unused.env'),NODE_ENV:'development',HOST:'127.0.0.1',PORT:'18787',PUBLIC_APP_URL:'http://127.0.0.1:18787',ALLOWED_ORIGIN:'http://127.0.0.1:18787',ADMIN_TOKEN:token,DATABASE_PATH:join(testDir,'test.sqlite'),OPENAI_API_KEY:'',MAIL_API_KEY:'',MAIL_FROM:'',EMAIL_VERIFICATION_REQUIRED:'false'},stdio:'pipe'});
await new Promise((resolve,reject)=>{child.stdout.once('data',resolve);child.once('error',reject);child.once('exit',()=>reject(Error('Test server stopped')))});
const request=(path,method='GET',body,auth=true)=>fetch('http://127.0.0.1:18787'+path,{method,headers:{'Content-Type':'application/json',...(auth?{Authorization:'Bearer '+token}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
try{
 assert.equal((await request('/api/admin/overview','GET',undefined,false)).status,401);
 const before=await (await request('/api/admin/overview')).json();
 assert.equal((await request('/api/admin/settings','PATCH',{provider:'deepseek',model:'bad model name'})).status,400);
 const after=await (await request('/api/admin/overview')).json();
 assert.equal(after.settings.provider,before.settings.provider);
 assert.equal((await request('/api/admin/settings','PATCH',{retentionDays:0})).status,400);
 assert.equal((await request('/api/admin/settings','PATCH',null)).status,400);
 assert.equal((await request('/api/admin/settings','PATCH',{provider:'deepseek',model:'deepseek-flash',apiKey:'test-only-not-a-real-key'})).status,200);
 const configured=await (await request('/api/admin/overview')).text();
 assert.ok(!configured.includes('test-only-not-a-real-key'));
 assert.equal((await request('/admin')).status,200);
 assert.equal((await request('/')).status,200);
 assert.equal((await request('/api/analyses','POST',{} ,false)).status,401);
 console.log('PASS: admin authorization, atomic settings, validation, secret masking, pages, protected analysis');
}finally{child.kill();}
