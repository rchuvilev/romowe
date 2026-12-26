import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { greet, parseArgs } from './index.js';

const pkg = JSON.parse(
  readFileSync(fileURLToPath(new URL('../package.json', import.meta.url)), 'utf8')
);

const USAGE = `${pkg.name} v${pkg.version} — ${pkg.description}

Usage:
  npx ${pkg.name} [name]
  npx ${pkg.name} --name <name>

Options:
  -h, --help       Show this help
  -v, --version    Print version
      --json       Machine-readable output
`;

/**
 * Pure entry point: returns an exit code, writes through the injected io.
 * Tests call this directly instead of spawning a process.
 *
 * @param {string[]} argv            arguments after `node bin/romowe.js`
 * @param {{out:(s:string)=>void, err:(s:string)=>void}} [io]
 * @returns {number} exit code
 */
export function run(argv = [], io = {}) {
  const out = io.out ?? ((s) => process.stdout.write(`${s}\n`));
  const err = io.err ?? ((s) => process.stderr.write(`${s}\n`));

  const short = new Set(argv.filter((a) => a.startsWith('-') && !a.startsWith('--')));
  const { options, positionals } = parseArgs(argv);

  if (options.help || short.has('-h')) {
    out(USAGE);
    return 0;
  }
  if (options.version || short.has('-v')) {
    out(pkg.version);
    return 0;
  }

  const name = positionals[0] ?? (typeof options.name === 'string' ? options.name : undefined);

  try {
    const message = greet(name);
    out(options.json ? JSON.stringify({ ok: true, message }) : message);
    return 0;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    err(options.json ? JSON.stringify({ ok: false, error: message }) : `error: ${message}`);
    return 1;
  }
}
