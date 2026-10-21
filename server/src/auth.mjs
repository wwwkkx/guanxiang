import { randomBytes, scryptSync, timingSafeEqual, createHash } from 'node:crypto';
import { db } from './db.mjs';

const hashToken=t=>createHash('sha256').update(t).digest('hex');
export const verificationRequired=()=>process.env.EMAIL_VERIFICATION_REQUIRED!=='false';
export const sessionDays=()=>Math.min(365,Math.max(1,Math.floor(Number(process.env.SESSION_DAYS||30)||30)));
function sessionToken(req){return (req.headers.cookie||'').split(';').map(s=>s.trim()).find(s=>s.startsWith('gx_session='))?.slice(11)||(req.headers.authorization||'').replace(/^Bearer\s+/i,'');}
export function hashPassword(password){const salt=randomBytes(16).toString('hex'),hash=scryptSync(password,salt,64).toString('hex');return `scrypt:${salt}:${hash}`}
export function verifyPassword(password,encoded){try{const [,salt,expected]=encoded.split(':'),actual=scryptSync(password,salt,64);return timingSafeEqual(actual,Buffer.from(expected,'hex'))}catch{return false}}
export function createSession(userId){
  const token=randomBytes(32).toString('base64url'),days=sessionDays();
  db.prepare("INSERT INTO sessions(user_id,token_hash,expires_at) VALUES(?,?,datetime('now',?))").run(userId,hashToken(token),`+${days} days`);
  return token;
}
export function currentUser(req){
  const token=sessionToken(req);if(!token)return null;
  return db.prepare(`SELECT u.id,u.email,u.display_name,u.status,u.email_verified_at,u.legal_consent_version,u.legal_consent_at FROM sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=? AND s.expires_at>datetime('now') AND u.status='active' AND (?=0 OR u.email_verified_at IS NOT NULL)`).get(hashToken(token),verificationRequired()?1:0)||null;
}
export function revokeSession(req){const token=sessionToken(req);if(token)db.prepare('DELETE FROM sessions WHERE token_hash=?').run(hashToken(token))}
