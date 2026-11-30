// Main exports for llm-cli-setup package
export {
  installSqlcmd,
  configureSqlEnv,
  isSqlcmdInstalled,
  configureGitHubCli,
  isGhInstalled,
  isGhAuthenticated,
  getGhUser,
  configureAtlassianCli,
  isAtlInstalled,
  isAtlAuthenticated,
  ATL_CLI_REPO,
  configureN8nCli,
  isN8nInstalled,
  isN8nConfigured,
  N8N_CLI_REPO,
  configureGcx,
  isGcxInstalled,
  isGcxConfigured,
  getCurrentContext as getGcxContext,
  configureM365Cli,
  isM365Installed,
  isM365Authenticated,
  getM365User,
  configureEsqCli,
  isEsqInstalled,
  isEsqConfigured,
  getEsqCurrentEnv,
  ESQ_CLI_REPO,
  configureDiscordCli,
  installDiscordctl,
  isDiscordctlInstalled,
  isDiscordctlConfigured,
  getDisplayName as getDiscordDisplayName,
  DISCORD_CLI_REPO,
  configurePlaywright,
  isPlaywrightInstalled,
  isPlaywrightConfigured,
  getPlaywrightVersion,
  configureHcloudCli,
  isHcloudInstalled,
  isHcloudConfigured,
  getHcloudActiveContext,
  configureOvhcloudCli,
  isOvhcloudInstalled,
  isOvhcloudConfigured,
  getOvhcloudEndpoint,
} from './installers/index.js';

export {
  configureLlmTools,
  GLOBAL_LLM_TOOLS,
  CLI_DOCS,
  SUPPORTED_TOOLS,
  isLlmToolInstalled,
  installedLlmTools,
  detectExistingConfig,
  BLOCK_START as LLM_BLOCK_START,
  BLOCK_END as LLM_BLOCK_END,
} from './llm/index.js';

export {
  commandExists,
  execCommand,
  detectPackageManager,
  getPlatformInfo,
  installPackage,
} from './utils/platform.js';

export { checkForUpdates, offerUpdate, formatUpdateBadge } from './utils/versions.js';

export {
  getShellProfile,
  hasBlock,
  removeBlock,
  replaceOrAppendBlock,
  ensureDir,
  readFileSafe,
  writeFileSecure,
} from './utils/shell.js';

// Combined setup function (matches environment-setup interface)
import chalk from 'chalk';
import inquirer from 'inquirer';
import {
  installSqlcmd,
  configureSqlEnv,
  isSqlcmdInstalled,
  configureGitHubCli,
  isGhInstalled,
  isGhAuthenticated,
  configureAtlassianCli,
  isAtlInstalled,
  isAtlAuthenticated,
  configureN8nCli,
  isN8nInstalled,
  isN8nConfigured,
  getCurrentInstance,
  configureGcx,
  isGcxInstalled,
  isGcxConfigured,
  getCurrentContext,
  configureM365Cli,
  isM365Installed,
  isM365Authenticated,
  getM365User,
  configureEsqCli,
  isEsqInstalled,
  isEsqConfigured,
  getEsqCurrentEnv,
  configureDiscordCli,
  isDiscordctlInstalled,
  isDiscordctlConfigured,
  getDisplayName,
  configurePlaywright,
  isPlaywrightInstalled,
  isPlaywrightConfigured,
  getPlaywrightVersion,
  configureHcloudCli,
  isHcloudInstalled,
  isHcloudConfigured,
  getHcloudActiveContext,
  configureOvhcloudCli,
  isOvhcloudInstalled,
  isOvhcloudConfigured,
  getOvhcloudEndpoint,
} from './installers/index.js';
import { configureLlmTools, installedLlmTools } from './llm/index.js';
import { getShellProfile } from './utils/shell.js';
import { checkForUpdates, formatUpdateBadge, offerUpdate } from './utils/versions.js';

/**
 * Available CLI tools configuration
 */
const CLI_TOOLS = [
  {
    id: 'sqlcmd',
    name: 'SQL Server (sqlcmd)',
    configure: async () => {
      await installSqlcmd();
      console.log();
      await configureSqlEnv();
    },
    getStatus: () => {
      if (!isSqlcmdInstalled()) return chalk.red('not installed');
      return chalk.green('installed');
    },
  },
  {
    id: 'gh',
    name: 'GitHub CLI (gh)',
    configure: configureGitHubCli,
    getStatus: () => {
      if (!isGhInstalled()) return chalk.red('not installed');
      if (!isGhAuthenticated()) return chalk.yellow('not authenticated');
      return chalk.green('authenticated');
    },
  },
  {
    id: 'atl',
    name: 'Atlassian CLI (atl)',
    configure: configureAtlassianCli,
    getStatus: () => {
      if (!isAtlInstalled()) return chalk.red('not installed');
      if (!isAtlAuthenticated()) return chalk.yellow('not authenticated');
      return chalk.green('authenticated');
    },
  },
  {
    id: 'n8n',
    name: 'n8n Workflow CLI (n8nctl)',
    configure: configureN8nCli,
    getStatus: () => {
      if (!isN8nInstalled()) return chalk.red('not installed');
      if (!isN8nConfigured()) return chalk.yellow('not configured');
      const instance = getCurrentInstance();
      return chalk.green(`configured (${instance || 'default'})`);
    },
  },
  {
    id: 'gcx',
    name: 'Grafana Cloud CLI (gcx)',
    configure: configureGcx,
    getStatus: () => {
      if (!isGcxInstalled()) return chalk.red('not installed');
      if (!isGcxConfigured()) return chalk.yellow('not configured');
      const ctx = getCurrentContext();
      return chalk.green(`configured (${ctx || 'default'})`);
    },
  },
  {
    id: 'm365',
    name: 'Microsoft 365 CLI (m365)',
    configure: configureM365Cli,
    getStatus: () => {
      if (!isM365Installed()) return chalk.red('not installed');
      if (!isM365Authenticated()) return chalk.yellow('not authenticated');
      const user = getM365User();
      return chalk.green(`authenticated${user ? ` (${user})` : ''}`);
    },
  },
  {
    id: 'esq',
    name: 'Elasticsearch CLI (esq)',
    configure: configureEsqCli,
    getStatus: () => {
      if (!isEsqInstalled()) return chalk.red('not installed');
      if (!isEsqConfigured()) return chalk.yellow('not configured');
      const env = getEsqCurrentEnv();
      return chalk.green(`configured (${env || 'default'})`);
    },
  },
  {
    id: 'discord',
    name: 'Discord CLI (discordctl)',
    configure: configureDiscordCli,
    getStatus: () => {
      if (!isDiscordctlInstalled()) return chalk.red('not installed');
      if (!isDiscordctlConfigured()) return chalk.yellow('not configured');
      const name = getDisplayName();
      return chalk.green(`configured${name ? ` (${name})` : ''}`);
    },
  },
  {
    id: 'playwright',
    name: 'Playwright (browser automation)',
    configure: configurePlaywright,
    getStatus: () => {
      if (!isPlaywrightInstalled()) return chalk.red('not installed');
      if (!isPlaywrightConfigured()) return chalk.yellow('no browsers');
      const version = getPlaywrightVersion();
      return chalk.green(`installed${version ? ` (v${version})` : ''}`);
    },
  },
  {
    id: 'hcloud',
    name: 'Hetzner Cloud CLI (hcloud)',
    configure: configureHcloudCli,
    getStatus: () => {
      if (!isHcloudInstalled()) return chalk.red('not installed');
      if (!isHcloudConfigured()) return chalk.yellow('no context');
      const ctx = getHcloudActiveContext();
      return chalk.green(`configured (${ctx || 'default'})`);
    },
  },
  {
    id: 'ovhcloud',
    name: 'OVHcloud CLI (ovhcloud)',
    configure: configureOvhcloudCli,
    getStatus: () => {
      if (!isOvhcloudInstalled()) return chalk.red('not installed');
      if (!isOvhcloudConfigured()) return chalk.yellow('not configured');
      const endpoint = getOvhcloudEndpoint();
      return chalk.green(`configured (${endpoint || 'ovh-eu'})`);
    },
  },
  {
    id: 'llm',
    name: 'LLM Documentation (Claude/Antigravity/Codex)',
    configure: configureLlmTools,
    getStatus: () => {
      const names = installedLlmTools().map((t) => t.name);
      return names.length
        ? chalk.green(`detected: ${names.join(', ')}`)
        : chalk.yellow('no AI tool detected');
    },
  },
];

const statusWithUpdate = (tool) => `${tool.getStatus()}${formatUpdateBadge(tool.id)}`;

/**
 * Main function to configure CLI tools with granular selection
 * @param {Object} [options]
 * @param {Object.<string, Function|{fn: Function, replace: boolean}>} [options.hooks] - Hooks keyed by tool id.
 *   Function → post-hook (runs after tool.configure()).
 *   { fn, replace: true } → replacement (runs instead of tool.configure()).
 */
export const configureShellEnv = async (options = {}) => {
  console.log(chalk.cyan('\n╔══════════════════════════════════════════╗'));
  console.log(chalk.cyan('║       CLI Tools Configuration            ║'));
  console.log(chalk.cyan('╚══════════════════════════════════════════╝\n'));

  await checkForUpdates();

  // Show current status of all tools
  console.log(chalk.blue('Current status:\n'));
  for (const tool of CLI_TOOLS) {
    console.log(`  ${chalk.white(tool.name.padEnd(40))} ${statusWithUpdate(tool)}`);
  }
  console.log();

  // Ask user what to configure
  const { mode } = await inquirer.prompt([
    {
      type: 'select',
      name: 'mode',
      message: 'What would you like to do?',
      choices: [
        { name: 'Configure all tools', value: 'all' },
        { name: 'Select specific tools to configure', value: 'select' },
        { name: 'Cancel', value: 'cancel' },
      ],
    },
  ]);

  if (mode === 'cancel') {
    console.log(chalk.gray('\nCancelled.'));
    return;
  }

  let toolsToRun = CLI_TOOLS;

  if (mode === 'select') {
    const { selectedTools } = await inquirer.prompt([
      {
        type: 'checkbox',
        name: 'selectedTools',
        message: 'Select tools to configure:',
        choices: CLI_TOOLS.map((tool) => ({
          name: `${tool.name} (${statusWithUpdate(tool)})`,
          value: tool.id,
          checked: false,
        })),
        validate: (answer) => {
          if (answer.length === 0) {
            return 'You must select at least one tool';
          }
          return true;
        },
      },
    ]);

    toolsToRun = CLI_TOOLS.filter((t) => selectedTools.includes(t.id));
  }

  // Run selected configurations
  for (let i = 0; i < toolsToRun.length; i++) {
    const tool = toolsToRun[i];
    const hook = options.hooks?.[tool.id];
    const isReplace = hook && typeof hook === 'object' && hook.replace;

    console.log(chalk.cyan(`\n=== Step ${i + 1}: ${tool.name} ===\n`));

    if (isReplace) {
      // A replacement hook may skip this library's configure flow, and with it
      // the update prompt, so offer the update first. offerUpdate asks once per run.
      await offerUpdate(tool.id);
      await hook.fn();
    } else {
      await tool.configure();
      if (typeof hook === 'function') {
        await hook();
      }
    }
  }

  // Final summary
  const { profilePath } = getShellProfile();

  console.log(chalk.cyan('\n=== Setup Complete ===\n'));
  console.log(chalk.yellow('To apply shell changes, either:'));
  console.log(chalk.gray(`  • Run: source ${profilePath}`));
  console.log(chalk.gray('  • Or restart your terminal'));
};
