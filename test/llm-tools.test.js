import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GLOBAL_LLM_TOOLS, installedLlmTools, isLlmToolInstalled } from '../lib/llm/index.js';

const probe =
  (...present) =>
  (cmd) =>
    present.includes(cmd);

test('every LLM tool declares the binaries that mark it installed', () => {
  for (const tool of GLOBAL_LLM_TOOLS) assert.ok(tool.bins.length > 0, tool.name);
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
