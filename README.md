# Ikirere

A Node.js command-line app that shows real-time weather for any city. "Ikirere" is Kinyarwanda for sky or atmosphere.

## Features

- Current temperature, humidity, wind speed, conditions and location
- Favourite cities (add, list, remove)
- History of the latest 20 searches
- Metric or imperial units, saved between runs
- Friendly error messages with distinct exit codes

## Technologies

Node.js (20.12 or newer), JavaScript (ES modules), npm, native `fetch`, `util.parseArgs`, `fs/promises`, `path`, `os`, JSON files and `node:test`. There are no third-party packages.

## Installation

```bash
git clone https://github.com/YOUR-USERNAME/ikirere.git
cd ikirere
npm install
npm install -g .     # makes the "ikirere" command available
```

Without a global install, use `node src/index.js` in place of `ikirere`.

## Setup

No API key is needed. To change the defaults, copy the example file and edit it:

```bash
cp .env.example .env
```

| Variable | Meaning | Default |
|---|---|---|
| `IKIRERE_TIMEOUT_MS` | Time allowed for each request | `8000` |
| `IKIRERE_DATA_DIR` | Folder for the JSON files | `data/` |
| `IKIRERE_GEOCODING_URL` | Geocoding API address | Open-Meteo |
| `IKIRERE_WEATHER_URL` | Forecast API address | Open-Meteo |

## Commands

| Command | What it does |
|---|---|
| `ikirere weather <city>` | Show current weather |
| `ikirere weather <city> --units imperial` | Use imperial units once |
| `ikirere favourite add <city>` | Save a city |
| `ikirere favourite list` | List saved cities |
| `ikirere favourite remove <city>` | Remove a city |
| `ikirere history` | Show recent searches |
| `ikirere history clear` | Delete the history |
| `ikirere settings` | Show settings |
| `ikirere settings set units imperial` | Save a preferred unit system |
| `ikirere --help` | Show help |

## Example output

The values below are illustrative.

```text
$ ikirere weather Kigali

Weather for Kigali, Rwanda
  Condition:   Partly cloudy
  Temperature: 22 °C
  Humidity:    60%
  Wind speed:  5 km/h
  Local time:  2026-12-23 15:00

$ ikirere favourite add Kigali
Added Kigali to favourites.

$ ikirere favourite list
Favourite cities:
  1. Kigali, Rwanda

$ ikirere weather
Error: Missing city name. Usage: ikirere weather <city>
```

## API information

Both APIs come from [Open-Meteo](https://open-meteo.com/), free for non-commercial use with no key.

1. **Geocoding** (`/v1/search`) turns a city name into latitude and longitude. The first match is used.
2. **Forecast** (`/v1/forecast`) returns current conditions for those coordinates. The sky is described by a numeric WMO weather code, which the app converts into words.

## Error handling

Lower layers throw an `AppError` with a message and an exit code. `src/index.js` catches it in one place.

| Exit code | Meaning |
|---|---|
| 0 | Success |
| 1 | Unexpected error |
| 2 | Wrong or missing arguments |
| 3 | City not found |
| 4 | Network failure |
| 5 | API error or bad reply |
| 6 | Request timed out |
| 7 | Data file could not be read or saved |

Check the last exit code with `echo $?` (macOS, Linux) or `echo $LASTEXITCODE` (PowerShell).

## Project walkthrough

```text
src/
  index.js          reads arguments, picks a command, handles errors
  config.js         loads .env and settings from the environment
  commands/         one file per CLI command
  services/         API requests (http, geocoding, weather)
  storage/          JSON reading and writing
  utils/errors.js   AppError and exit codes
data/               your favourites, history and settings
test/               automated tests
```

What happens for `ikirere weather Kigali`:

1. `index.js` uses `parseArgs` to get the command `weather` and the argument `Kigali`.
2. `commands/weather.js` checks the city name and chooses the units.
3. `services/geocoding.js` gets the coordinates of Kigali.
4. `services/weather.js` gets the current weather for them.
5. The result is printed.
6. `storage/history.js` saves the search.

## Tests

```bash
npm test
```

The tests run the real CLI against a local server that imitates the APIs, so they need no internet connection.
