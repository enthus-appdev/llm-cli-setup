import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const LIB = path.join(import.meta.dirname, '..', 'lib');

const sources = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return sources(full);
    return entry.name.endsWith('.js') ? [full] : [];
  });

// Host tools such as environment-setup import this package into their own
// process. A Go setting written to process.env replaces the host's value for
// every later `go` call in that process, so installers pass Go settings per
// command (`env: { ...process.env, GOPRIVATE }` or a `GOPRIVATE=… go install`
// prefix) instead.
test('no module assigns Go module settings to process.env', () => {
  const offenders = sources(LIB).filter((file) =>
    /process\.env(?:\.(GOPRIVATE|GONOSUMDB|GONOPROXY|GOFLAGS)|\[['"](GOPRIVATE|GONOSUMDB|GONOPROXY|GOFLAGS)['"]\])\s*=(?!=)/.test(
      fs.readFileSync(file, 'utf8')
    )
  );
  assert.deepEqual(
    offenders.map((file) => path.relative(LIB, file)),
    []
  );
});
