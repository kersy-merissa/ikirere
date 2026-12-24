import { findCity } from '../services/geocoding.js';
import { getCurrentWeather } from '../services/weather.js';
import { addToHistory } from '../storage/history.js';
import { getSettings, UNIT_OPTIONS } from '../storage/settings.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';

// ikirere weather <city>
export async function weatherCommand(args, options) {
  // Joining lets "weather New York" work without quotes.
  const cityName = args.join(' ').trim();
  if (!cityName) {
    throw new AppError('Missing city name. Usage: ikirere weather <city>', EXIT_CODES.USAGE);
  }

  // The --units flag wins over the saved setting.
  const units = options.units ?? (await getSettings()).units;
  if (!UNIT_OPTIONS.includes(units)) {
    throw new AppError(`Units must be one of: ${UNIT_OPTIONS.join(', ')}`, EXIT_CODES.USAGE);
  }

  const city = await findCity(cityName);
  const weather = await getCurrentWeather(city, units);
  const location = [city.name, city.country].filter(Boolean).join(', ');

  console.log(`
Weather for ${location}
  Condition:   ${weather.condition}
  Temperature: ${weather.temperature}
  Humidity:    ${weather.humidity}
  Wind speed:  ${weather.windSpeed}
  Local time:  ${weather.time}
`);

  await addToHistory({
    location,
    temperature: weather.temperature,
    condition: weather.condition,
    searchedAt: new Date().toISOString(),
  });
}
