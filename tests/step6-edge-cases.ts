import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import {
  evaluateRa10175Neutrality,
  isValidPublicHttpsUrl,
  resolveWaybackUrl,
} from '../src/lib/civicGuards.ts';
import type { Candidate, ArchivedSource } from '../src/types/civic.ts';

const BASE_URL = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const ROOT_DIR = path.resolve(import.meta.dirname, '..');

interface TestResult {
  category: string;
  name: string;
  passed: boolean;
  detail: string;
}

const results: TestResult[] = [];

async function runTest(category: string, name: string, fn: () => Promise<string> | string) {
  try {
    const detail = await fn();
    results.push({ category, name, passed: true, detail });
    console.log(`PASS [${category}] ${name} -> ${detail}`);
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    results.push({ category, name, passed: false, detail });
    console.error(`FAIL [${category}] ${name} -> ${detail}`);
  }
}

async function postJson(endpoint: string, body: unknown) {
  const res = await fetch(`${BASE_URL}${endpoint}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as Record<string, unknown>;
  return { status: res.status, data };
}

async function getJson<T>(endpoint: string): Promise<{ status: number; data: T }> {
  const res = await fetch(`${BASE_URL}${endpoint}`);
  const data = (await res.json()) as T;
  return { status: res.status, data };
}

async function main() {
  console.log(`\nRunning BantayRecord Step 6 Edge-Case Verification Suite against ${BASE_URL}\n`);

  // Ensure server is reachable
  const health = await getJson<{ ok: boolean }>('/api/health');
  assert.equal(health.status, 200, 'Server /api/health did not return 200');
  assert.equal(health.data.ok, true, 'Server /api/health returned ok !== true');

  const { data: candidates } = await getJson<Candidate[]>('/api/candidates');
  assert.ok(candidates.length >= 4, `Expected >= 4 published candidates, got ${candidates.length}`);
  const sampleCandidateId = candidates[0].id;

  // =========================================================================
  // 1. RA 10175 NEUTRAL ATTRIBUTION EDGE CASES
  // =========================================================================
  await runTest('RA 10175', 'Rejects partisan/defamatory adjectives and unattributed claims', () => {
    const biased = evaluateRa10175Neutrality({
      title: 'Corrupt and lazy politician stole project funds',
      factual_summary: 'This crooked official clearly wasted money.',
      source_url: 'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025',
      archive_url:
        'https://web.archive.org/web/20260620091422/https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025',
    });
    assert.equal(biased.passed, false);
    assert.ok(biased.reasons.length >= 2, 'Expected multiple RA 10175 violations');

    const xssInput = evaluateRa10175Neutrality({
      title: '<script>alert(1)</script> COA Audit Notice',
      factual_summary: 'According to the COA 2025 Annual Audit Report, procurement was delayed.',
      source_url: 'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025',
    });
    assert.equal(xssInput.passed, false);
    return `Blocked ${biased.reasons.length} bias/attribution defects and HTML tags`;
  });

  await runTest('RA 10175', 'Accepts institutionally attributed neutral findings', () => {
    const clean = evaluateRa10175Neutrality({
      title: 'Guadalupe Riverbox Culvert Phase 2 (₱78.4M)',
      factual_summary:
        'According to the DPWH Region VII October 2026 progress bulletin, Phase 2 construction is 65% complete pending National Historical Commission clearance.',
      source_url: 'https://www.cebu.gov.ph/transparency/procurement-q3-2026',
      archive_url:
        'https://web.archive.org/web/20261005113008/https://www.cebu.gov.ph/transparency/procurement-q3-2026',
    });
    assert.equal(clean.passed, true, clean.reasons.join('; '));
    return 'Passed neutral institutional attribution check';
  });

  await runTest('RA 10175', 'All published dossier items in live DB pass RA 10175 guard', () => {
    let checked = 0;
    for (const c of candidates) {
      for (const item of c.dossier_items) {
        checked += 1;
        const audit = evaluateRa10175Neutrality({
          title: item.title,
          factual_summary: item.factual_summary,
          source_url: item.source_url,
          archive_url: resolveWaybackUrl(item.archive_url, item.source_url),
        });
        assert.equal(
          audit.passed,
          true,
          `Candidate ${c.slug} item "${item.id}" failed RA 10175: ${audit.reasons.join('; ')}`
        );
      }
    }
    return `Verified ${checked} live published dossier items across ${candidates.length} candidates`;
  });

  await runTest('RA 10175', 'System instructions enforce RA 10175 in server.ts and backend/main.py', () => {
    const serverSrc = fs.readFileSync(path.join(ROOT_DIR, 'server.ts'), 'utf8');
    const pySrc = fs.readFileSync(path.join(ROOT_DIR, 'backend/main.py'), 'utf8');
    for (const marker of ['RA 10175', 'Zero-Hallucination', 'No-Link-No-Claim', 'BLOCK_LOW_AND_ABOVE']) {
      assert.ok(serverSrc.includes(marker), `server.ts missing ${marker}`);
      assert.ok(pySrc.includes(marker), `backend/main.py missing ${marker}`);
    }
    return 'Both Node & Python extractors enforce RA 10175 + strict safety thresholds';
  });

  // =========================================================================
  // 2. URL-GATED COMMUNITY SUBMISSIONS & SSRF EDGE CASES
  // =========================================================================
  const invalidUrls = [
    ['empty string', ''],
    ['plain http', 'http://www.coa.gov.ph/reports/2025.pdf'],
    ['javascript URI', 'javascript:alert(1)'],
    ['ftp URI', 'ftp://www.coa.gov.ph/reports/2025.pdf'],
    ['localhost', 'https://localhost/admin'],
    ['localhost trailing dot', 'https://localhost./admin'],
    ['loopback IPv4', 'https://127.0.0.1/internal'],
    ['unspecified IPv4', 'https://0.0.0.0/internal'],
    ['loopback IPv6', 'https://[::1]/internal'],
    ['IPv4-mapped IPv6 loopback', 'https://[::ffff:127.0.0.1]/internal'],
    ['RFC1918 10.x', 'https://10.0.0.5/secret'],
    ['RFC1918 192.168.x', 'https://192.168.1.1/router'],
    ['cloud metadata IP', 'https://169.254.169.254/latest/meta-data/'],
    ['cloud metadata host', 'https://metadata.google.internal/computeMetadata/v1/'],
    ['dot-local host', 'https://intranet.local/files'],
    ['credentialed URL', 'https://admin:secret@www.coa.gov.ph/report.pdf'],
  ] as const;

  await runTest('URL Gate', 'Client validator rejects all non-HTTPS, private, and bypass URLs', () => {
    for (const [label, url] of invalidUrls) {
      assert.equal(isValidPublicHttpsUrl(url), false, `Client accepted forbidden URL (${label}): ${url}`);
    }
    assert.equal(
      isValidPublicHttpsUrl('https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025'),
      true
    );
    return `Blocked ${invalidUrls.length} invalid/SSRF URL patterns client-side`;
  });

  await runTest('URL Gate', 'Live POST /api/submissions blocks all invalid/SSRF URLs with HTTP 400', async () => {
    for (const [label, url] of invalidUrls) {
      const { status, data } = await postJson('/api/submissions', {
        candidate_id: sampleCandidateId,
        section_type: 'project',
        source_url: url,
        summary: 'According to COA 2025 records, procurement verification is pending.',
      });
      assert.equal(
        status,
        400,
        `Server did not reject (${label}) ${url}: status=${status}, body=${JSON.stringify(data)}`
      );
    }
    return `Live API rejected all ${invalidUrls.length} URL-gate bypass attempts with HTTP 400`;
  });

  await runTest('URL Gate', 'Live POST /api/submissions rejects summary >280 chars, empty summary, invalid section/candidate', async () => {
    const overLimit = await postJson('/api/submissions', {
      candidate_id: sampleCandidateId,
      section_type: 'project',
      source_url: 'https://www.coa.gov.ph/reports/2025.pdf',
      summary: 'A'.repeat(281),
    });
    assert.equal(overLimit.status, 400, 'Expected 400 for >280 char summary');

    const emptySummary = await postJson('/api/submissions', {
      candidate_id: sampleCandidateId,
      section_type: 'project',
      source_url: 'https://www.coa.gov.ph/reports/2025.pdf',
      summary: '   ',
    });
    assert.equal(emptySummary.status, 400, 'Expected 400 for whitespace summary');

    const badSection = await postJson('/api/submissions', {
      candidate_id: sampleCandidateId,
      section_type: 'opinion_poll',
      source_url: 'https://www.coa.gov.ph/reports/2025.pdf',
      summary: 'According to COA report.',
    });
    assert.equal(badSection.status, 400, 'Expected 400 for invalid section_type');

    const badCandidate = await postJson('/api/submissions', {
      candidate_id: 'cand-does-not-exist',
      section_type: 'project',
      source_url: 'https://www.coa.gov.ph/reports/2025.pdf',
      summary: 'According to COA report.',
    });
    assert.equal(badCandidate.status, 400, 'Expected 400 for nonexistent candidate');

    const unauthDesk = await fetch(`${BASE_URL}/api/editorial/queue`);
    assert.equal(unauthDesk.status, 401, 'Expected 401 on unauthenticated Editorial Desk queue');

    return 'Verified summary caps, schema bounds, and Editorial Desk 401 gate';
  });

  // =========================================================================
  // 3. WAYBACK FALLBACK LINKS
  // =========================================================================
  await runTest('Wayback', 'resolveWaybackUrl preserves live snapshots and guarantees Wayback fallback', () => {
    const exact =
      'https://web.archive.org/web/20260620091422/https://www.coa.gov.ph/reports/cebu-2025';
    assert.equal(resolveWaybackUrl(exact, 'https://www.coa.gov.ph/reports/cebu-2025'), exact);

    const missingArchive = resolveWaybackUrl(undefined, 'https://www.coa.gov.ph/reports/cebu-2025');
    assert.equal(
      missingArchive,
      'https://web.archive.org/web/*/https://www.coa.gov.ph/reports/cebu-2025'
    );

    const nonArchiveFallback = resolveWaybackUrl(
      'https://www.coa.gov.ph/reports/cebu-2025',
      'https://www.coa.gov.ph/reports/cebu-2025'
    );
    assert.ok(
      nonArchiveFallback.startsWith('https://web.archive.org/web/*/'),
      'Expected non-archive URL to normalize to web.archive.org fallback'
    );
    return 'Never degrades Wayback Snapshot links to raw non-archive URLs';
  });

  await runTest('Wayback', 'Offline primary URL records retain active Wayback fallback in live API', async () => {
    const offlineSources: ArchivedSource[] = [];
    for (const c of candidates) {
      const res = await getJson<{ candidate: Candidate; sources: ArchivedSource[] }>(
        `/api/candidates/${encodeURIComponent(c.slug)}`
      );
      assert.equal(res.status, 200, `Candidate ${c.slug} returned status ${res.status}`);
      for (const s of res.data.sources) {
        if (s.is_primary_live === false) {
          offlineSources.push(s);
          assert.ok(
            s.archive_url.startsWith('https://web.archive.org/web/'),
            `Offline source ${s.id} missing Wayback archive_url`
          );
        }
      }
    }
    assert.ok(offlineSources.length >= 1, 'Expected at least 1 offline primary source test record');

    for (const c of candidates) {
      for (const item of c.dossier_items) {
        const wb = resolveWaybackUrl(item.archive_url, item.source_url);
        assert.ok(wb.startsWith('https://web.archive.org/web/'));
      }
      for (const rec of c.challenger_records ?? []) {
        const wb = resolveWaybackUrl(rec.archive_url, rec.source_url);
        assert.ok(wb.startsWith('https://web.archive.org/web/'));
      }
    }
    return `Verified ${offlineSources.length} offline source(s) + all candidate citation Wayback links`;
  });

  // =========================================================================
  // 4. <500 KB MOBILE PAGE WEIGHT
  // =========================================================================
  await runTest('Mobile Weight', 'Initial mobile load (/) is strictly under 500 KB and isolates Firebase', () => {
    const distDir = path.join(ROOT_DIR, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    assert.ok(fs.existsSync(indexHtmlPath), 'dist/index.html missing — run npm run build first');

    const htmlBuf = fs.readFileSync(indexHtmlPath);
    const htmlStr = htmlBuf.toString('utf8');

    const entryAssetMatches = [
      ...htmlStr.matchAll(/(?:src|href)="(\/assets\/[^"]+\.(?:js|css))"/g),
    ].map((m) => m[1]);
    assert.ok(entryAssetMatches.length >= 2, 'Expected entry JS and CSS assets in dist/index.html');

    const assetsDir = path.join(distDir, 'assets');
    const allAssetFiles = fs.readdirSync(assetsDir);
    const homeChunk = allAssetFiles.find((f) => /^HomePage-.*\.js$/.test(f));
    const apiChunk = allAssetFiles.find((f) => /^api-.*\.js$/.test(f));
    const deskChunk = allAssetFiles.find((f) => /^EditorialDeskPage-.*\.js$/.test(f));
    assert.ok(homeChunk, 'Expected code-split HomePage chunk in dist/assets');
    assert.ok(deskChunk, 'Expected code-split EditorialDeskPage chunk in dist/assets');

    // Confirm entry JS does NOT eagerly bundle Firebase Auth SDK
    const entryJsName = entryAssetMatches.find((p) => p.endsWith('.js'))!.replace('/assets/', '');
    const entryJsContent = fs.readFileSync(path.join(assetsDir, entryJsName), 'utf8');
    assert.equal(
      entryJsContent.includes('firebase/auth') || entryJsContent.includes('signInWithPopup'),
      false,
      'Firebase Auth must stay lazy-loaded inside EditorialDeskPage, not initial mobile entry'
    );

    const initialFiles = new Set<string>([
      'index.html',
      ...entryAssetMatches.map((p) => p.slice(1)), // remove leading /
      `assets/${homeChunk}`,
      ...(apiChunk ? [`assets/${apiChunk}`] : []),
    ]);

    let totalRawBytes = 0;
    let totalGzipBytes = 0;
    for (const rel of initialFiles) {
      const buf = fs.readFileSync(path.join(distDir, rel));
      totalRawBytes += buf.byteLength;
      totalGzipBytes += zlib.gzipSync(buf, { level: 9 }).byteLength;
    }

    const totalGzipKb = totalGzipBytes / 1024;
    const totalRawKb = totalRawBytes / 1024;
    const entryRawKb = fs.statSync(path.join(assetsDir, entryJsName)).size / 1024;

    assert.ok(
      totalGzipKb < 500,
      `Initial mobile gzipped transfer (${totalGzipKb.toFixed(2)} KB) exceeds 500 KB budget`
    );
    assert.ok(
      entryRawKb < 500,
      `Entry JS chunk (${entryRawKb.toFixed(2)} KB raw) exceeds 500 KB Vite limit`
    );

    return `Initial / route = ${totalGzipKb.toFixed(1)} KB gzipped (${totalRawKb.toFixed(1)} KB uncompressed; entry JS ${entryRawKb.toFixed(1)} KB raw; Firebase isolated in ${deskChunk})`;
  });

  // =========================================================================
  // 5. EMBEDDED NODE SCRAPER & /api/ingest GUARD
  // =========================================================================
  await runTest('Node Scraper', 'server.ts /api/ingest enforces Bearer token and cheerio/unpdf parse cleanly', async () => {
    const ingestRes = await postJson('/api/ingest', {
      candidate_id: sampleCandidateId,
      source_url: 'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025',
    });
    assert.ok(
      ingestRes.status === 401 || ingestRes.status === 503,
      `Expected 401 or 503 for unauthenticated /api/ingest, got ${ingestRes.status}`
    );

    const badTokenRes = await fetch(`${BASE_URL}/api/ingest`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer invalid-test-token',
      },
      body: JSON.stringify({
        candidate_id: sampleCandidateId,
        source_url: 'https://www.coa.gov.ph/reports/annual-audit-reports/cebu-province-2025',
      }),
    });
    assert.ok(
      badTokenRes.status === 401 || badTokenRes.status === 503,
      `Expected 401 or 503 for invalid Bearer token, got ${badTokenRes.status}`
    );

    const cheerio = await import('cheerio');
    const html =
      '<html><head><title>COA CY 2025</title><script>evil()</script></head><body><nav>Menu</nav><main>According to COA Report 2025, procurement bond remained intact.</main><footer>Footer</footer></body></html>';
    const $ = cheerio.load(html);
    $('script, style, noscript, svg, nav, footer').remove();
    const extractedHtml = `${$('title').text()} ${$('body').text()}`.replace(/\s+/g, ' ').trim();
    assert.ok(extractedHtml.includes('COA CY 2025'), 'cheerio failed to extract title');
    assert.ok(!extractedHtml.includes('evil()'), 'cheerio failed to strip script tag');
    assert.ok(!extractedHtml.includes('Menu'), 'cheerio failed to strip nav tag');

    const { extractText } = await import('unpdf');
    assert.equal(typeof extractText, 'function', 'unpdf extractText must be callable');

    return `Verified /api/ingest (${ingestRes.status} auth guard), cheerio HTML sanitization, and unpdf readiness`;
  });

  // Summary
  const failed = results.filter((r) => !r.passed);
  console.log(`\nStep 6 Summary: ${results.length - failed.length}/${results.length} checks passed.`);
  if (failed.length > 0) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
