import { config } from '../config.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';
import { getJson } from './http.js';

// Convert a city name into coordinates.
export async function findCity(name) {
  const data = await getJson(config.geocodingUrl, {
    name,
    count: 1,
    language: 'en',
    format: 'json',
  });

  // The API leaves out "results" when nothing matches.
  const match = data.results?.[0];
  if (!match) {
    throw new AppError(
      `City "${name}" was not found. Check the spelling and try again.`,
      EXIT_CODES.CITY_NOT_FOUND,
    );
  }

  return {
    name: match.name,
    country: match.country ?? '',
    latitude: match.latitude,
    longitude: match.longitude,
  };
}
