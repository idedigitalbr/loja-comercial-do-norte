#!/usr/bin/env node
/**
 * Smoke de carga isolado (somente localhost / 127.0.0.1 / [::1]).
 * Trava de segurança: recusa explicitamente qualquer host não-local para evitar
 * acidentes contra produção.
 */
import { performance } from 'node:perf_hooks';

const ALLOWED_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]']);

function parseArgs(argv) {
  const opts = {
    baseUrl: process.env.LOAD_SMOKE_BASE_URL || 'http://127.0.0.1:4000',
    concurrency: Number(process.env.LOAD_SMOKE_CONCURRENCY || 8),
    requestsPerEndpoint: Number(process.env.LOAD_SMOKE_REQUESTS || 40),
    dryRun: false,
  };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') opts.dryRun = true;
    else if (arg === '--base-url' && argv[i + 1]) opts.baseUrl = argv[++i];
    else if (arg === '--concurrency' && argv[i + 1]) opts.concurrency = Number(argv[++i]);
    else if (arg === '--requests' && argv[i + 1]) opts.requestsPerEndpoint = Number(argv[++i]);
  }
  return opts;
}

export function assertLocalBaseUrl(rawUrl) {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error(`URL inválida para load-smoke: "${rawUrl}"`);
  }
  if (!['http:', 'https:'].includes(parsed.protocol)) {
    throw new Error(`Protocolo não permitido: ${parsed.protocol}`);
  }
  if (!ALLOWED_HOSTS.has(parsed.hostname.toLowerCase())) {
    throw new Error(
      `BLOQUEADO POR SEGURANÇA: load-smoke só pode rodar contra localhost/127.0.0.1/[::1]. Host recebido: "${parsed.hostname}"`,
    );
  }
  return parsed.toString().replace(/\/+$/, '');
}

function percentile(sorted, p) {
  if (sorted.length === 0) return 0;
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.ceil((p / 100) * sorted.length) - 1));
  return Number(sorted[idx].toFixed(2));
}

async function runEndpointBenchmark(baseUrl, path, totalRequests, concurrency) {
  const latencies = [];
  let okCount = 0;
  let errorCount = 0;
  let nextIndex = 0;
  const startedAt = performance.now();

  async function worker() {
    while (true) {
      const current = nextIndex++;
      if (current >= totalRequests) break;
      const reqStart = performance.now();
      try {
        const res = await fetch(`${baseUrl}${path}`, { method: 'GET' });
        await res.arrayBuffer();
        const elapsed = performance.now() - reqStart;
        latencies.push(elapsed);
        if (res.ok) okCount += 1;
        else errorCount += 1;
      } catch {
        latencies.push(performance.now() - reqStart);
        errorCount += 1;
      }
    }
  }

  const workers = Array.from({ length: Math.min(concurrency, totalRequests) }, () => worker());
  await Promise.all(workers);

  const totalDurationSec = (performance.now() - startedAt) / 1000;
  const sorted = [...latencies].sort((a, b) => a - b);
  return {
    path,
    totalRequests,
    okCount,
    errorCount,
    errorRatePct: Number(((errorCount / totalRequests) * 100).toFixed(2)),
    throughputRps: Number((totalRequests / Math.max(totalDurationSec, 0.001)).toFixed(2)),
    p50Ms: percentile(sorted, 50),
    p95Ms: percentile(sorted, 95),
    durationSec: Number(totalDurationSec.toFixed(3)),
  };
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const safeBaseUrl = assertLocalBaseUrl(opts.baseUrl);
  const endpoints = ['/api/v1/health', '/api/v1/catalog/products'];

  if (opts.dryRun) {
    console.log(
      JSON.stringify(
        {
          mode: 'dry-run',
          safeBaseUrl,
          concurrency: opts.concurrency,
          requestsPerEndpoint: opts.requestsPerEndpoint,
          endpoints,
          safetyGuard: 'local-only-verified',
        },
        null,
        2,
      ),
    );
    return;
  }

  const results = [];
  for (const endpoint of endpoints) {
    results.push(await runEndpointBenchmark(safeBaseUrl, endpoint, opts.requestsPerEndpoint, opts.concurrency));
  }

  console.log(JSON.stringify({ mode: 'live-local', safeBaseUrl, results }, null, 2));
  const hasFailures = results.some((r) => r.errorCount > 0);
  if (hasFailures) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : String(err));
  process.exitCode = 1;
});
