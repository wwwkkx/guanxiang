import {randomUUID} from 'node:crypto';
import {db} from './db.mjs';
import {currentUser} from './auth.mjs';
import {validBirth} from './validation.mjs';
import {hasLegalConsent} from './legal.mjs';
db.exec(`CREATE TABLE IF NOT EXISTS birth_profiles(id TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,name TEXT NOT NULL,birth_json TEXT NOT NULL,settings_json TEXT NOT NULL,updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP);CREATE INDEX IF NOT EXISTS idx_birth_profiles_user ON birth_profiles(user_id);`);
export async function birthProfiles(req,res,path,{json,body,rate}){
 if(path!=='/api/birth-profiles'&&!path.startsWith('/api/birth-profiles/'))return false;
 const reply=(s,x)=>{json(res,s,x);return true;},u=currentUser(req);if(!u)return reply(401,{error:'请先登录，档案仅对当前账号可见'});
 const id=path.slice('/api/birth-profiles/'.length);
 if((req.method==='POST'&&path!=='/api/birth-profiles')||(['PUT','DELETE'].includes(req.method)&&!id))return reply(404,{error:'档案地址无效'});
 if(req.method==='GET'&&path==='/api/birth-profiles')return reply(200,{profiles:db.prepare('SELECT * FROM birth_profiles WHERE user_id=? ORDER BY updated_at DESC').all(u.id).map(x=>({id:x.id,name:x.name,birth:JSON.parse(x.birth_json),settings:JSON.parse(x.settings_json)}))});
 if(['POST','PUT'].includes(req.method)&&!hasLegalConsent(u))return reply(428,{error:'请先到账号中心阅读并同意最新隐私政策与用户服务协议'});
 if(!rate(req,'birth-profiles',30))return reply(429,{error:'操作频繁，请稍后再试'});
 if(req.method==='DELETE'){const r=db.prepare('DELETE FROM birth_profiles WHERE id=? AND user_id=?').run(id,u.id);return reply(r.changes?200:404,r.changes?{ok:true}:{error:'档案不存在'});}
 if(!['POST','PUT'].includes(req.method))return reply(405,{error:'不支持的操作'});
 const x=await body(req),b=x.birth||{},name=String(x.name||'').trim().slice(0,40);
 if(!name||!validBirth(b))return reply(400,{error:'请提供1900–2100年内有效出生日期、时间、性别、经纬度和明确时区'});
 const birth=Object.fromEntries(['date','time','gender','lat','lon','timezone','climate','name','place'].map(k=>[k,String(b[k]??'').slice(0,160)])),settings={};
 for(const k of ['solar','lateZi','months','days','hours','translation'])if(typeof x.settings?.[k]==='boolean')settings[k]=x.settings[k];
 settings.disabledStars=Array.isArray(x.settings?.disabledStars)?x.settings.disabledStars.filter(v=>typeof v==='string'&&v.length<20).slice(0,60):[];
 if(req.method==='PUT'){const r=db.prepare('UPDATE birth_profiles SET name=?,birth_json=?,settings_json=?,updated_at=CURRENT_TIMESTAMP WHERE id=? AND user_id=?').run(name,JSON.stringify(birth),JSON.stringify(settings),id,u.id);return reply(r.changes?200:404,r.changes?{id,ok:true}:{error:'档案不存在'});}
 if(db.prepare('SELECT count(*) n FROM birth_profiles WHERE user_id=?').get(u.id).n>=50)return reply(400,{error:'每个账号最多保存50份档案'});
 const newId=randomUUID();db.prepare('INSERT INTO birth_profiles(id,user_id,name,birth_json,settings_json) VALUES(?,?,?,?,?)').run(newId,u.id,name,JSON.stringify(birth),JSON.stringify(settings));return reply(201,{id:newId,ok:true});
}
