import {randomBytes,createHash} from 'node:crypto';
import {db,audit} from './db.mjs';
import {hashPassword,verifyPassword,createSession,currentUser,revokeSession,verificationRequired,sessionDays} from './auth.mjs';
import {LEGAL_VERSION,legalAccepted} from './legal.mjs';
const digest=t=>createHash('sha256').update(t).digest('hex');
const passwordOk=p=>typeof p==='string'&&p.length>=6&&p.length<=256;
const emailOf=x=>String(x||'').trim().toLowerCase();
const emailOk=e=>e.length<=160&&/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);
const base=()=>{const u=new URL(process.env.PUBLIC_APP_URL||'http://127.0.0.1:8787');if(u.protocol!=='https:'&&!['localhost','127.0.0.1'].includes(u.hostname))throw Error('PUBLIC_APP_URL必须使用HTTPS');return u.origin;};
const configured=()=>!!(process.env.MAIL_API_KEY&&process.env.MAIL_FROM&&process.env.PUBLIC_APP_URL);
const dummy=hashPassword(randomBytes(32).toString('hex'));
export function clearSessionCookie(res){cookie(res,'');}
function cookie(res,token){res.setHeader('Set-Cookie',`gx_session=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${token?86400*sessionDays():0}${base().startsWith('https:')?'; Secure':''}`);}
async function sendLink(user,purpose){
 if(!configured())throw Object.assign(Error('邮件服务尚未配置，请联系管理员配置发件服务后重试。'),{status:503});
 const token=randomBytes(32).toString('base64url'),hash=digest(token),now=Date.now();
 db.prepare('INSERT INTO email_tokens VALUES(?,?,?,?,?)').run(hash,user.id,purpose,now+(purpose==='verify'?86400000:1800000),now);
 const link=base()+'/account.html#'+new URLSearchParams({action:purpose,token}),subject=purpose==='verify'?'验证你的观象邮箱':'重置观象账号密码';
 try{const r=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.MAIL_API_KEY,'Content-Type':'application/json','Idempotency-Key':hash},signal:AbortSignal.timeout(15000),body:JSON.stringify({from:process.env.MAIL_FROM,to:[user.email],subject,text:`${subject}\n\n请打开链接并确认操作：\n${link}\n\n${purpose==='verify'?'24小时':'30分钟'}内有效，仅能使用一次。如果不是你发起的请求，请忽略。`})});if(!r.ok)throw Error('mail');}
 catch{db.prepare('DELETE FROM email_tokens WHERE token_hash=?').run(hash);throw Object.assign(Error('邮件暂时发送失败，请稍后重新发送。'),{status:502});}
 audit('user:'+user.id,'email_'+purpose+'_sent','user:'+user.id);
}
function consume(token,purpose,change){if(typeof token!=='string'||!/^[\w-]{43}$/.test(token))return false;db.exec('BEGIN IMMEDIATE');try{const row=db.prepare('SELECT t.*,u.status FROM email_tokens t JOIN users u ON u.id=t.user_id WHERE token_hash=? AND purpose=? AND expires_at>?').get(digest(token),purpose,Date.now());if(!row||row.status!=='active'){db.exec('ROLLBACK');return false;}change(row.user_id);db.prepare('DELETE FROM email_tokens WHERE user_id=? AND purpose=?').run(row.user_id,purpose);db.exec('COMMIT');return true;}catch(e){db.exec('ROLLBACK');throw e;}}
export async function accounts(req,res,path,{json,body,rate}){
 if(!path.startsWith('/api/users/'))return false;
 if(path==='/api/users/config'&&req.method==='GET'){json(res,200,{emailConfigured:configured(),verificationRequired:verificationRequired()});return true;}
 const routes=['register','login','logout','resend-verification','forgot-password','verify-email','reset-password','change-password','consent','change-email','confirm-email-change'];
 const action=path.slice('/api/users/'.length);if(!routes.includes(action)||req.method!=='POST')return false;
 if(req.headers['content-type']?.split(';')[0]!=='application/json'){json(res,415,{error:'请使用JSON请求'});return true;}
 if(!rate(req,'account:'+action,action==='login'?15:8,15*60000)){json(res,429,{error:'操作过于频繁，请15分钟后再试'});return true;}
 const x=await body(req),email=emailOf(x.email),reply=(s,v)=>{json(res,s,v);return true;};
 if(action==='logout'){revokeSession(req);cookie(res,'');return reply(200,{ok:true});}
 if(action==='verify-email'){const ok=consume(x.token,'verify',id=>{db.prepare('UPDATE users SET email_verified_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);});return reply(ok?200:400,ok?{ok:true,message:'邮箱已验证，请使用注册时设置的密码登录。'}:{error:'链接无效、已使用或已过期，请重新发送验证邮件。'});}
 if(action==='reset-password'){if(!passwordOk(x.password))return reply(400,{error:'密码至少需要6位'});const hash=hashPassword(x.password);const ok=consume(x.token,'reset',id=>{db.prepare('UPDATE users SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(hash,id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(id);});return reply(ok?200:400,ok?{ok:true,message:'密码已重置，所有设备已退出，请重新登录。'}:{error:'链接无效、已使用或已过期'});}
 if(action==='change-password'){const user=currentUser(req);if(!user)return reply(401,{error:'请先登录'});const row=db.prepare('SELECT * FROM users WHERE id=?').get(user.id);if(!passwordOk(x.password)||!verifyPassword(String(x.oldPassword||'').slice(0,257),row.password_hash))return reply(400,{error:'原密码错误或新密码不符合长度要求'});db.exec('BEGIN IMMEDIATE');try{db.prepare('UPDATE users SET password_hash=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(hashPassword(x.password),user.id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(user.id);db.prepare('DELETE FROM email_tokens WHERE user_id=?').run(user.id);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}cookie(res,'');return reply(200,{ok:true,message:'密码已更新，请重新登录。'});}
 if(action==='consent'){
  const active=currentUser(req);if(!active)return reply(401,{error:'请先登录'});
  if(!legalAccepted(x))return reply(400,{error:'请阅读并分别主动勾选最新隐私政策与用户服务协议'});
  db.prepare('UPDATE users SET legal_consent_version=?,legal_consent_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(LEGAL_VERSION,active.id);
  audit('user:'+active.id,'legal_consent',LEGAL_VERSION);return reply(200,{ok:true,version:LEGAL_VERSION});
 }
 if(action==='change-email'){
  const active=currentUser(req),newEmail=emailOf(x.newEmail);if(!active)return reply(401,{error:'请先登录'});
  if(!emailOk(newEmail)||newEmail===active.email||db.prepare('SELECT id FROM users WHERE email=?').get(newEmail))return reply(400,{error:'请填写未被使用的新邮箱'});
  if(!verifyPassword(String(x.password||'').slice(0,257),db.prepare('SELECT password_hash FROM users WHERE id=?').get(active.id).password_hash))return reply(403,{error:'当前密码不正确'});
  if(!verificationRequired()){
   db.exec('BEGIN IMMEDIATE');try{db.prepare('UPDATE users SET email=?,email_verified_at=NULL,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(newEmail,active.id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(active.id);db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
   cookie(res,'');return reply(200,{ok:true,message:'测试环境邮箱已更正。所有设备已退出，请用新邮箱重新登录。'});
  }
  if(!configured())return reply(503,{error:'邮件服务尚未配置，暂无法验证新邮箱'});
  const token=randomBytes(32).toString('base64url'),hash=digest(token),now=Date.now(),link=base()+'/account.html#'+new URLSearchParams({action:'confirm-email-change',token});
  db.prepare('DELETE FROM email_change_tokens WHERE user_id=?').run(active.id);
  db.prepare('INSERT INTO email_change_tokens VALUES(?,?,?,?,?)').run(hash,active.id,newEmail,now+1800000,now);
  try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+process.env.MAIL_API_KEY,'Content-Type':'application/json','Idempotency-Key':hash},signal:AbortSignal.timeout(15000),body:JSON.stringify({from:process.env.MAIL_FROM,to:[newEmail],subject:'确认观象账号的新邮箱',text:`请打开链接确认新邮箱：\n${link}\n\n30分钟内有效，仅可使用一次。如果不是你发起的请求，请忽略。`})});if(!response.ok)throw Error();}
  catch{db.prepare('DELETE FROM email_change_tokens WHERE token_hash=?').run(hash);return reply(502,{error:'确认邮件发送失败，请稍后重试'});}
  return reply(202,{ok:true,message:'确认链接已发送到新邮箱。点击链接后才会修改账号邮箱。'});
 }
 if(action==='confirm-email-change'){
  if(typeof x.token!=='string'||!/^[\w-]{43}$/.test(x.token))return reply(400,{error:'链接无效'});
  let changed=false;db.exec('BEGIN IMMEDIATE');try{const row=db.prepare('SELECT * FROM email_change_tokens WHERE token_hash=? AND expires_at>?').get(digest(x.token),Date.now());if(row&&!db.prepare('SELECT id FROM users WHERE email=? AND id<>?').get(row.new_email,row.user_id)){db.prepare('UPDATE users SET email=?,email_verified_at=CURRENT_TIMESTAMP,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(row.new_email,row.user_id);db.prepare('DELETE FROM sessions WHERE user_id=?').run(row.user_id);db.prepare('DELETE FROM email_change_tokens WHERE user_id=?').run(row.user_id);changed=true;}db.exec('COMMIT');}catch(e){db.exec('ROLLBACK');throw e;}
  if(changed)cookie(res,'');return reply(changed?200:400,changed?{ok:true,message:'新邮箱已确认，请重新登录。'}:{error:'链接无效、过期或新邮箱已被使用'});
 }
 if(!emailOk(email))return reply(400,{error:'请填写有效邮箱'});
 const user=db.prepare('SELECT * FROM users WHERE email=?').get(email);
 if(action==='login'){if(!passwordOk(x.password)||!verifyPassword(x.password,user?.password_hash||dummy)||!user||user.status!=='active')return reply(401,{error:'邮箱或密码不正确'});if(verificationRequired()&&!user.email_verified_at)return reply(403,{error:'请先验证邮箱，可点击重新发送验证邮件。',code:'EMAIL_UNVERIFIED'});cookie(res,createSession(user.id));audit('user:'+user.id,'login','user:'+user.id);return reply(200,{token:'cookie',user:{id:user.id,email:user.email,displayName:user.display_name,emailVerified:!!user.email_verified_at}});}
 if(action==='register'&&!legalAccepted(x))return reply(400,{error:'请阅读并分别主动勾选最新隐私政策与用户服务协议'});
 if(action==='register'&&!verificationRequired()){
  if(!passwordOk(x.password))return reply(400,{error:'密码至少需要6位'});
  if(user)return reply(409,{error:'该邮箱无法注册，请登录或使用找回密码。'});
  const result=db.prepare('INSERT INTO users(email,display_name,password_hash,legal_consent_version,legal_consent_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP)').run(email,String(x.displayName||'').trim().slice(0,40),hashPassword(x.password),LEGAL_VERSION);
  audit('user:'+result.lastInsertRowid,'register_test','user:'+result.lastInsertRowid);
  return reply(201,{ok:true,message:'注册成功！测试期间无需验证邮箱，请使用刚才的邮箱和密码登录。'});
 }
 if(!configured())return reply(503,{error:'邮件服务尚未配置，暂不能注册、发送验证或找回密码。已有已验证账号仍可登录。'});
 if(!rate({socket:{remoteAddress:digest(email)}},'mail',3,15*60000))return reply(429,{error:'发送过于频繁，请稍后重试'});
 if(action==='register'){if(!passwordOk(x.password))return reply(400,{error:'密码至少需要6位'});if(!user){const result=db.prepare('INSERT INTO users(email,display_name,password_hash,legal_consent_version,legal_consent_at) VALUES(?,?,?,?,CURRENT_TIMESTAMP)').run(email,String(x.displayName||'').trim().slice(0,40),hashPassword(x.password),LEGAL_VERSION);await sendLink({...db.prepare('SELECT * FROM users WHERE id=?').get(result.lastInsertRowid)},'verify');}return reply(202,{ok:true,message:'若该邮箱可注册，验证邮件已提交发送；已有账号请登录或使用重新验证／找回密码。'});}
 if(action==='resend-verification'&&user?.status==='active'&&!user.email_verified_at)await sendLink(user,'verify');
 // Test accounts still own an email address: a reset link verifies access to it
 // without silently changing the email_verified_at flag or bypassing launch verification.
 if(action==='forgot-password'&&user?.status==='active'&&(user.email_verified_at||!verificationRequired()))await sendLink(user,'reset');
 return reply(202,{ok:true,message:'如果该邮箱符合条件，邮件已提交发送，请检查收件箱和垃圾邮件。'});
}
