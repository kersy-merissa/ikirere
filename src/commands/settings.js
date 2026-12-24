import { config } from '../config.js';
import { getSettings, updateSettings, UNIT_OPTIONS } from '../storage/settings.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';

const USAGE = `Usage: ikirere settings [set units <${UNIT_OPTIONS.join('|')}>]`;

// ikirere settings            shows the settings
// ikirere settings set units imperial
export async function settingsCommand(args) {
  const [action, key, value] = args;

  if (!action) {
    const settings = await getSettings();
    console.log(`Units:       ${settings.units}`);
    console.log(`Timeout:     ${config.timeoutMs} ms`);
    console.log(`Data folder: ${config.dataDir}`);
    return;
  }

  if (action !== 'set' || key !== 'units' || !UNIT_OPTIONS.includes(value) || args.length > 3) {
    throw new AppError(USAGE, EXIT_CODES.USAGE);
  }

  await updateSettings({ units: value });
  console.log(`Units set to ${value}.`);
}
