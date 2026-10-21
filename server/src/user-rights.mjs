import {db,audit} from './db.mjs';
import {currentUser,verifyPassword} from './auth.mjs';
import {clearSessionCookie} from './accounts.mjs';
import {decryptJournalPayload} from './life-journal.mjs';
import {LEGAL_VERSION,hasLegalConsent} from './legal.mjs';

export async function userRights(req,res,path,{json,body,rate}){
 if(!['/api/users/me','/api/users/export'].includes(path))return false;
 const u=currentUser(req),reply=(code,value)=>{json(res,code,value);return true;};
 if(!u)return reply(401,{error:'请先登录'});
 if(path==='/api/users/me'&&req.method==='GET')return reply(200,{user:{id:u.id,email:u.email,displayName:u.display_name,emailVerified:!!u.email_verified_at,legalConsentVersion:u.legal_consent_version,legalConsentAt:u.legal_consent_at,legalCurrent:hasLegalConsent(u),requiredLegalVersion:LEGAL_VERSION}});
 if(path==='/api/users/export'&&req.method==='GET'){
  if(!rate(req,'data-export',10,60*60000))return reply(429,{error:'导出请求过于频繁，请稍后再试'});
  const account=db.prepare('SELECT id,email,display_name,status,created_at,updated_at,email_verified_at,legal_consent_version,legal_consent_at FROM users WHERE id=?').get(u.id);
  const profiles=db.prepare('SELECT id,name,birth_json,settings_json,updated_at FROM birth_profiles WHERE user_id=? ORDER BY updated_at DESC').all(u.id).map(row=>({id:row.id,name:row.name,birth:JSON.parse(row.birth_json),settings:JSON.parse(row.settings_json),updatedAt:row.updated_at}));
  const journal=db.prepare('SELECT id,profile_id,payload,updated_at FROM life_journal WHERE user_id=? ORDER BY updated_at DESC').all(u.id).map(row=>({id:row.id,profileId:row.profile_id,...JSON.parse(decryptJournalPayload(row.payload)),updatedAt:row.updated_at}));
  const reports=db.prepare('SELECT id,birth_json,chart_json,ai_json,model,ai_provider,ai_consent_at,legal_version,status,error,created_at,completed_at FROM analyses WHERE user_id=? ORDER BY created_at DESC').all(u.id).map(row=>({id:row.id,birth:JSON.parse(row.birth_json),chart:JSON.parse(row.chart_json),analysis:row.ai_json?JSON.parse(row.ai_json):null,model:row.model,provider:row.ai_provider,aiConsentAt:row.ai_consent_at,legalVersion:row.legal_version,status:row.status,error:row.error,createdAt:row.created_at,completedAt:row.completed_at}));
  const logs=db.prepare('SELECT action,target,created_at FROM audit_logs WHERE actor=? ORDER BY created_at DESC').all('user:'+u.id);
  res.setHeader('Content-Disposition',`attachment; filename="guanxiang-data-${new Date().toISOString().slice(0,10)}.json"`);
  return reply(200,{format:'guanxiang-personal-data-v1',exportedAt:new Date().toISOString(),account,profiles,journal,reports,activity:logs});
 }
 if(path==='/api/users/me'&&req.method==='PATCH'){
  if(!rate(req,'profile-correction',20,60*60000))return reply(429,{error:'修改太频繁，请稍后再试'});
  const value=await body(req);if(typeof value.displayName!=='string'||value.displayName.trim().length>40)return reply(400,{error:'称呼最多40字'});
  const displayName=value.displayName.trim();db.prepare('UPDATE users SET display_name=?,updated_at=CURRENT_TIMESTAMP WHERE id=?').run(displayName,u.id);
  audit('user:'+u.id,'profile_correction','display_name');return reply(200,{ok:true,displayName});
 }
 if(path==='/api/users/me'&&req.method==='DELETE'){
  if(!rate(req,'account-delete',5,60*60000))return reply(429,{error:'注销尝试过于频繁，请稍后再试'});
  const value=await body(req);if(typeof value.password!=='string'||value.password.length>256||!verifyPassword(value.password,db.prepare('SELECT password_hash FROM users WHERE id=?').get(u.id).password_hash))return reply(403,{error:'密码不正确，无法注销账号'});
  db.exec('BEGIN IMMEDIATE');try{
   db.prepare('DELETE FROM audit_logs WHERE actor=? OR target=? OR target LIKE ?').run('user:'+u.id,'user:'+u.id,'user:'+u.id+':%');
   db.prepare('DELETE FROM users WHERE id=?').run(u.id);
   // Retain only a non-identifying operational count, not the old user ID.
   audit('system','account_deleted','anonymous');db.exec('COMMIT');
  }catch(error){db.exec('ROLLBACK');throw error;}
  clearSessionCookie(res);return reply(200,{ok:true,message:'活动数据库中的账号和关联资料已删除；历史备份中的残留和处理方式请参阅隐私政策，或联系隐私邮箱。'});
 }
 return false;
}
