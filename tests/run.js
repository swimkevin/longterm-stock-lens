'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');

function runSuite(file) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [path.join(ROOT, 'tests', file)], { stdio: ['ignore', 'pipe', 'pipe'] });
    let buf = '';
    let okCount = 0;
    let failed = false;
    const consume = (data) => {
      buf += data.toString();
      const lines = buf.split('\n');
      buf = lines.pop();
      for (const line of lines) {
        process.stdout.write(line + '\n');
        if (/^ {0,3}ok - /.test(line)) okCount++;
      }
    };
    child.stdout.on('data', consume);
    child.stderr.on('data', (d) => { failed = true; process.stderr.write(d.toString()); });
    child.on('close', (code) => {
      if (buf.length) {
        process.stdout.write(buf + '\n');
        if (/^ {0,3}ok - /.test(buf)) okCount++;
      }
      resolve({ file, okCount, failed: failed || code !== 0, code });
    });
  });
}

(async () => {
  const results = [];
  for (const f of ['smoke.js', 'edge-probe.js', 'golden.js', 'properties.js']) results.push(await runSuite(f));
  const total = results.reduce((n, r) => n + r.okCount, 0);
  const [smoke, edge, golden, properties] = results;

  if (results.some(r => r.failed)) {
    console.error('RUNNER: suite failed — badge/count checks skipped');
    process.exit(1);
  }

  const readme = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const badge = readme.match(/tests-(\d+)%20assertions/);
  const split = readme.match(/\(smoke (\d+) \+ edge probes (\d+) \+ golden (\d+) \+ properties (\d+)\)/);
  const problems = [];
  if (!badge) problems.push('tests badge missing from README');
  else if (parseInt(badge[1], 10) !== total) problems.push('badge says ' + badge[1] + ', suites counted ' + total);
  if (!split) problems.push('per-suite split missing from README');
  else if (parseInt(split[1], 10) !== smoke.okCount || parseInt(split[2], 10) !== edge.okCount ||
    parseInt(split[3], 10) !== golden.okCount || parseInt(split[4], 10) !== properties.okCount) {
    problems.push('README split (' + split[1] + '+' + split[2] + '+' + split[3] + '+' + split[4] + ') disagrees with suites (' + smoke.okCount + '+' + edge.okCount + '+' + golden.okCount + '+' + properties.okCount + ')');
  }
  const arch = fs.readFileSync(path.join(ROOT, 'docs/ARCHITECTURE.md'), 'utf8');
  const bullets = {};
  for (const m of readme.matchAll(/^- \*\*(Smoke|Edge probes|Golden|Properties)\*\* \((\d+)\)/gm)) bullets[m[1]] = parseInt(m[2], 10);
  const bulletWanted = { 'Smoke': smoke.okCount, 'Edge probes': edge.okCount, 'Golden': golden.okCount, 'Properties': properties.okCount };
  for (const [label, runtime] of Object.entries(bulletWanted)) {
    if (bullets[label] === undefined) problems.push('README per-suite list missing ' + label);
    else if (bullets[label] !== runtime) problems.push('README per-suite list ' + label + ' says ' + bullets[label] + ', suites counted ' + runtime);
  }
  const archCount = (file) => {
    const m = arch.match(new RegExp('`tests/' + file.replace(/\./g, '\\.') + '`[^\\n]*?\\((\\d+) assertions'));
    return m ? parseInt(m[1], 10) : null;
  };
  const archCounts = { smoke: archCount('smoke.js'), edge: archCount('edge-probe.js'), golden: archCount('golden.js'), properties: archCount('properties.js') };
  for (const [key, runtime] of [['smoke', smoke.okCount], ['edge', edge.okCount], ['golden', golden.okCount], ['properties', properties.okCount]]) {
    if (archCounts[key] === null) problems.push('ARCHITECTURE.md count missing for ' + key);
    else if (archCounts[key] !== runtime) problems.push('ARCHITECTURE.md ' + key + ' says ' + archCounts[key] + ', suites counted ' + runtime);
  }
  if (problems.length) {
    problems.forEach(p => console.error('RUNNER FAIL - ' + p));
    process.exit(1);
  }
  console.log('RUNNER: README badge and split match runtime counts (' + total + ' = ' + smoke.okCount + ' + ' + edge.okCount + ' + ' + golden.okCount + ' + ' + properties.okCount + ')');
  console.log('RUNNER: ARCHITECTURE.md suite counts match runtime counts');
})().catch((e) => { console.error(e); process.exit(1); });
