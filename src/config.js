import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// The project folder is one level above src/.
const ROOT_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');

// Load .env if it exists. It is optional, so a missing file is not an error.
try {
  process.loadEnvFile(path.join(ROOT_DIR, '.env'));
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

// Turn "~/folder" into a full path, and resolve relative paths from the project.
function resolveDataDir(value) {
  if (!value) return path.join(ROOT_DIR, 'data');
  if (value === '~' || value.startsWith('~/')) {
    return path.join(os.homedir(), value.slice(1));
  }
  return path.resolve(ROOT_DIR, value);
}

const timeout = Number(process.env.IKIRERE_TIMEOUT_MS);

export const config = {
  timeoutMs: timeout > 0 ? timeout : 8000,
  dataDir: resolveDataDir(process.env.IKIRERE_DATA_DIR),
  geocodingUrl:
    process.env.IKIRERE_GEOCODING_URL || 'https://geocoding-api.open-meteo.com/v1/search',
  weatherUrl: process.env.IKIRERE_WEATHER_URL || 'https://api.open-meteo.com/v1/forecast',
};
