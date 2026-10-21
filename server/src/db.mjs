import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const dbPath=resolve(process.env.DATABASE_PATH||'data/guanxiang.sqlite');
mkdirSync(dirname(dbPath),{recursive:true});
export const db=new DatabaseSync(dbPath);
db.exec(`
PRAGMA journal_mode=WAL;
PRAGMA foreign_keys=ON;
PRAGMA busy_timeout=5000;
CREATE TABLE IF NOT EXISTS users(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  display_name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active','disabled')),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS sessions(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS analyses(
  id TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  birth_json TEXT NOT NULL,
  chart_json TEXT NOT NULL,
  ai_json TEXT,
  model TEXT,
  status TEXT NOT NULL CHECK(status IN ('pending','completed','failed')),
  error TEXT,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TEXT
);
CREATE TABLE IF NOT EXISTS settings(
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS audit_logs(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  target TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
INSERT OR IGNORE INTO settings(key,value) VALUES('ai_enabled','${process.env.AI_ENABLED==='false'?'false':'true'}');
INSERT OR IGNORE INTO settings(key,value) VALUES('ai_provider','openai');
CREATE INDEX IF NOT EXISTS idx_analyses_user_created ON analyses(user_id,created_at);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id);
`);
// Environment defaults initialize a new database only; saved admin choices win.
const initialModel=/^[\w.:/-]{1,120}$/.test(process.env.OPENAI_MODEL||'')?process.env.OPENAI_MODEL:'gpt-5.4-mini';
const initialRetention=Number(process.env.DATA_RETENTION_DAYS||365);
db.prepare('INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)').run('ai_model',initialModel);
db.prepare('INSERT OR IGNORE INTO settings(key,value) VALUES(?,?)').run('retention_days',String(Number.isInteger(initialRetention)&&initialRetention>=1&&initialRetention<=3650?initialRetention:365));

if(!db.prepare('PRAGMA table_info(users)').all().some(c=>c.name==='email_verified_at'))db.exec('ALTER TABLE users ADD COLUMN email_verified_at TEXT');
const userColumns=db.prepare('PRAGMA table_info(users)').all().map(c=>c.name);
if(!userColumns.includes('legal_consent_version'))db.exec('ALTER TABLE users ADD COLUMN legal_consent_version TEXT');
if(!userColumns.includes('legal_consent_at'))db.exec('ALTER TABLE users ADD COLUMN legal_consent_at TEXT');
const analysisColumns=db.prepare('PRAGMA table_info(analyses)').all().map(c=>c.name);
if(!analysisColumns.includes('ai_consent_at'))db.exec('ALTER TABLE analyses ADD COLUMN ai_consent_at TEXT');
if(!analysisColumns.includes('legal_version'))db.exec('ALTER TABLE analyses ADD COLUMN legal_version TEXT');
if(!analysisColumns.includes('ai_provider'))db.exec('ALTER TABLE analyses ADD COLUMN ai_provider TEXT');
db.exec(`CREATE TABLE IF NOT EXISTS email_tokens(token_hash TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,purpose TEXT NOT NULL,expires_at INTEGER NOT NULL,created_at INTEGER NOT NULL);CREATE INDEX IF NOT EXISTS idx_email_tokens_user ON email_tokens(user_id,purpose);`);
db.exec('CREATE TABLE IF NOT EXISTS email_change_tokens(token_hash TEXT PRIMARY KEY,user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,new_email TEXT NOT NULL,expires_at INTEGER NOT NULL,created_at INTEGER NOT NULL);CREATE INDEX IF NOT EXISTS idx_email_change_user ON email_change_tokens(user_id);');
export function setting(key,fallback=''){return db.prepare('SELECT value FROM settings WHERE key=?').get(key)?.value??fallback}
export function setSetting(key,value){db.prepare(`INSERT INTO settings(key,value,updated_at) VALUES(?,?,CURRENT_TIMESTAMP) ON CONFLICT(key) DO UPDATE SET value=excluded.value,updated_at=CURRENT_TIMESTAMP`).run(key,String(value))}
export function audit(actor,action,target){db.prepare('INSERT INTO audit_logs(actor,action,target) VALUES(?,?,?)').run(actor,action,target)}
export function cleanup(){
  db.prepare('DELETE FROM email_tokens WHERE expires_at < ?').run(Date.now());
  db.prepare('DELETE FROM email_change_tokens WHERE expires_at < ?').run(Date.now());
  db.prepare("DELETE FROM sessions WHERE expires_at < datetime('now')").run();
  const days=Math.max(1,Number(setting('retention_days',process.env.DATA_RETENTION_DAYS||365))||365);
  db.prepare("DELETE FROM analyses WHERE created_at < datetime('now', ?)").run(`-${days} days`);
}
