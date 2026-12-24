import { config } from '../config.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';
import { getJson } from './http.js';

// Open-Meteo describes the sky with WMO weather codes.
const CONDITIONS = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Freezing fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  56: 'Light freezing drizzle',
  57: 'Freezing drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  66: 'Light freezing rain',
  67: 'Freezing rain',
  71: 'Light snow',
  73: 'Snow',
  75: 'Heavy snow',
  77: 'Snow grains',
  80: 'Light rain showers',
  81: 'Rain showers',
  82: 'Violent rain showers',
  85: 'Light snow showers',
  86: 'Heavy snow showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with heavy hail',
};

// Extra API parameters needed for each unit system.
const UNIT_PARAMS = {
  metric: {},
  imperial: { temperature_unit: 'fahrenheit', wind_speed_unit: 'mph' },
};

// Get the current weather at the given coordinates.
export async function getCurrentWeather({ latitude, longitude }, units) {
  const data = await getJson(config.weatherUrl, {
    latitude,
    longitude,
    current: 'temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code',
    timezone: 'auto',
    ...UNIT_PARAMS[units],
  });

  const { current, current_units: labels } = data;
  if (!current || !labels) {
    throw new AppError('The weather service sent incomplete data.', EXIT_CODES.API);
  }

  return {
    temperature: `${current.temperature_2m} ${labels.temperature_2m}`,
    humidity: `${current.relative_humidity_2m}${labels.relative_humidity_2m}`,
    windSpeed: `${current.wind_speed_10m} ${labels.wind_speed_10m}`,
    condition: CONDITIONS[current.weather_code] ?? 'Unknown',
    time: current.time.replace('T', ' '),
  };
}
