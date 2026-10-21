import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Tests can explicitly choose a missing/isolated file and never load live keys.
const envPath = resolve(process.env.ENV_FILE || '.env');
if (existsSync(envPath)) {
  for (const sourceLine of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = sourceLine.trim();
    if (!line || line.startsWith('#')) continue;
    const equalsAt = line.indexOf('=');
    if (equalsAt < 1) continue;
    const key = line.slice(0, equalsAt).trim();
    let value = line.slice(equalsAt + 1).trim();
    if((value.startsWith('"')&&value.endsWith('"'))||(value.startsWith("'")&&value.endsWith("'")))value=value.slice(1,-1);
    if (!(key in process.env)) process.env[key] = value;
  }
}

if(process.env.NODE_ENV==='production'){
  const fail=message=>{throw Error('生产配置检查失败：'+message);};
  if((process.env.ADMIN_TOKEN||'').length<32||/请替换|change.?me|example/i.test(process.env.ADMIN_TOKEN||''))fail('ADMIN_TOKEN 必须使用至少32位随机密钥');
  let origin;try{const url=new URL(process.env.PUBLIC_APP_URL);if(url.protocol!=='https:'||url.username||url.password||['localhost','127.0.0.1','[::1]'].includes(url.hostname)||url.pathname!=='/'||url.search||url.hash)throw Error();origin=url.origin;}catch{fail('PUBLIC_APP_URL 请填写站点 HTTPS 根地址');}
  if(process.env.ALLOWED_ORIGIN&&process.env.ALLOWED_ORIGIN!==origin)fail('ALLOWED_ORIGIN 必须与 PUBLIC_APP_URL 的来源一致');
  if(process.env.EMAIL_VERIFICATION_REQUIRED!=='true')fail('公网正式运行前须开启 EMAIL_VERIFICATION_REQUIRED=true');
  if(!process.env.MAIL_API_KEY||!process.env.MAIL_FROM)fail('请先配置 MAIL_API_KEY 和 MAIL_FROM，保证邮箱验证和密码找回可用');
  if((process.env.JOURNAL_ENCRYPTION_KEY||'').length<32)fail('请固定 JOURNAL_ENCRYPTION_KEY（至少32位）；迁移旧观察簿时须沿用原加密密钥');
  if(!process.env.LEGAL_OPERATOR_NAME||/[【】]/.test(process.env.LEGAL_OPERATOR_NAME))fail('请填写真实的 LEGAL_OPERATOR_NAME 运营主体');
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(process.env.PRIVACY_CONTACT_EMAIL||''))fail('请填写可收信的 PRIVACY_CONTACT_EMAIL');
  if(!process.env.DATA_HOSTING_REGION||/[【】]/.test(process.env.DATA_HOSTING_REGION))fail('请填写 DATA_HOSTING_REGION 服务器所在地');
  const backupDays=Number(process.env.BACKUP_RETENTION_DAYS);if(!Number.isInteger(backupDays)||backupDays<1||backupDays>365)fail('BACKUP_RETENTION_DAYS 须与实际备份轮换计划一致（1–365天）');
}
