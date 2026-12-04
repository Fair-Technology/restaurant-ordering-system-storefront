// Regenerates staticwebapp.config.json's `globalHeaders` from api/src/lib/securityHeaders.js (the single source).
// `--check`: write nothing; exit 1 if the file on disk is out of date.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { SECURITY_HEADERS } from '../api/src/lib/securityHeaders.js';

const path = fileURLToPath(new URL('../staticwebapp.config.json', import.meta.url));
const raw = readFileSync(path, 'utf8');
const config = JSON.parse(raw);

if (process.argv.includes('--check')) {
  const onDisk = config.globalHeaders ?? {};
  const keys = new Set([...Object.keys(SECURITY_HEADERS), ...Object.keys(onDisk)]);
  const diffs = [];
  for (const k of keys) {
    if (SECURITY_HEADERS[k] !== onDisk[k]) {
      diffs.push(`  ${k}\n    - on disk:  ${onDisk[k]}\n    + expected: ${SECURITY_HEADERS[k]}`);
    }
  }
  if (diffs.length) {
    console.error(`staticwebapp.config.json globalHeaders is out of date. Run: npm run generate:swa-config\n${diffs.join('\n')}`);
    process.exit(1);
  }
  console.log('staticwebapp.config.json globalHeaders is up to date.');
} else {
  // Splice only the globalHeaders block so the rest of the file keeps its hand-formatted layout.
  const block = JSON.stringify({ ...SECURITY_HEADERS }, null, 2).replace(/\n/g, '\n  ');
  const re = /"globalHeaders":\s*\{[^}]*\}/;
  if (!re.test(raw)) throw new Error('globalHeaders block not found in staticwebapp.config.json');
  const out = raw.replace(re, () => `"globalHeaders": ${block}`);
  writeFileSync(path, out);
  console.log('staticwebapp.config.json globalHeaders regenerated.');
}
