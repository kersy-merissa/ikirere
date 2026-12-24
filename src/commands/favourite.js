import { findCity } from '../services/geocoding.js';
import { getFavourites, saveFavourites } from '../storage/favourites.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';

const USAGE = 'Usage: ikirere favourite <add <city> | remove <city> | list>';

const isSameText = (a, b) => a.toLowerCase() === b.toLowerCase();

function requireCity(cityName) {
  if (!cityName) {
    throw new AppError(`Missing city name. ${USAGE}`, EXIT_CODES.USAGE);
  }
}

async function addFavourite(cityName) {
  requireCity(cityName);

  // Look the city up first so that invalid names are never saved.
  const city = await findCity(cityName);
  const favourites = await getFavourites();

  const exists = favourites.some(
    (item) => isSameText(item.name, city.name) && isSameText(item.country, city.country),
  );
  if (exists) {
    console.log(`${city.name} is already a favourite.`);
    return;
  }

  await saveFavourites([...favourites, { name: city.name, country: city.country }]);
  console.log(`Added ${city.name} to favourites.`);
}

async function removeFavourite(cityName) {
  requireCity(cityName);

  const favourites = await getFavourites();
  const remaining = favourites.filter((item) => !isSameText(item.name, cityName));
  if (remaining.length === favourites.length) {
    throw new AppError(`"${cityName}" is not in your favourites.`, EXIT_CODES.CITY_NOT_FOUND);
  }

  await saveFavourites(remaining);
  console.log(`Removed ${cityName} from favourites.`);
}

async function listFavourites() {
  const favourites = await getFavourites();
  if (favourites.length === 0) {
    console.log('No favourites yet. Add one with: ikirere favourite add <city>');
    return;
  }

  console.log('Favourite cities:');
  favourites.forEach((city, index) => {
    console.log(`  ${index + 1}. ${[city.name, city.country].filter(Boolean).join(', ')}`);
  });
}

// ikirere favourite <action> [city]
export async function favouriteCommand(args) {
  const [action, ...rest] = args;
  const cityName = rest.join(' ').trim();

  switch (action) {
    case 'add':
      return addFavourite(cityName);
    case 'remove':
      return removeFavourite(cityName);
    case 'list':
      return listFavourites();
    default:
      throw new AppError(USAGE, EXIT_CODES.USAGE);
  }
}
