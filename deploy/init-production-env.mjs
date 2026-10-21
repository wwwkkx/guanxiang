import { randomBytes } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

const [templatePath, outputPath] = process.argv.slice(2);
if (!templatePath || !outputPath) throw new Error('Template and output paths are required');
let config = readFileSync(templatePath, 'utf8');
for (const key of ['ADMIN_TOKEN', 'JOURNAL_ENCRYPTION_KEY']) {
  const marker = `__${key}__`;
  if (!config.includes(marker)) throw new Error(`Missing ${key} marker`);
  config = config.replace(marker, randomBytes(32).toString('hex'));
}
if (config.includes('__')) throw new Error('Unfilled configuration marker');
process.umask(0o077);
writeFileSync(outputPath, config, { flag: 'wx', mode: 0o600 });
console.log('Production configuration created with private server-generated keys.');
