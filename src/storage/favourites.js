import { readJson, writeJson } from './jsonStore.js';

const FILE = 'favourites.json';

export function getFavourites() {
  return readJson(FILE, []);
}

export function saveFavourites(favourites) {
  return writeJson(FILE, favourites);
}
