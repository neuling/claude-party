const { Command } = require('commander');
const chalk = require('chalk');
const { VERSION, DEFAULT_RELAY_URL } = require('./constants');

const program = new Command();

program
  .name('claude-party')
  .description('Multiplayer Claude Code sessions')
  .version(VERSION);

program
  .command('host')
  .description('Start a new shared Claude Code session')
  .option('-r, --relay <url>', 'Relay server URL', DEFAULT_RELAY_URL)
  .action((options) => {
    const { startHost } = require('./host');
    startHost({ relay: options.relay });
  });

program
  .command('join <code>')
  .description('Join an existing session with a session code')
  .option('-r, --relay <url>', 'Relay server URL', DEFAULT_RELAY_URL)
  .action((code, options) => {
    if (!/^[a-z]+-[a-z]+-[a-z]+-\d{4}$/.test(code)) {
      console.error(chalk.red('❌ Invalid session code format. Expected: word-word-word-1234'));
      process.exit(1);
    }
    const { joinSession } = require('./guest');
    joinSession(code, { relay: options.relay });
  });

program.parse();
