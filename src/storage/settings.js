import { readJson, writeJson } from './jsonStore.js';

const FILE = 'settings.json';
const DEFAULTS = { units: 'metric' };

export const UNIT_OPTIONS = ['metric', 'imperial'];

// Saved values override the defaults.
export async function getSettings() {
  return { ...DEFAULTS, ...(await readJson(FILE, {})) };
}

export async function updateSettings(changes) {
  const settings = { ...(await getSettings()), ...changes };
  await writeJson(FILE, settings);
  return settings;
}
