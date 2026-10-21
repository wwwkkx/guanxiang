import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdtemp, rmdir, unlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { createGunzip } from 'node:zlib';
import { DatabaseSync } from 'node:sqlite';

const [, , archiveArgument, expectedSha256] = process.argv;
if (!archiveArgument) {
  throw new Error('Usage: node verify-backup.mjs <backup.sqlite.gz> [expected-sha256]');
}

const archivePath = resolve(archiveArgument);
const hash = createHash('sha256');
for await (const chunk of createReadStream(archivePath)) hash.update(chunk);
const actualSha256 = hash.digest('hex');
if (expectedSha256 && actualSha256.toLowerCase() !== expectedSha256.toLowerCase()) {
  throw new Error('Downloaded archive SHA-256 does not match the upload record');
}

const workDir = await mkdtemp(join(tmpdir(), 'guanxiang-restore-test-'));
const restoredPath = join(workDir, 'restored.sqlite');
try {
  await pipeline(
    createReadStream(archivePath),
    createGunzip(),
    createWriteStream(restoredPath, { mode: 0o600 }),
  );

  const db = new DatabaseSync(restoredPath, { readOnly: true });
  try {
    const result = db.prepare('PRAGMA integrity_check').all();
    if (result.length !== 1 || result[0].integrity_check !== 'ok') {
      throw new Error('Restored SQLite database failed integrity_check');
    }
    const tableCount = db.prepare("SELECT count(*) AS n FROM sqlite_schema WHERE type = 'table'").get().n;
    console.log(`Restore verified: SQLite integrity ok, ${tableCount} tables, SHA-256 ${actualSha256}.`);
  } finally {
    db.close();
  }
} finally {
  for (const suffix of ['', '-wal', '-shm']) {
    await unlink(restoredPath + suffix).catch(error => { if (error.code !== 'ENOENT') throw error; });
  }
  await rmdir(workDir);
}
