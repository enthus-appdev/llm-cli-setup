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
} from '../lib/llm/index.js';

const probe =
  (...present) =>
  (cmd) =>
    present.includes(cmd);

test('every LLM tool declares the binaries that mark it installed', () => {
  for (const tool of GLOBAL_LLM_TOOLS) {
    assert.ok(Array.isArray(tool.bins), `${tool.name} has a bins array`);
    assert.ok(tool.bins.length > 0, tool.name);
  }
});

test('installedLlmTools keeps only tools with a binary on PATH', () => {
  assert.deepEqual(
    installedLlmTools(probe('claude')).map((t) => t.dir),
    ['.claude']
  );
  assert.deepEqual(
    installedLlmTools(probe('codex', 'agy')).map((t) => t.dir),
    ['.gemini', '.codex']
  );
  assert.deepEqual(installedLlmTools(probe()), []);
});

test('any listed binary counts as installed', () => {
  const antigravity = GLOBAL_LLM_TOOLS.find((t) => t.dir === '.gemini');
  assert.equal(isLlmToolInstalled(antigravity, probe('gemini')), true);
  assert.equal(isLlmToolInstalled(antigravity, probe('codex')), false);
});

test('isLlmToolInstalled is false for a missing tool or empty bins', () => {
  assert.equal(isLlmToolInstalled(undefined, probe('claude')), false);
  assert.equal(isLlmToolInstalled({ name: 'x' }, probe('claude')), false);
  assert.equal(
    isLlmToolInstalled({ name: 'x', bins: [] }, () => true),
    false
  );
});

test('configureLlmTools writes only installed tools', async () => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'llm-tools-gate-'));
  const prevHome = process.env.HOME;
  process.env.HOME = home;
  try {
    assert.equal(await configureLlmTools({ exists: probe('claude') }), true);
    assert.ok(fs.existsSync(path.join(home, '.claude', 'CLAUDE.md')));
    assert.equal(fs.existsSync(path.join(home, '.codex')), false);
    assert.equal(fs.existsSync(path.join(home, '.gemini')), false);
  } finally {
    process.env.HOME = prevHome;
    fs.rmSync(home, { recursive: true, force: true });
  }
});

const withHome = async (fn) => {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'llm-tools-gate-'));
  const prevHome = process.env.HOME;
  process.env.HOME = home;
  try {
    await fn(home);
  } finally {
    process.env.HOME = prevHome;
    fs.rmSync(home, { recursive: true, force: true });
  }
};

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
