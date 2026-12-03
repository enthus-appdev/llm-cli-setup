# CLAUDE.md

This file provides guidance to Claude Code when working with this repository.

## Project Overview

`llm-cli-setup` serves two purposes:

1. **Standalone CLI** (`npm start` / `llm-cli-setup`) - interactive menu for developers to install and configure CLI tools
2. **Library** (`import from '@enthus-appdev/llm-cli-setup'`) - consumed by `environment-setup` to provide CLI tool setup as part of the broader dev environment onboarding

## Two Entry Points

This project has **two separate entry points** that both need updating when adding features:

| File | Purpose | Who uses it |
|------|---------|-------------|
| `bin/cli.js` | Standalone CLI menu, `--flags`, step counter | Developers running `npm start` or `llm-cli-setup` directly |
| `lib/index.js` | Library exports, `configureShellEnv()`, `CLI_TOOLS` array, status display | `environment-setup` via `import { configureShellEnv } from '@enthus-appdev/llm-cli-setup'` |

**`lib/index.js` contains `configureShellEnv()`** which is what environment-setup calls. This function has its own `CLI_TOOLS` array with status checks, configure functions, and the tool selection menu. This is SEPARATE from `bin/cli.js`.

## Development Commands

```bash
npm install     # Install dependencies
npm start       # Run the standalone CLI
npm link        # Link globally for testing (use in environment-setup: npm link @enthus-appdev/llm-cli-setup)
```

## Architecture

### Standalone CLI (`bin/cli.js`)
- Interactive menu with tool selection
- `--flag` shortcuts (e.g., `--sql`, `--gh`, `--esq`)
- Full setup wizard with step counter
- Imports individual configure functions from `lib/installers/`

### Library Entry Point (`lib/index.js`)
- Re-exports all installer functions, status checks, and utilities
- Contains `configureShellEnv()` - the main function environment-setup calls
- Contains `CLI_TOOLS` array - defines tool status display and selection menu
- This is what developers see when they pick "Configure CLI tools" in environment-setup

### Installers (`lib/installers/`)

Each tool has its own module following the same pattern:
- `find<Tool>Binary()` - locate installed binary (PATH + common locations)
- `is*Installed()` / `is*Configured()` - status checks
- `install*()` - installation via `go install` or package manager
- `configure*()` - interactive setup flow (install prompt, config, status display)

Current tools: `sqlcmd.js`, `gh.js`, `atl.js`, `n8n.js`, `gcx.js`, `m365.js`, `esq.js`, `discord.js`, `hcloud.js`, `ovhcloud.js`, `playwright.js`

### LLM Configuration (`lib/llm/index.js`)
- `CLI_DOCS` - per-tool documentation map (each entry has `filename`, `name`, `purpose`, `content`)
- `writeDocFiles()` - writes individual doc files to `~/.<tool>/docs/cli-*.md`
- `generateCliToolsBlock()` - generates slim routing table pointing to doc files
- `configureLlmTools()` - writes doc files and injects routing table into each installed tool's main config; a tool is skipped when none of its `bins` is on PATH and its config dir does not exist
- Uses block markers: `<!-- === CLI Tools === -->` ... `<!-- === End CLI Tools === -->`

### Utilities (`lib/utils/`)
- `platform.js` - package manager detection, command execution
- `shell.js` - shell profile detection, block marker operations, file utilities
- `versions.js` - update checks: version comparison, latest-version lookups (git tags, Homebrew, npm, GitHub releases), the per-run result cache, and the default-Yes update prompt

## Adding a New CLI Tool

Update all of these files:

1. **`lib/installers/<tool>.js`** - Create installer module (copy `n8n.js` or `esq.js` as template)
   - Register it with `registerUpdatableTool()` from `lib/utils/versions.js` (id = its `CLI_TOOLS` id) and call `offerUpdate(id)` after the "is installed" check, so setup flags and updates outdated installs
2. **`lib/installers/index.js`** - Add exports
3. **`lib/index.js`** - Add to top-level exports AND add entry to `CLI_TOOLS` array (status check + configure function)
4. **`lib/llm/index.js`** - Add entry to `CLI_DOCS` map with `filename`, `name`, `purpose`, and `content`
5. **`bin/cli.js`** - Add import, menu entry, `--flag`, switch case, full setup step (update step count!)

Missing any of these (especially `lib/index.js`) will cause the tool to not appear in environment-setup.

## Adding Support for New LLMs

1. Add entry to `GLOBAL_LLM_TOOLS` in `lib/llm/index.js` with `name`, `dir`, `file`, and `bins` (executables that mark it installed)
2. Add display entry to `SUPPORTED_TOOLS` array
3. The block marker injection will automatically handle the new tool

## Key Patterns

### Private Go Repos
Tools installed via `go install` from private repos (atl, n8n, esq) need:
- `GOPRIVATE=github.com/enthus-appdev/*`, passed to that one command (`env: { ...process.env, GOPRIVATE }` or a `GOPRIVATE=… go install` prefix). Never assign it to `process.env`: environment-setup imports this package into its own process, and the assignment replaces its value for every later `go` call there.
- Git SSH config: `url."git@github.com:".insteadOf "https://github.com/"`
- Repo configurable via env var (e.g., `ESQ_CLI_REPO`)

### Block Markers
LLM config is injected between HTML comment markers for safe updates. Consuming packages (e.g., environment-setup) may use their own SEPARATE marker pair for additional internal content.
