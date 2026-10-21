import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'node:crypto';

const PREFIX = 'enc:v1:';

function encryptionKey() {
  const adminToken = process.env.ADMIN_TOKEN || '';
  if (adminToken.length < 16) throw new Error('ADMIN_TOKEN 太短，无法安全保存 API Key');
  return scryptSync(adminToken, 'guanxiang-ai-settings-v1', 32);
}

export function encryptSecret(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(String(value), 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return PREFIX + [iv, tag, encrypted].map(part => part.toString('base64url')).join('.');
}

export function decryptSecret(value) {
  if (!value) return '';
  if (!String(value).startsWith(PREFIX)) return String(value);
  try {
    const [ivText, tagText, encryptedText] = String(value).slice(PREFIX.length).split('.');
    const decipher = createDecipheriv('aes-256-gcm', encryptionKey(), Buffer.from(ivText, 'base64url'));
    decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(encryptedText, 'base64url')), decipher.final()]).toString('utf8');
  } catch {
    throw new Error('已保存的 API Key 无法解密，请重新填写');
  }
}

export function secretHint(value) {
  if (!value) return '';
  const text = String(value);
  if (text.length <= 8) return '••••••••';
  return `${text.slice(0, 3)}••••${text.slice(-4)}`;
}

