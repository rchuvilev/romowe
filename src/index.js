/**
 * Library core. Keep this free of process/argv/console so it stays testable
 * and importable: `import { greet } from 'romowe'`.
 */

/**
 * @param {string} [name]
 * @returns {string}
 */
export function greet(name = 'world') {
  if (typeof name !== 'string') {
    throw new TypeError(`greet() expects a string, got ${typeof name}`);
  }
  const trimmed = name.trim();
  return `Hello, ${trimmed === '' ? 'world' : trimmed}!`;
}

/**
 * Minimal argv parser: --key=value, --key value, --flag, -- passthrough.
 * @param {string[]} argv
 * @returns {{ options: Record<string, string|boolean>, positionals: string[] }}
 */
export function parseArgs(argv) {
  const options = {};
  const positionals = [];
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--') {
      positionals.push(...argv.slice(i + 1));
      break;
    }
    if (!arg.startsWith('--')) {
      positionals.push(arg);
      continue;
    }
    const body = arg.slice(2);
    const eq = body.indexOf('=');
    if (eq !== -1) {
      options[body.slice(0, eq)] = body.slice(eq + 1);
      continue;
    }
    const next = argv[i + 1];
    if (next !== undefined && !next.startsWith('--')) {
      options[body] = next;
      i += 1;
    } else {
      options[body] = true;
    }
  }
  return { options, positionals };
}
