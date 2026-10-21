import { backup, DatabaseSync } from 'node:sqlite';
import { createHash, randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { lstat, mkdtemp, rmdir, stat, statfs, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createGzip } from 'node:zlib';

// The staging check deliberately performs every local step but makes no COS request.
const localOnly = process.argv.includes('--local-only');
process.umask(0o077);

const dbPath = process.env.DATABASE_PATH;
if (!dbPath) throw new Error('DATABASE_PATH is required');
const sourceInfo = await lstat(dbPath);
if (!sourceInfo.isFile() || sourceInfo.isSymbolicLink()) {
  throw new Error('DATABASE_PATH must be a regular database file');
}

if (!localOnly && (!process.env.COS_SECRET_ID || !process.env.COS_SECRET_KEY)) {
  throw new Error('COS credentials are missing');
}

const bucket = process.env.COS_BUCKET;
const region = process.env.COS_REGION;
if (!localOnly && (!bucket || !region)) {
  throw new Error('COS_BUCKET and COS_REGION are required');
}

const source = new DatabaseSync(resolve(dbPath), { readOnly: true });
let workDir;
let snapshotPath;
let gzipPath;
try {
  const pageCount = source.prepare('PRAGMA page_count').get().page_count;
  const pageSize = source.prepare('PRAGMA page_size').get().page_size;
  const estimatedBytes = pageCount * pageSize;
  const free = await statfs(tmpdir());
  if (free.bavail * free.bsize < estimatedBytes * 2.2 + 100 * 1024 * 1024) {
    throw new Error('Not enough temporary disk space for a safe backup');
  }

  workDir = await mkdtemp(join(tmpdir(), 'guanxiang-backup-'));
  snapshotPath = join(workDir, 'snapshot.sqlite');
  gzipPath = join(workDir, 'snapshot.sqlite.gz');

  await backup(source, snapshotPath);
  source.close();

  const checkDb = new DatabaseSync(snapshotPath, { readOnly: true });
  try {
    const check = checkDb.prepare('PRAGMA integrity_check').all();
    if (check.length !== 1 || check[0].integrity_check !== 'ok') {
      throw new Error('SQLite snapshot failed integrity_check');
    }
  } finally {
    checkDb.close();
  }

  await pipeline(createReadStream(snapshotPath), createGzip(), createWriteStream(gzipPath, { mode: 0o600 }));
  const size = (await stat(gzipPath)).size;
  if (size > 5 * 1024 ** 3) throw new Error('Backup exceeds COS single-upload limit');

  const hash = createHash('sha256');
  for await (const chunk of createReadStream(gzipPath)) hash.update(chunk);
  const sha256 = hash.digest('hex');

  if (localOnly) {
    console.log(`Local backup integrity check passed (${size} compressed bytes).`);
  } else {
    const { default: COS } = await import('cos-nodejs-sdk-v5');
    const client = new COS({
      SecretId: process.env.COS_SECRET_ID,
      SecretKey: process.env.COS_SECRET_KEY,
    });
    const now = new Date();
    const day = now.toISOString().slice(0, 10).replaceAll('-', '/');
    const stamp = now.toISOString().replaceAll(/[-:.]/g, '');
    const key = `db/${day}/${stamp}-${randomUUID()}.sqlite.gz`;
    try {
      await new Promise((fulfill, reject) => {
        client.putObject({
          Bucket: bucket,
          Region: region,
          Key: key,
          Body: createReadStream(gzipPath),
          ContentLength: size,
          ContentType: 'application/gzip',
          Headers: { 'x-cos-meta-sha256': sha256 },
        }, (error, result) => error ? reject(error) : fulfill(result));
      });
    } catch (error) {
      // SDK errors may contain signed request details. Never log the raw object.
      const code = String(error?.code || error?.errorCode || 'unknown').slice(0, 80);
      const status = Number(error?.statusCode || 0);
      throw new Error(`COS upload failed (${code}, HTTP ${status}).`);
    }
    console.log(`Backup uploaded: ${key} (${size} bytes, sha256 ${sha256}).`);
  }
} finally {
  try { source.close(); } catch { /* Already closed after the snapshot. */ }
  if (gzipPath) await unlink(gzipPath).catch(error => { if (error.code !== 'ENOENT') throw error; });
  if (snapshotPath) {
    for (const suffix of ['', '-wal', '-shm']) {
      await unlink(snapshotPath + suffix).catch(error => { if (error.code !== 'ENOENT') throw error; });
    }
  }
  if (workDir) await rmdir(workDir);
}
