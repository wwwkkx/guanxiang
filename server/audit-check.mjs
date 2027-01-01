import {spawnSync} from 'node:child_process';
import {readdirSync,mkdtempSync,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
const dir=mkdtempSync(join(tmpdir(),'gx-full-audit-'));
const env={...process.env,ENV_FILE:join(dir,'unused.env'),DATABASE_PATH:join(dir,'test.sqlite'),NODE_ENV:'development',ADMIN_TOKEN:'test-only-admin-token-32-characters',JOURNAL_ENCRYPTION_KEY:'test-only-journal-key-32-characters',OPENAI_API_KEY:'',MAIL_API_KEY:'',MAIL_FROM:'',EMAIL_VERIFICATION_REQUIRED:'false'};
delete env.PID_FILE;
const run=args=>{const result=spawnSync(process.execPath,args,{env,stdio:'inherit',timeout:120000});if(result.error)throw result.error;if(result.status!==0)process.exit(result.status||1);};
for(const file of readdirSync('src').filter(f=>f.endsWith('.mjs')))run(['--check','src/'+file]);
const suites=['review-check.mjs','pattern-check.mjs','workbench-check.mjs','frontend-state-check.mjs','../tools/fieldnotes/check.cjs','../tools/fieldnotes/build-pairs.cjs','../tools/fieldnotes/evaluate.cjs','accounts-check.mjs','profiles-check.mjs','journal-check.mjs','integration-check.mjs','backend-security-check.mjs','ai-contract-check.mjs'];
for(const suite of suites){if(!existsSync(suite))throw Error('Missing suite: '+suite);console.log('\nRunning '+suite);run([suite]);}
console.log('\nPASS: '+suites.length+' audit suites; no live database, email delivery, or paid AI calls.');
