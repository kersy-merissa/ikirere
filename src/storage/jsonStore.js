import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { config } from '../config.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';

// Read a JSON file. If it does not exist yet, return the fallback value.
export async function readJson(fileName, fallback) {
  const filePath = path.join(config.dataDir, fileName);
  try {
    return JSON.parse(await readFile(filePath, 'utf8'));
  } catch (error) {
    if (error.code === 'ENOENT') return fallback;
    throw new AppError(
      `Could not read ${filePath}. Fix or delete the file and try again.`,
      EXIT_CODES.STORAGE,
    );
  }
}

// Write a value to a JSON file, creating the data folder if needed.
export async function writeJson(fileName, value) {
  const filePath = path.join(config.dataDir, fileName);
  try {
    await mkdir(config.dataDir, { recursive: true });
    await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
  } catch {
    throw new AppError(`Could not save ${filePath}. Check folder permissions.`, EXIT_CODES.STORAGE);
  }
}
