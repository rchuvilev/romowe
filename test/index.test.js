import { test } from 'node:test';
import assert from 'node:assert/strict';
import { greet, parseArgs } from '../src/index.js';

test('greet defaults to world', () => {
  assert.equal(greet(), 'Hello, world!');
});

test('greet uses the given name', () => {
  assert.equal(greet('Roman'), 'Hello, Roman!');
});

test('greet treats whitespace-only as empty', () => {
  assert.equal(greet('   '), 'Hello, world!');
});

test('greet rejects non-strings', () => {
  assert.throws(() => greet(42), TypeError);
});

test('parseArgs reads --key=value', () => {
  assert.deepEqual(parseArgs(['--name=Roman']).options, { name: 'Roman' });
});

test('parseArgs reads --key value', () => {
  assert.deepEqual(parseArgs(['--name', 'Roman']).options, { name: 'Roman' });
});

test('parseArgs treats a trailing --key as a boolean flag', () => {
  assert.deepEqual(parseArgs(['--json']).options, { json: true });
});

test('parseArgs does not swallow the next flag as a value', () => {
  const { options } = parseArgs(['--json', '--name', 'Roman']);
  assert.deepEqual(options, { json: true, name: 'Roman' });
});

test('parseArgs collects positionals', () => {
  assert.deepEqual(parseArgs(['Roman', '--json']).positionals, ['Roman']);
});

test('parseArgs passes everything after -- through', () => {
  assert.deepEqual(parseArgs(['--', '--not-a-flag']).positionals, ['--not-a-flag']);
});
