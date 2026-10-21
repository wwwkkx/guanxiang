import './src/env.mjs';
import {DatabaseSync,backup} from 'node:sqlite';
import {resolve} from 'node:path';
const source=new DatabaseSync(resolve(process.env.DATABASE_PATH||'data/guanxiang.sqlite'));
const target=resolve('data/backup-before-accounts-'+Date.now()+'.sqlite');
await backup(source,target);source.close();console.log('Database backup created: '+target);
