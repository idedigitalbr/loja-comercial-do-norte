import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));

function sha256(content) {
  return createHash('sha256').update(content).digest('hex');
}

function isoWeekUtc(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d, 12, 0, 0));
  const dayNum = dt.getUTCDay() || 7;
  dt.setUTCDate(dt.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(dt.getUTCFullYear(), 0, 1));
  const weekNo = Math.ceil(((dt - yearStart) / 86400000 + 1) / 7);
  return `${dt.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`;
}

async function simulateRetentionOnFixtures(backupsDir, policy = { daily: 7, weekly: 4, preDeploy: 2 }) {
  const entries = (await readdir(backupsDir, { withFileTypes: true }))
    .filter((d) => d.isDirectory() && /^\d{8}T\d{6}Z$/.test(d.name))
    .map((d) => d.name)
    .sort()
    .reverse();

  const valid = [];
  const invalid = [];

  for (const stamp of entries) {
    const dir = join(backupsDir, stamp);
    let sumsRaw;
    try {
      sumsRaw = await readFile(join(dir, 'SHA256SUMS'), 'utf8');
    } catch {
      invalid.push({ stamp, reason: 'MISSING_SHA256SUMS' });
      continue;
    }

    let ok = true;
    const lines = sumsRaw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) ok = false;
    for (const line of lines) {
      const match = /^([0-9a-f]{64})\s+\*?(.+)$/.exec(line);
      if (!match) {
        ok = false;
        break;
      }
      try {
        const buf = await readFile(join(dir, match[2]));
        if (sha256(buf) !== match[1]) {
          ok = false;
          break;
        }
      } catch {
        ok = false;
        break;
      }
    }
    if (!ok) {
      invalid.push({ stamp, reason: 'FAILED_SHA256SUMS' });
      continue;
    }

    let btype = '';
    let origin = 'meta';
    try {
      const meta = await readFile(join(dir, 'BACKUP_META'), 'utf8');
      const m = /^BACKUP_TYPE=(.+)$/m.exec(meta);
      if (m) btype = m[1].trim();
    } catch {
      // legacy backup without BACKUP_META
    }

    if (!btype) {
      origin = 'legacy-fallback';
      const hhmm = Number(stamp.slice(9, 13));
      btype = hhmm >= 320 && hhmm <= 345 ? 'daily' : 'pre-deploy';
    }

    const day = `${stamp.slice(0, 4)}-${stamp.slice(4, 6)}-${stamp.slice(6, 8)}`;
    const week = isoWeekUtc(day);
    valid.push({ stamp, btype, origin, day, week });
  }

  const keep = new Map();
  const seenDays = new Set();
  const seenWeeks = new Set();
  let keptPre = 0;
  let keptDaily = 0;
  let keptWeekly = 0;

  for (const item of valid) {
    const reasons = [];
    if (item.btype === 'pre-deploy' && keptPre < policy.preDeploy) {
      reasons.push(`pre-deploy(${item.origin})`);
      keptPre += 1;
    }
    if (item.btype === 'daily' || item.btype === 'weekly') {
      if (!seenDays.has(item.day) && keptDaily < policy.daily) {
        seenDays.add(item.day);
        reasons.push(`daily(${item.origin})`);
        keptDaily += 1;
      }
      if (!seenWeeks.has(item.week) && keptWeekly < policy.weekly) {
        seenWeeks.add(item.week);
        reasons.push(`weekly(${item.origin})`);
        keptWeekly += 1;
      }
    }
    if (reasons.length > 0) {
      keep.set(item.stamp, { ...item, reasons });
    }
  }

  const dryRunCandidates = valid.filter((v) => !keep.has(v.stamp));
  return { valid, invalid, keep, dryRunCandidates };
}

test('ops scripts enforce umask 077, secret exclusions, strict dry-run, and safe read-only checks', async () => {
  const backupSh = await readFile(join(__dirname, 'backup.sh'), 'utf8');
  const retentionSh = await readFile(join(__dirname, 'backup-retention.sh'), 'utf8');
  const checkSh = await readFile(join(__dirname, 'check-infra.sh'), 'utf8');
  const deploySh = await readFile(join(__dirname, 'deploy-release.sh'), 'utf8');

  assert.match(backupSh, /umask 077/);
  assert.match(backupSh, /BACKUP_TYPE/);
  assert.match(backupSh, /CADDYFILE_PATH/);
  assert.match(backupSh, /SYSTEMD_DIR/);
  assert.match(backupSh, /REDACTED_SECRET/);
  assert.match(backupSh, /api\.env\|postgres-root\|portainer-admin/);
  assert.match(backupSh, /sha256sum -c SHA256SUMS/);

  assert.match(retentionSh, /DRY_RUN=1/);
  assert.match(retentionSh, /--apply\|--delete\|--purge\|--force/);
  assert.match(retentionSh, /sha256sum -c SHA256SUMS/);
  assert.match(retentionSh, /legacy-fallback/);
  assert.doesNotMatch(retentionSh, /\brm\s+-/);
  assert.doesNotMatch(retentionSh, /\bunlink\b/);

  assert.match(checkSh, /CPU_CORES/);
  assert.match(checkSh, /MEMORY_AND_SWAP/);
  assert.match(checkSh, /DISK_USAGE/);
  assert.match(checkSh, /DOCKER_STATS/);
  assert.match(checkSh, /TLS_CERT_NOT_AFTER/);
  assert.match(checkSh, /CADDY_RECENT_5XX_COUNT/);

  assert.match(deploySh, /BACKUP_TYPE=pre-deploy \.\/ops\/backup\.sh/);
});

test('retention fixture simulation validates SHA256SUMS, applies legacy fallback, and never deletes files', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'cn-ops-retention-'));
  try {
    const createSnap = async (stamp, metaType, corrupt = false) => {
      const snap = join(dir, stamp);
      await mkdir(snap, { recursive: true });
      const dump = `dump:${stamp}\n`;
      await writeFile(join(snap, 'database.dump'), dump);
      const sums = [`${sha256(dump)}  database.dump`];
      if (metaType) {
        const meta = `BACKUP_TYPE=${metaType}\n`;
        await writeFile(join(snap, 'BACKUP_META'), meta);
        sums.push(`${sha256(meta)}  BACKUP_META`);
      }
      await writeFile(join(snap, 'SHA256SUMS'), sums.join('\n') + '\n');
      if (corrupt) {
        await writeFile(join(snap, 'database.dump'), 'corrupted-data\n');
      }
    };

    for (let d = 15; d >= 7; d -= 1) {
      await createSnap(`202612${String(d).padStart(2, '0')}T033000Z`, 'daily');
    }
    await createSnap('20261206T033000Z', ''); // legacy daily (03:30Z)
    await createSnap('20261201T033000Z', 'daily'); // older week
    await createSnap('20261215T100000Z', 'pre-deploy');
    await createSnap('20261214T150000Z', 'pre-deploy');
    await createSnap('20261213T140000Z', ''); // legacy pre-deploy
    await createSnap('20261205T033000Z', 'daily', true); // corrupted -> must be protected

    const before = await readdir(dir);
    const result = await simulateRetentionOnFixtures(dir);
    const after = await readdir(dir);

    assert.deepEqual(after, before);
    assert.equal(result.invalid.length, 1);
    assert.equal(result.invalid[0].stamp, '20261205T033000Z');
    assert.equal(result.invalid[0].reason, 'FAILED_SHA256SUMS');

    assert.ok(result.keep.has('20261215T100000Z'));
    assert.ok(result.keep.has('20261214T150000Z'));
    assert.ok(!result.keep.has('20261213T140000Z')); // 3rd pre-deploy -> dry-run candidate
    const legacyCandidate = result.dryRunCandidates.find((c) => c.stamp === '20261213T140000Z');
    assert.equal(legacyCandidate?.btype, 'pre-deploy');
    assert.equal(legacyCandidate?.origin, 'legacy-fallback');

    const legacyDaily = result.keep.get('20261206T033000Z');
    assert.equal(legacyDaily?.btype, 'daily');
    assert.equal(legacyDaily?.origin, 'legacy-fallback');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

const hasBash = (() => {
  const probe = spawnSync('bash', ['--version'], { stdio: 'ignore' });
  return probe.status === 0;
})();

test('bash fixture suite (test-ops.sh) runs cleanly when bash is available', { skip: !hasBash }, () => {
  execFileSync('bash', [resolve(__dirname, 'test-ops.sh')], { stdio: 'inherit' });
});
