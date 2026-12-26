# romowe

Clean Node.js boilerplate for a package that is meant to be **run with `npx`** and
**imported as a library**. No build step, no bundler, no TypeScript — plain ESM on
Node 18+, tested with the built-in `node --test`.

## Use it

```sh
npx romowe
npx romowe Roman
npx romowe --name Roman --json
npx romowe --help
```

As a library:

```js
import { greet } from 'romowe';

greet('Roman'); // 'Hello, Roman!'
```

## Layout

```
bin/romowe.js   #!/usr/bin/env node shim — sets process.exitCode, nothing else
src/cli.js      run(argv, io) -> exit code. No process globals, so it is testable
src/index.js    library core: greet(), parseArgs(). No console, no argv
test/           node --test, covering both the module and the real bin process
```

The split matters: `run()` takes `argv` and an `io` sink and **returns** an exit
code instead of calling `process.exit`. That is what lets the CLI tests assert on
output without spawning a process — while one guard test still spawns the real bin,
because an importable module proves nothing about what `npx` actually executes.

## Develop

```sh
npm test            # node --test test/
npm start -- Roman  # run the CLI from source
```

## Publish

```sh
npm version patch   # bumps package.json + package-lock.json, creates the tag
npm publish         # prepublishOnly runs the tests first
git push --follow-tags
```

Verify a release by **installing it**, not by reading registry metadata — metadata
appears up to a minute before the tarball is downloadable:

```sh
mkdir -p /tmp/verify && cd /tmp/verify && npm init -y >/dev/null
npm install --prefix . romowe
./node_modules/.bin/romowe --version
```

`npm install` in a directory without a `package.json` silently installs into the
global prefix and still prints `changed 1 package` — hence the `npm init` and the
explicit `--prefix`.

## Submodules

This repo vendors four sibling projects as git submodules:

| path | repo |
|---|---|
| `ragana/` | https://github.com/rchuvilev/ragana |
| `laima/` | https://github.com/rchuvilev/laima |
| `daines/` | https://github.com/rchuvilev/daines |
| `vaidelots/` | https://github.com/rchuvilev/vaidelots |

```sh
git clone --recurse-submodules https://github.com/rchuvilev/romowe.git
# or, in an existing clone:
git submodule update --init --recursive
```

They are excluded from the npm tarball via `files` in `package.json`.

## License

MIT
