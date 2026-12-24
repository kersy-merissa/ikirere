import { readJson, writeJson } from './jsonStore.js';

const FILE = 'history.json';
const MAX_ENTRIES = 20;

export function getHistory() {
  return readJson(FILE, []);
}

// Newest searches come first, and only the latest 20 are kept.
export async function addToHistory(entry) {
  const history = await getHistory();
  await writeJson(FILE, [entry, ...history].slice(0, MAX_ENTRIES));
}

export function clearHistory() {
  return writeJson(FILE, []);
}
