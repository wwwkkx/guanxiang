import './env.mjs';
import { accounts } from './accounts.mjs';
import {userRights} from './user-rights.mjs';
import {LEGAL_VERSION,hasLegalConsent,legalPublicConfig,legalPage} from './legal.mjs';
import {notFoundPage} from './not-found.mjs';
import {editorialDelivery} from './editorial-delivery.mjs';
import { birthProfiles } from './birth-profiles.mjs';
import { lifeJournal } from './life-journal.mjs';
import http from 'node:http';

import { readFileSync, existsSync, statSync, writeFileSync, unlinkSync, realpathSync } from 'node:fs';
import { resolve, extname, sep, dirname } from 'node:path';
import { randomUUID, timingSafeEqual } from 'node:crypto';
import { isIP } from 'node:net';
import { db, setting, setSetting, audit, cleanup } from './db.mjs';
import { currentUser } from './auth.mjs';
import { generateAiAnalysis, testAiConnection, PROVIDERS, currentAiConfig } from './openai.mjs';
import { encryptSecret, decryptSecret, secretHint } from './secrets.mjs';
import { validateAnalysisInput } from './validation.mjs';
import { validAiUrl } from './safe-ai-fetch.mjs';

const host=process.env.HOST||'127.0.0.1',port=Number(process.env.PORT||8787),webRoot=resolve(process.env.FRONTEND_DIR||'../web/dist'),adminRoot=resolve('public');
const allowedOrigin=process.env.ALLOWED_ORIGIN||(process.env.PUBLIC_APP_URL?new URL(process.env.PUBLIC_APP_URL).origin:`http://${host}:${port}`),limits=new Map();
const pidPath=resolve(process.env.PID_FILE||resolve(dirname(resolve(process.env.DATABASE_PATH||'data/guanxiang.sqlite')),'server.pid'));
const json=(res,status,data)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data))};
const notFound=(res,method)=>{res.writeHead(404,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(method==='HEAD'?undefined:notFoundPage());return true;};
const body=req=>new Promise((resolveBody,reject)=>{
  const tooLarge=()=>Object.assign(Error('请求内容过大，最多200KB'),{status:413});
  if(Number(req.headers['content-length'])>200000){req.resume();reject(tooLarge());return;}
  let chunks=[],size=0,failed=false;
  req.on('data',chunk=>{if(failed)return;size+=chunk.length;if(size>200000){failed=true;chunks=[];reject(tooLarge());return;}chunks.push(chunk);});
  req.on('end',()=>{if(failed)return;try{const raw=Buffer.concat(chunks).toString('utf8'),value=raw?JSON.parse(raw):{};if(!value||typeof value!=='object'||Array.isArray(value))throw Error();resolveBody(value);}catch{reject(Object.assign(Error('请求必须是有效 JSON 对象'),{status:400}));}});
  req.on('error',()=>reject(Object.assign(Error('读取请求失败'),{status:400})));
  req.on('aborted',()=>reject(Object.assign(Error('请求已中断'),{status:400})));
});
function clientAddress(req){
  const remote=req.socket.remoteAddress||'local',forwarded=req.headers?.['x-real-ip'];
  // Only an explicitly trusted local reverse proxy may supply the client IP.
  return process.env.TRUST_PROXY_LOOPBACK==='true'&&['127.0.0.1','::1','::ffff:127.0.0.1'].includes(remote)&&typeof forwarded==='string'&&isIP(forwarded)?forwarded:remote;
}
function rate(req,key,max=20,windowMs=60_000){const id=key.startsWith('ai:')?key:clientAddress(req)+':'+key,now=Date.now();let x=limits.get(id);if(!x||now>=x.expires)x={expires:now+windowMs,count:0};x.count++;limits.set(id,x);return x.count<=max}
setInterval(()=>{const now=Date.now();for(const [key,x] of limits)if(x.expires<=now)limits.delete(key);},60000).unref();


function admin(req){const token=Buffer.from((req.headers.authorization||'').replace(/^Bearer\s+/i,'')),expected=Buffer.from(process.env.ADMIN_TOKEN||'');return expected.length>=16&&token.length===expected.length&&timingSafeEqual(token,expected)}

function serve(res,file,root,method='GET'){
  if(file.split(/[\\/]/).some(part=>part.startsWith('.')))return false;
  const full=resolve(root,file.replace(/^\/+/,''));
  if(full!==root&&!full.startsWith(root+sep)||!existsSync(full)||!statSync(full).isFile())return false;
  const real=realpathSync(full),realRoot=realpathSync(root);if(!real.startsWith(realRoot+sep))return false;
  const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.txt':'text/plain; charset=utf-8'};
  const type=types[extname(full).toLowerCase()];if(!type)return false;
  res.setHeader('Cache-Control','no-cache');res.writeHead(200,{'Content-Type':type});res.end(method==='HEAD'?undefined:readFileSync(full));return true;
}

db.prepare("UPDATE analyses SET status='failed',error='服务重启导致生成中断，请重新生成' WHERE status='pending'").run();
cleanup();setInterval(cleanup,6*60*60*1000).unref();
const server=http.createServer({requestTimeout:30000,headersTimeout:15000,maxHeaderSize:16384},async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');res.setHeader('X-Frame-Options','DENY');res.setHeader('Referrer-Policy','no-referrer');
  if(req.headers.origin){if(req.headers.origin!==allowedOrigin)return json(res,403,{error:'不允许的来源'});res.setHeader('Access-Control-Allow-Origin',allowedOrigin);res.setHeader('Vary','Origin')}
  if(req.method==='OPTIONS'){res.writeHead(204,{'Access-Control-Allow-Methods':'GET,POST,PUT,PATCH,DELETE,OPTIONS','Access-Control-Allow-Headers':'Authorization,Content-Type'});return res.end()}
  try{
    let path;try{path=decodeURIComponent(new URL(req.url,`http://${req.headers.host||'localhost'}`).pathname);}catch{return json(res,400,{error:'请求地址无效'});}
    if(['POST','PUT','PATCH'].includes(req.method)&&req.headers['content-type']?.split(';')[0].trim().toLowerCase()!=='application/json')return json(res,415,{error:'请使用 JSON 请求'});
    if(!['GET','HEAD','OPTIONS'].includes(req.method)&&req.headers['sec-fetch-site']==='cross-site')return json(res,403,{error:'不允许跨站操作'});
    // Authoring sources stay on the server. Readers receive only whitelisted
    // safe entries through the bounded module endpoint, never the whole corpus.
    if(path.split(/[\\/]+/).some(part=>part.toLowerCase()==='editorial-copy.js'))return notFound(res,req.method);
    if(await editorialDelivery(req,res,path,{json,rate}))return;
    if(await accounts(req,res,path,{json,body,rate}))return;
    if(await userRights(req,res,path,{json,body,rate}))return;
    if(await birthProfiles(req,res,path,{json,body,rate}))return;
    if(await lifeJournal(req,res,path,{json,body,rate}))return;
    if(path==='/api/legal/config'&&req.method==='GET'){let ai={};try{ai=currentAiConfig();}catch{}return json(res,200,legalPublicConfig(ai));}
    if(path==='/api/health'&&req.method==='GET'){try{const c=currentAiConfig();return json(res,200,{ok:true,aiConfigured:!!c.apiKey,aiEnabled:setting('ai_enabled')==='true',provider:c.provider,model:c.model});}catch{return json(res,200,{ok:true,aiConfigured:false,aiEnabled:false,configurationWarning:'AI 配置需要管理员检查'});}}
    const user=currentUser(req);
    if(path==='/api/analyses'&&req.method==='POST'){
      if(!user)return json(res,401,{error:'请先登录'});
      if(!hasLegalConsent(user))return json(res,428,{error:'请先到账号中心同意最新隐私政策与用户服务协议'});
      const submitted=await body(req);if(submitted.aiConsent!==true||submitted.legalVersion!==LEGAL_VERSION)return json(res,428,{error:'生成前须另行主动同意将本次命盘与问题发送给 AI 服务商'});
      if(setting('ai_enabled')!=='true'||!currentAiConfig().apiKey)return json(res,503,{error:'AI 解读暂未开放'});
      if(!rate(req,`ai:${user.id}`,5,60*60_000))return json(res,429,{error:'本小时 AI 解读次数已达上限'});
      const x=validateAnalysisInput(submitted);if(db.prepare("SELECT id FROM analyses WHERE user_id=? AND status='pending'").get(user.id))return json(res,409,{error:'已有一份解读正在生成，请稍候'});const id=randomUUID(),provider=currentAiConfig().provider;
      db.prepare("INSERT INTO analyses(id,user_id,birth_json,chart_json,status,ai_consent_at,legal_version,ai_provider) VALUES(?,?,?,?, 'pending',CURRENT_TIMESTAMP,?,?)").run(id,user.id,JSON.stringify(x.birthData),JSON.stringify(x.chartSnapshot),LEGAL_VERSION,provider);
      try{const ai=await generateAiAnalysis({birthData:x.birthData,chartSnapshot:x.chartSnapshot,requestedFocus:x.requestedFocus});db.prepare("UPDATE analyses SET ai_json=?,model=?,status='completed',completed_at=CURRENT_TIMESTAMP WHERE id=?").run(JSON.stringify(ai.analysis),ai.model,id);audit(`user:${user.id}`,'ai_analysis',`analysis:${id}`);return json(res,201,{id,status:'completed',model:ai.model,analysis:ai.analysis})}catch(e){db.prepare("UPDATE analyses SET status='failed',error=?,completed_at=CURRENT_TIMESTAMP WHERE id=?").run(String(e.message).slice(0,500),id);throw e}
    }
    if(path==='/api/analyses'&&req.method==='GET'){if(!user)return json(res,401,{error:'请先登录'});const rows=db.prepare('SELECT id,status,model,created_at,completed_at FROM analyses WHERE user_id=? ORDER BY created_at DESC LIMIT 50').all(user.id);return json(res,200,{items:rows})}
    const analysisId=path.match(/^\/api\/analyses\/([0-9a-f-]+)$/i)?.[1];
    if(analysisId&&req.method==='GET'){if(!user)return json(res,401,{error:'请先登录'});const row=db.prepare('SELECT * FROM analyses WHERE id=? AND user_id=?').get(analysisId,user.id);return row?json(res,200,{id:row.id,status:row.status,model:row.model,error:row.error,created_at:row.created_at,completed_at:row.completed_at,birth:JSON.parse(row.birth_json),chart:JSON.parse(row.chart_json),analysis:row.ai_json?JSON.parse(row.ai_json):null}):json(res,404,{error:'记录不存在'})}
    if(analysisId&&req.method==='DELETE'){if(!user)return json(res,401,{error:'请先登录'});const row=db.prepare('SELECT status FROM analyses WHERE id=? AND user_id=?').get(analysisId,user.id);if(!row)return json(res,404,{error:'记录不存在'});if(row.status==='pending')return json(res,409,{error:'报告正在生成，请完成后再删除'});db.prepare('DELETE FROM analyses WHERE id=? AND user_id=?').run(analysisId,user.id);return json(res,200,{ok:true})}
    if(path==='/api/admin/overview'&&req.method==='GET'){
      if(!admin(req))return json(res,401,{error:'管理员凭证无效'});
      const provider=setting('ai_provider','openai'),stored=setting(`ai_key_${provider}`,''),envKey=provider==='openai'&&setting('ai_key_disabled_openai')!=='true'?(process.env.OPENAI_API_KEY||''):'';
      let keyHint='';try{keyHint=secretHint(stored?decryptSecret(stored):envKey)}catch{keyHint='需要重新填写'}
      const catalog=Object.fromEntries(Object.entries(PROVIDERS).map(([id,p])=>[id,{label:p.label,models:p.models,baseUrl:p.baseUrl}]));
      return json(res,200,{counts:{users:db.prepare('SELECT count(*) n FROM users').get().n,analyses:db.prepare('SELECT count(*) n FROM analyses').get().n,completed:db.prepare("SELECT count(*) n FROM analyses WHERE status='completed'").get().n},settings:{aiEnabled:setting('ai_enabled'),provider,savedModels:Object.fromEntries(Object.keys(PROVIDERS).map(id=>[id,setting('ai_model_'+id,id===provider?setting('ai_model'):PROVIDERS[id].models[0]||'')])),model:setting('ai_model',PROVIDERS[provider]?.models?.[0]||''),baseUrl:provider==='compatible'?setting('ai_base_url',''):(PROVIDERS[provider]?.baseUrl||''),apiKeyConfigured:!!(stored||envKey),apiKeyHint:keyHint,configuredProviders:Object.fromEntries(Object.keys(PROVIDERS).map(id=>[id,!!(setting(`ai_key_${id}`,'')||(id==='openai'&&setting('ai_key_disabled_openai')!=='true'&&process.env.OPENAI_API_KEY))])),retentionDays:setting('retention_days')},catalog,users:db.prepare('SELECT id,email,display_name,status,created_at FROM users ORDER BY created_at DESC LIMIT 100').all(),analyses:db.prepare('SELECT id,user_id,status,model,error,created_at FROM analyses ORDER BY created_at DESC LIMIT 100').all()})
    }
    if(path==='/api/admin/settings'&&req.method==='PATCH'){
      if(!admin(req))return json(res,401,{error:'管理员凭证无效'});const x=await body(req);
      const selectedProvider=x.provider||setting('ai_provider','openai'),updates=[];
      const bad=message=>json(res,400,{error:message});
      for(const field of ['provider','model','baseUrl','apiKey'])if(x[field]!=null&&typeof x[field]!=='string')return bad(field+' 必须填写文本');
      if(x.clearApiKey!=null&&typeof x.clearApiKey!=='boolean')return bad('清除密钥选项无效');
      if(!Object.hasOwn(PROVIDERS,selectedProvider))return bad('不支持的 AI 服务商');
      if(x.aiEnabled!=null){if(typeof x.aiEnabled!=='boolean')return bad('调用状态无效');updates.push(['ai_enabled',String(x.aiEnabled)])}
      if(x.provider!=null&&x.clearApiKey!==true)updates.push(['ai_provider',selectedProvider]);
      if(x.provider!=null&&x.model==null&&x.clearApiKey!==true)updates.push(['ai_model',setting('ai_model_'+selectedProvider,PROVIDERS[selectedProvider].models[0]||'')]);
      if(x.model!=null){const model=String(x.model).trim();if(!/^[\w.:/-]{1,120}$/.test(model))return bad('模型 ID 格式不正确');updates.push(['ai_model',model],['ai_model_'+selectedProvider,model])}
      if(x.baseUrl!=null&&selectedProvider==='compatible'){const baseUrl=String(x.baseUrl).trim().replace(/\/$/,'');if(!validAiUrl(baseUrl))return bad('兼容接口须为公网 HTTPS 地址；生产环境自定义域名须加入 AI_COMPATIBLE_HOSTS');updates.push(['ai_base_url',baseUrl])}
      if(x.apiKey!=null&&String(x.apiKey).trim()){const key=String(x.apiKey).trim();if(key.length<8||key.length>500||/[\r\n]/.test(key))return bad('API Key 格式不正确');updates.push(['ai_key_'+selectedProvider,encryptSecret(key)])}
      if(x.clearApiKey===true)updates.push(['ai_key_'+selectedProvider,''],['ai_key_disabled_'+selectedProvider,'true']);
      else if(x.apiKey&&String(x.apiKey).trim())updates.push(['ai_key_disabled_'+selectedProvider,'false']);
      if(x.retentionDays!=null){const days=Number(x.retentionDays);if(!Number.isInteger(days)||days<1||days>3650)return bad('保存天数必须是 1 到 3650 的整数');updates.push(['retention_days',days])}
      db.exec('BEGIN IMMEDIATE');
      try{for(const [key,value] of updates)setSetting(key,value);audit('admin','settings_update','ai:'+selectedProvider);db.exec('COMMIT')}catch(error){db.exec('ROLLBACK');throw error}
      return json(res,200,{ok:true})
    }
    if(path==='/api/admin/ai/test'&&req.method==='POST'){if(!admin(req))return json(res,401,{error:'管理员凭证无效'});if(!rate(req,'admin-ai-test',10,10*60_000))return json(res,429,{error:'测试过于频繁，请稍后再试'});const result=await testAiConnection();audit('admin','ai_test',`ai:${result.provider}:${result.model}`);return json(res,200,result)}
    const statusMatch=path.match(/^\/api\/admin\/users\/(\d+)\/status$/);
    if(statusMatch&&req.method==='PATCH'){
      if(!admin(req))return json(res,401,{error:'管理员凭证无效'});
      const x=await body(req);if(!['active','disabled'].includes(x.status))return json(res,400,{error:'账号状态必须是 active 或 disabled'});
      if(!db.prepare('SELECT id FROM users WHERE id=?').get(statusMatch[1]))return json(res,404,{error:'账号不存在'});
      db.exec('BEGIN IMMEDIATE');try{db.prepare('UPDATE users SET status=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(x.status,statusMatch[1]);if(x.status==='disabled')db.prepare('DELETE FROM sessions WHERE user_id=?').run(statusMatch[1]);audit('admin','user_status',`user:${statusMatch[1]}:${x.status}`);db.exec('COMMIT');}catch(error){db.exec('ROLLBACK');throw error;}
      return json(res,200,{ok:true});
    }
    if(path.startsWith('/api/'))return json(res,404,{error:'接口不存在或请求方式不支持'});
    if(!['GET','HEAD'].includes(req.method))return json(res,405,{error:'不支持的请求方式'});
    if(path==='/privacy'||path==='/terms'){let ai={};try{ai=currentAiConfig();}catch{}res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});return res.end(req.method==='HEAD'?undefined:legalPage(path.slice(1),legalPublicConfig(ai)));}
    if(path==='/admin'||path==='/admin/')return serve(res,'admin.html',adminRoot,req.method)||notFound(res,req.method);
    const file=path==='/'?'index.html':path.slice(1);return serve(res,file,webRoot,req.method)||notFound(res,req.method);
  }catch(e){if(String(e.message).includes('UNIQUE constraint failed'))return json(res,409,{error:'该邮箱已注册'});console.error('Request failed:',e.code||e.name||'Error');const status=Number.isInteger(e.status)&&e.status>=400&&e.status<=599?e.status:500;return json(res,status,{error:status===500?'服务器暂时无法完成请求，请稍后重试':e.message||'请求失败'})}
});
server.listen(port,host,()=>{writeFileSync(pidPath,String(process.pid));console.log(`观象后台：http://${host}:${port}  管理页：http://${host}:${port}/admin`)});
function stop(){try{if(readFileSync(pidPath,'utf8').trim()===String(process.pid))unlinkSync(pidPath)}catch{}server.close(()=>process.exit(0));setTimeout(()=>process.exit(0),3000).unref()}
process.on('SIGINT',stop);process.on('SIGTERM',stop);
