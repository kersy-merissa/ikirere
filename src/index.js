#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { favouriteCommand } from './commands/favourite.js';
import { historyCommand } from './commands/history.js';
import { settingsCommand } from './commands/settings.js';
import { weatherCommand } from './commands/weather.js';
import { AppError, EXIT_CODES } from './utils/errors.js';

const HELP = `Ikirere - weather in your terminal

Usage:
  ikirere weather <city> [--units metric|imperial]
  ikirere favourite add <city>
  ikirere favourite remove <city>
  ikirere favourite list
  ikirere history [clear]
  ikirere settings [set units metric|imperial]
  ikirere --help`;

// Maps the first word typed to the function that handles it.
const COMMANDS = {
  weather: weatherCommand,
  favourite: favouriteCommand,
  history: historyCommand,
  settings: settingsCommand,
};

function readArguments() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        units: { type: 'string', short: 'u' },
        help: { type: 'boolean', short: 'h' },
      },
    });
  } catch (error) {
    // parseArgs throws on unknown options or a missing option value.
    throw new AppError(`${error.message}\nRun "ikirere --help" for usage.`, EXIT_CODES.USAGE);
  }
}

async function main() {
  const { values, positionals } = readArguments();
  const [commandName, ...args] = positionals;

  if (values.help) {
    console.log(HELP);
    return;
  }
  if (!commandName) {
    throw new AppError(`Missing command.\n\n${HELP}`, EXIT_CODES.USAGE);
  }
  if (!Object.hasOwn(COMMANDS, commandName)) {
    throw new AppError(`Unknown command "${commandName}".\n\n${HELP}`, EXIT_CODES.USAGE);
  }

  await COMMANDS[commandName](args, values);
}

// The single place where errors are shown and the exit code is set.
try {
  await main();
} catch (error) {
  if (error instanceof AppError) {
    console.error(`Error: ${error.message}`);
    process.exitCode = error.exitCode;
  } else {
    console.error(`Unexpected error: ${error.message}`);
    process.exitCode = EXIT_CODES.UNEXPECTED;
  }
}
