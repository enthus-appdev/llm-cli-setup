import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import {
  GLOBAL_LLM_TOOLS,
  configureLlmTools,
  installedLlmTools,
  isLlmToolInstalled,
  CLI_DOCS,
  generateCliToolsBlock,
} from '../lib/llm/index.js';

const probe =
  (...present) =>
  (cmd) =>
    present.includes(cmd);
const noDirs = () => false;

const withHome = async (fn) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'llm-tools-gate-'));
  const saved = { HOME: process.env.HOME, USERPROFILE: process.env.USERPROFILE };
  // os.homedir() reads HOME on POSIX and USERPROFILE on Windows.
  process.env.HOME = home;
  process.env.USERPROFILE = home;
  try {
    await fn(home);
  } finally {
    for (const [key, value] of Object.entries(saved)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
    fs.rmSync(home, { recursive: true, force: true });
  }
};

test('every LLM tool declares the binaries that mark it installed', () => {
  for (const tool of GLOBAL_LLM_TOOLS) {
    assert.ok(Array.isArray(tool.bins), `${tool.name} has a bins array`);
    assert.ok(tool.bins.length > 0, tool.name);
  }
});

test('installedLlmTools keeps tools with a binary on PATH', () => {
  assert.deepEqual(
    installedLlmTools(probe('claude'), noDirs).map((t) => t.dir),
    ['.claude']
  );
  assert.deepEqual(
    installedLlmTools(probe('codex', 'agy'), noDirs).map((t) => t.dir),
    ['.gemini', '.codex']
  );
  assert.deepEqual(installedLlmTools(probe(), noDirs), []);
});

test('an existing config dir counts as installed without a binary', () => {
  const codex = GLOBAL_LLM_TOOLS.find((t) => t.dir === '.codex');
  assert.equal(
    isLlmToolInstalled(codex, probe(), (dir) => dir === '.codex'),
    true
  );
  assert.equal(isLlmToolInstalled(codex, probe(), noDirs), false);
});

test('any listed binary counts as installed', () => {
  const antigravity = GLOBAL_LLM_TOOLS.find((t) => t.dir === '.gemini');
  assert.equal(isLlmToolInstalled(antigravity, probe('gemini'), noDirs), true);
  assert.equal(isLlmToolInstalled(antigravity, probe('codex'), noDirs), false);
});

test('isLlmToolInstalled is false for a missing tool or bad bins', () => {
  assert.equal(isLlmToolInstalled(undefined, probe('claude'), noDirs), false);
  assert.equal(isLlmToolInstalled({ name: 'x' }, probe('claude'), noDirs), false);
  assert.equal(
    isLlmToolInstalled({ name: 'x', bins: [] }, () => true, noDirs),
    false
  );
  assert.equal(
    isLlmToolInstalled({ name: 'x', bins: 'claude' }, () => true, noDirs),
    false
  );
});

test('configureLlmTools writes only installed tools', () =>
  withHome(async (home) => {
    assert.equal(await configureLlmTools({ exists: probe('claude') }), true);
    assert.ok(fs.existsSync(path.join(home, '.claude', 'CLAUDE.md')));
    assert.equal(fs.existsSync(path.join(home, '.codex')), false);
    assert.equal(fs.existsSync(path.join(home, '.gemini')), false);
  }));

test('configureLlmTools refreshes a configured tool whose CLI left PATH', () =>
  withHome(async (home) => {
    fs.mkdirSync(path.join(home, '.codex'));
    fs.writeFileSync(path.join(home, '.codex', 'AGENTS.md'), 'mine\n');
    assert.equal(await configureLlmTools({ exists: probe() }), true);
    const content = fs.readFileSync(path.join(home, '.codex', 'AGENTS.md'), 'utf8');
    assert.match(content, /^mine\n/);
    assert.match(content, /CLI Tools/);
  }));

test('configureLlmTools writes every installed tool', () =>
  withHome(async (home) => {
    assert.equal(await configureLlmTools({ exists: probe('claude', 'codex', 'agy') }), true);
    for (const f of ['.claude/CLAUDE.md', '.gemini/GEMINI.md', '.codex/AGENTS.md']) {
      assert.ok(fs.existsSync(path.join(home, f)), f);
    }
  }));

test('configureLlmTools writes nothing when no tool is installed', () =>
  withHome(async (home) => {
    assert.equal(await configureLlmTools({ exists: probe() }), true);
    assert.deepEqual(fs.readdirSync(home), []);
  }));

// The block is always loaded, the docs are not: a CLI whose doc has safety rules needs its line here.
test('the CLI Tools block lists every CLI whose doc has safety rules', () => {
  const block = generateCliToolsBlock('.claude');
  const guarded = Object.values(CLI_DOCS)
    .filter((doc) => doc.content.includes('### Safety Rules'))
    .map((doc) => doc.name);
  const listed = [...block.matchAll(/^- (\w+)(?: on a production instance)?: /gm)].map((m) => m[1]);
  assert.deepEqual(listed.sort(), ['hcloud', 'm365', 'n8nctl', 'ovhcloud', 'sqlcmd']);
  assert.deepEqual(guarded.sort(), listed);
  for (const check of [
    'sqlcmd config current-context',
    'n8nctl config list',
    'hcloud context active',
  ]) {
    assert.ok(block.includes(`\`${check}\``), `the block names ${check}`);
  }
  assert.match(block, /`atl --context <alias-or-hostname>`/);
});
