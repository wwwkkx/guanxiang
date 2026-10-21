import {randomUUID,randomBytes,scryptSync,createCipheriv,createDecipheriv} from 'node:crypto';
import {db} from './db.mjs';
import {currentUser} from './auth.mjs';
import {hasLegalConsent} from './legal.mjs';
import {validDate,validTime,validTimezone} from './validation.mjs';
let journalKey;
function key(){const secret=process.env.JOURNAL_ENCRYPTION_KEY||process.env.ADMIN_TOKEN||'';if(secret.length<16)throw Object.assign(Error('生活记录加密密钥未配置'),{status:503});return journalKey||(journalKey=scryptSync(secret,'guanxiang-journal-v1',32));}
function encryptSecret(text){const iv=randomBytes(12),cipher=createCipheriv('aes-256-gcm',key(),iv),data=Buffer.concat([cipher.update(text,'utf8'),cipher.final()]);return [iv,cipher.getAuthTag(),data].map(b=>b.toString('base64url')).join('.');}
export function decryptJournalPayload(text){try{const [iv,tag,data]=text.split('.').map(s=>Buffer.from(s,'base64url')),cipher=createDecipheriv('aes-256-gcm',key(),iv);cipher.setAuthTag(tag);return Buffer.concat([cipher.update(data),cipher.final()]).toString('utf8');}catch{throw Object.assign(Error('记录无法解密，请管理员恢复原加密密钥；不要覆盖原数据'),{status:503});}}
db.exec(`CREATE TABLE IF NOT EXISTS life_journal(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,profile_id TEXT NOT NULL REFERENCES birth_profiles(id) ON DELETE CASCADE,payload TEXT NOT NULL,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);CREATE INDEX IF NOT EXISTS journal_owner ON life_journal(user_id,profile_id);`);
export async function lifeJournal(req,res,path,{json,body,rate}){
 if(path!=='/api/life-journal'&&!path.startsWith('/api/life-journal/'))return false;
 const reply=(s,x)=>{json(res,s,x);return true;},u=currentUser(req);if(!u)return reply(401,{error:'请登录后使用私密生活记录'});
 if(req.method==='GET'&&path==='/api/life-journal')return reply(200,{entries:db.prepare('SELECT id,profile_id,payload FROM life_journal WHERE user_id=? ORDER BY updated_at DESC').all(u.id).map(r=>({id:r.id,profileId:r.profile_id,...JSON.parse(decryptJournalPayload(r.payload))}))});
 if(!rate(req,'journal',40))return reply(429,{error:'操作过于频繁'});
 const id=path.slice('/api/life-journal/'.length);
 if((req.method==='POST'&&path!=='/api/life-journal')||(['PUT','DELETE'].includes(req.method)&&!id))return reply(404,{error:'记录地址无效'});
 if(req.method==='DELETE'){const r=db.prepare('DELETE FROM life_journal WHERE id=? AND user_id=?').run(id,u.id);return reply(r.changes?200:404,r.changes?{ok:true}:{error:'记录不存在'});}
 if(!['POST','PUT'].includes(req.method))return reply(405,{error:'不支持的操作'});
 if(!hasLegalConsent(u))return reply(428,{error:'请先到账号中心阅读并同意最新隐私政策与用户服务协议'});
 const x=await body(req);if(typeof x.profileId!=='string'||!db.prepare('SELECT id FROM birth_profiles WHERE id=? AND user_id=?').get(x.profileId,u.id))return reply(404,{error:'请先选择本人已保存的生辰档案'});
 if(req.method==='PUT'&&!db.prepare('SELECT id FROM life_journal WHERE id=? AND user_id=?').get(id,u.id))return reply(404,{error:'记录不存在'});
 if(!validDate(x.date)||!validTime(x.time)||!validTimezone(x.timezone)||!['mood','career','trading'].includes(x.kind))return reply(400,{error:'日期、时间、时区或事件类型无效'});
 if(x.kind==='trading'&&x.financialConsent!==true)return reply(428,{error:'记录交易收益率前，请单独同意存储和分析这项财务信息'});
 if(!['number','string'].includes(typeof x.value)||String(x.value).trim()===''||!Number.isFinite(Number(x.value))||Math.abs(+x.value)>100000||x.kind==='mood'&&(+x.value<1||+x.value>10)||x.kind==='career'&&(+x.value<0||+x.value>10))return reply(400,{error:'情绪需1–10，职场变动强度需0–10，交易填写当日收益率百分数'});
 const data={date:x.date,time:x.time,timezone:x.timezone,kind:x.kind,value:+x.value,note:String(x.note||'').slice(0,2000),...(x.kind==='trading'?{financialConsentVersion:'2026-09-28',financialConsentAt:new Date().toISOString()}:{})};
 // One daily observation per variable avoids inflating samples by repeated entries.
 const existing=db.prepare('SELECT id,payload FROM life_journal WHERE user_id=? AND profile_id=?').all(u.id,x.profileId);
 if(existing.some(r=>{const d=JSON.parse(decryptJournalPayload(r.payload));return r.id!==id&&d.date===data.date&&d.kind===data.kind;}))return reply(409,{error:'该档案当天已有同类记录，请修改原记录，避免重复计数'});
 const payload=encryptSecret(JSON.stringify(data));
 if(req.method==='PUT'){const r=db.prepare('UPDATE life_journal SET payload=?,profile_id=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?').run(payload,x.profileId,id,u.id);return reply(r.changes?200:404,r.changes?{ok:true,id}:{error:'记录不存在'});}
 if(existing.length>=5000)return reply(400,{error:'每份档案最多5000条记录，请导出整理后再新增'});
 const newId=randomUUID();db.prepare('INSERT INTO life_journal(id,user_id,profile_id,payload) VALUES(?,?,?,?)').run(newId,u.id,x.profileId,payload);return reply(201,{ok:true,id:newId});
}
