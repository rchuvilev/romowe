import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { run } from '../src/cli.js';

const BIN = fileURLToPath(new URL('../bin/romowe.js', import.meta.url));
const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')
);

function capture(argv) {
  const out = [];
  const err = [];
  const code = run(argv, { out: (s) => out.push(s), err: (s) => err.push(s) });
  return { code, out: out.join('\n'), err: err.join('\n') };
}

test('no arguments greets the world and exits 0', () => {
  const r = capture([]);
  assert.equal(r.code, 0);
  assert.equal(r.out, 'Hello, world!');
});

test('positional name wins', () => {
  assert.equal(capture(['Roman']).out, 'Hello, Roman!');
});

test('--name works too', () => {
  assert.equal(capture(['--name', 'Roman']).out, 'Hello, Roman!');
});

test('--json emits parseable output', () => {
  const r = capture(['Roman', '--json']);
  assert.deepEqual(JSON.parse(r.out), { ok: true, message: 'Hello, Roman!' });
});

test('--version prints the package version', () => {
  assert.equal(capture(['--version']).out, pkg.version);
});

test('--help mentions usage and exits 0', () => {
  const r = capture(['--help']);
  assert.equal(r.code, 0);
  assert.match(r.out, /Usage:/);
});

test('-h short flag works', () => {
  assert.match(capture(['-h']).out, /Usage:/);
});

// Guard: the installed-binary path, not just the imported module. A bin that
// is unreadable/unparseable by a real `node bin/...` invocation is exactly the
// failure npx users would hit first.
test('the bin runs under a real node process', () => {
  const stdout = execFileSync(process.execPath, [BIN, 'Roman'], { encoding: 'utf8' });
  assert.equal(stdout.trim(), 'Hello, Roman!');
});

test('the bin reports its version', () => {
  const stdout = execFileSync(process.execPath, [BIN, '--version'], { encoding: 'utf8' });
  assert.equal(stdout.trim(), pkg.version);
});
