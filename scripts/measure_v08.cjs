// Optional browser check. Install Playwright and Chrome, then run node scripts/measure_v08.cjs.
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { chromium } = require('playwright');

const root = path.resolve(__dirname, '..');
const target = pathToFileURL(path.join(root, 'app/index.html'));
const output = path.join(root, 'docs/evidence/v08-browser.json');
const trialsPerMode = 10;
const limitMs = 10000;
const viewports = { desktop: { width: 1440, height: 900 }, narrow: { width: 390, height: 844 } };
const round = n => Math.round(n * 1000) / 1000;

function armPaintProbe() {
  const result = document.querySelector('#buyerResult');
  if (!PerformanceObserver.supportedEntryTypes.includes('element')) {
    throw new Error('Chromium Element Timing is required for first-text-paint measurements.');
  }
  let submitTime;
  document.querySelector('#buyerForm').addEventListener('submit', event => {
    submitTime = event.timeStamp;
  }, { once: true, capture: true });

  window.v08PaintResult = new Promise((resolve, reject) => {
    const tag = 'v08-source-outage-notice';
    const mutations = new MutationObserver(() => {
      const notice = result.querySelector('.notice.error');
      if (notice && notice.textContent.includes('listing evidence source is unavailable')) {
        notice.setAttribute('elementtiming', tag);
        mutations.disconnect();
      }
    });
    mutations.observe(result, { childList: true, subtree: true });
    const observer = new PerformanceObserver(list => {
      const entry = list.getEntries().find(item => item.identifier === tag);
      if (!entry) return;
      clearTimeout(deadline);
      observer.disconnect();
      mutations.disconnect();
      const rect = entry.intersectionRect;
      resolve({ submitTime, firstRender: entry.renderTime, visibleWidth: rect.width, visibleHeight: rect.height });
    });
    observer.observe({ type: 'element' });
    const deadline = setTimeout(() => {
      observer.disconnect();
      mutations.disconnect();
      reject(new Error('No rendered source-outage text observed in 15 seconds.'));
    }, 15000);
  });
}

async function selectSource(page, available) {
  await page.locator('#siteMore summary').click();
  await page.locator('[data-view="evidence"]').click();
  await page.locator('#sourceAvailable').setChecked(available);
  await page.locator('.site-nav [data-view="buyer"]').click();
}

async function runTrial(page, mode, viewportName, trial) {
  await page.setViewportSize(viewports[viewportName]);
  const url = new URL(target);
  if (mode === 'indexed') url.searchParams.set('retrieval', 'indexed');
  await page.goto(url.href);
  await page.locator('.site-nav [data-view="buyer"]').click();
  await page.locator('#buyerExample').click();
  const submit = page.locator('#buyerForm button[type=submit]');
  const metrics = page.locator('#buyerResult .metric-value');
  const execution = async () => JSON.parse(await page.locator('#executionJson').textContent());
  await submit.click();
  const baseline = await execution();
  assert.equal(baseline.retrievalMode, mode);
  assert.equal(baseline.result.status, 'supported');
  assert.equal(baseline.result.totalMatches, 44);
  assert.deepEqual([baseline.result.range.low, baseline.result.range.high], [22950, 27000]);
  await selectSource(page, false);
  assert.equal(await metrics.count(), 0);
  assert.equal(await page.locator('#buyerResult .notice.error').count(), 0);
  await page.evaluate(armPaintProbe);
  await submit.click();
  const measured = await page.evaluate(() => window.v08PaintResult);
  const failure = await execution();
  assert.equal(failure.result.status, 'source-unavailable');
  assert.equal(failure.result.range, null);
  assert.equal(await metrics.count(), 0);
  assert.match(await page.locator('#buyerResult .notice.error').innerText(), /source is unavailable.+retry/i);
  assert.ok(measured.visibleWidth > 0 && measured.visibleHeight > 0);
  assert.ok(Number.isFinite(measured.submitTime) && measured.firstRender >= measured.submitTime);
  await selectSource(page, true);
  await submit.click();
  const recovery = await execution();
  assert.deepEqual(recovery.result.range, baseline.result.range);
  assert.equal(recovery.result.totalMatches, baseline.result.totalMatches);
  assert.equal(recovery.result.status, 'supported');
  return {
    mode, viewport: viewportName, trial, submitMs: round(measured.submitTime),
    firstNoticeRenderMs: round(measured.firstRender),
    submitToRenderMs: round(measured.firstRender - measured.submitTime),
    noticeVisible: true, rangeWithheld: true, recoveryMatchedBaseline: true
  };
}

async function main() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  try {
    const page = await browser.newPage();
    const samples = [];
    for (let trial = 1; trial <= trialsPerMode; trial++) {
      const viewportName = trial % 2 === 1 ? 'desktop' : 'narrow';
      for (const mode of ['direct', 'indexed']) samples.push(await runTrial(page, mode, viewportName, trial));
    }
    const sha256 = {};
    for (const file of ['app/index.html', 'app/app.js', 'app/core.js', 'app/styles.css', 'app/data/cars-data.js']) {
      sha256[file] = crypto.createHash('sha256').update(fs.readFileSync(path.join(root, file))).digest('hex');
    }
    const pass = samples.every(sample => sample.submitToRenderMs <= limitMs);
    const evidence = {
      recordedAt: new Date().toISOString(), test: 'SR-O-004 / V08 buyer source-unavailable notice',
      environment: { browser: 'Headless Chrome ' + browser.version(), playwright: require('playwright/package.json').version,
        os: os.platform() + ' ' + os.release(), viewports, transport: 'local file', sha256 },
      method: {
        prerequisite: 'Uncheck Listing source available in the Engineering evidence view before submitting an in-scope buyer query.',
        submit: 'Browser timestamp of the buyer form submit event, before its application handler.',
        firstNotice: 'PerformanceElementTiming.renderTime for the new source-unavailable notice text intersecting the viewport. All per-trial events use the same document time origin.',
        controls: 'Default 2020 Toyota Camry SE fixture, 44 matches, $22,950-$27,000 before and after the simulated outage. Every failure must show a retry notice, zero price metrics and a null range.',
        scope: 'Local prototype with bundled data already loaded. The source switch simulates unavailability. Desktop and narrow viewports alternate, with five trials for each route and viewport.'
      },
      limitMs, trialsPerMode, allSubmitToRenderWithinLimit: pass,
      maximumSubmitToRenderMs: Math.max(...samples.map(sample => sample.submitToRenderMs)),
      samples
    };
    fs.writeFileSync(output, JSON.stringify(evidence, null, 2) + '\n');
    assert.ok(pass, 'A first visible source-outage notice exceeded the 10 s limit.');
    console.log(samples.length + ' rendered notices verified; maximum submit-to-render ' + evidence.maximumSubmitToRenderMs + ' ms.');
  } finally {
    await browser.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });

