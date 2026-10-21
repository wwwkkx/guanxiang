// Real SQLite, synthetic isolated files only. Never imports env.mjs or live DB.
import assert from 'node:assert/strict';
import {mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';

const root=mkdtempSync(join(tmpdir(),'gx-db-defaults-'));
const readCode=`const {db,setting,setSetting}=await import(process.env.AUDIT_DB_MODULE);if(process.env.AUDIT_SAVE==='true'){setSetting('ai_model','admin-selected-model');setSetting('retention_days','240');}console.log(JSON.stringify({model:setting('ai_model'),days:setting('retention_days')}));db.close();`;
function run(file,model,days,save=false){
 const env={PATH:process.env.PATH,SYSTEMROOT:process.env.SYSTEMROOT,NODE_ENV:'development',ENV_FILE:join(root,'no-environment.env'),DATABASE_PATH:join(root,file),AUDIT_DB_MODULE:new URL('./src/db.mjs',import.meta.url).href,AUDIT_SAVE:String(save)};
 if(model!==undefined)env.OPENAI_MODEL=model;if(days!==undefined)env.DATA_RETENTION_DAYS=String(days);
 const result=spawnSync(process.execPath,['--input-type=module','-e',readCode],{env,encoding:'utf8',timeout:10000});
 if(result.error)throw result.error;assert.equal(result.status,0,result.stderr);
 return JSON.parse(result.stdout.trim());
}
assert.deepEqual(run('configured.sqlite','mock-provider/model.v2','90'),{model:'mock-provider/model.v2',days:'90'},'new database uses valid supplied defaults');
assert.deepEqual(run('configured.sqlite','different-model','30'),{model:'mock-provider/model.v2',days:'90'},'restart must not replace existing values');
assert.deepEqual(run('configured.sqlite','different-model','30',true),{model:'admin-selected-model',days:'240'});
assert.deepEqual(run('configured.sqlite','third-model','7'),{model:'admin-selected-model',days:'240'},'saved admin choices win over later environment defaults');
assert.deepEqual(run('empty-defaults.sqlite'),{model:'gpt-5.4-mini',days:'365'});
assert.deepEqual(run('invalid-defaults.sqlite','bad model with spaces',5000),{model:'gpt-5.4-mini',days:'365'});
assert.deepEqual(run('decimal-defaults.sqlite','valid-model',1.5),{model:'valid-model',days:'365'});
assert.deepEqual(run('bounds.sqlite','valid-model',3650),{model:'valid-model',days:'3650'});
console.log('PASS: isolated SQLite first-run defaults, invalid-value fallbacks, retention bounds, restart and admin-setting preservation');
