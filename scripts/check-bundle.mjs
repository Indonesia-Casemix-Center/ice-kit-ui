#!/usr/bin/env node
// Fails if the main entry statically pulls in Cornerstone (it must only load through the lazy DICOM chunk).
// Run after `yarn build` (tsup writes dist/metafile-esm.json).
import { readFileSync } from 'node:fs';

const meta = JSON.parse(readFileSync('dist/metafile-esm.json', 'utf8'));
const entry = Object.keys(meta.outputs).find((k) => /dist\/index\.js$/.test(k));
if (!entry) throw new Error('dist/index.js not found in metafile');

const seen = new Set();
const bad = [];
(function walk(file) {
  if (seen.has(file)) return;
  seen.add(file);
  for (const imp of meta.outputs[file]?.imports ?? []) {
    if (imp.kind === 'dynamic-import') continue; // lazy chunks are allowed to use cornerstone
    if (/@cornerstonejs\//.test(imp.path)) bad.push(`${file} -> ${imp.path}`);
    else if (meta.outputs[imp.path]) walk(imp.path);
  }
})(entry);

if (bad.length) {
  console.error('FAIL: main entry statically imports cornerstone:\n' + bad.join('\n'));
  process.exit(1);
}
console.log(`check-bundle: OK (${seen.size} chunk(s) reachable statically from index, no cornerstone)`);
