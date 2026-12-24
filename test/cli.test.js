// Runs the real CLI against a small local server that imitates the two APIs.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const CLI = fileURLToPath(new URL('../src/index.js', import.meta.url));
let server;
let baseUrl;
let dataDir;

function handle(request, response) {
  const url = new URL(request.url, 'http://localhost');
  const name = url.searchParams.get('name');
  const send = (body) => response.end(JSON.stringify(body));

  if (name === 'slow') return;
  if (name === 'broken') return response.writeHead(500).end();
  if (name === 'garbled') return response.end('not json');
  if (url.pathname === '/geo') {
    if (name === 'Nowhere') return send({});
    return send({ results: [{ name, country: 'Testland', latitude: 1, longitude: 2 }] });
  }
  const imperial = url.searchParams.get('temperature_unit') === 'fahrenheit';
  return send({
    current: {
      time: '2026-01-01T12:00',
      temperature_2m: imperial ? 72 : 22,
      relative_humidity_2m: 60,
      wind_speed_10m: 5,
      weather_code: 2,
    },
    current_units: {
      temperature_2m: imperial ? '°F' : '°C',
      relative_humidity_2m: '%',
      wind_speed_10m: imperial ? 'mp/h' : 'km/h',
    },
  });
}

function run(args, env = {}) {
  const options = {
    env: {
      ...process.env,
      IKIRERE_DATA_DIR: dataDir,
      IKIRERE_GEOCODING_URL: `${baseUrl}/geo`,
      IKIRERE_WEATHER_URL: `${baseUrl}/forecast`,
      IKIRERE_TIMEOUT_MS: '2000',
      NODE_USE_ENV_PROXY: '0',
      ...env,
    },
  };
  return new Promise((resolve) => {
    execFile(process.execPath, [CLI, ...args], options, (error, stdout, stderr) => {
      resolve({ code: error ? error.code : 0, output: stdout + stderr });
    });
  });
}

async function expectRun(args, code, pattern, env) {
  const result = await run(args, env);
  assert.equal(result.code, code, result.output);
  assert.match(result.output, pattern);
}

before(async () => {
  dataDir = await mkdtemp(path.join(os.tmpdir(), 'ikirere-'));
  server = http.createServer(handle);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.closeAllConnections();
  server.close();
  await rm(dataDir, { recursive: true, force: true });
});

test('weather and history', async () => {
  await expectRun(['history'], 0, /No searches yet/);
  await expectRun(['weather', 'Kigali'], 0, /Kigali, Testland[\s\S]*Partly cloudy[\s\S]*22 °C/);
  await expectRun(['weather', 'Kigali', '--units', 'imperial'], 0, /72 °F/);
  await expectRun(['history'], 0, /Kigali, Testland/);
  await expectRun(['history', 'clear'], 0, /cleared/);
});

test('favourites', async () => {
  await expectRun(['favourite', 'list'], 0, /No favourites/);
  await expectRun(['favourite', 'add', 'Kigali'], 0, /Added Kigali/);
  await expectRun(['favourite', 'add', 'Kigali'], 0, /already/);
  await expectRun(['favourite', 'list'], 0, /1\. Kigali/);
  await expectRun(['favourite', 'remove', 'kigali'], 0, /Removed/);
  await expectRun(['favourite', 'remove', 'kigali'], 3, /not in your favourites/);
});

test('settings are saved and used', async () => {
  await expectRun(['settings'], 0, /metric/);
  await expectRun(['settings', 'set', 'units', 'imperial'], 0, /imperial/);
  await expectRun(['weather', 'Nairobi'], 0, /72 °F/);
  await expectRun(['settings', 'set', 'units', 'kelvin'], 2, /Usage/);
});

test('usage errors exit with 2', async () => {
  await expectRun([], 2, /Missing command/);
  await expectRun(['dance'], 2, /Unknown command/);
  await expectRun(['weather'], 2, /Missing city/);
  await expectRun(['favourite', 'add'], 2, /Missing city/);
  await expectRun(['weather', 'Kigali', '--bad'], 2, /help/);
  await expectRun(['--help'], 0, /Usage/);
});

test('service errors have their own exit codes', async () => {
  await expectRun(['weather', 'Nowhere'], 3, /not found/);
  await expectRun(['weather', 'broken'], 5, /HTTP 500/);
  await expectRun(['weather', 'garbled'], 5, /unreadable/);
  await expectRun(['weather', 'slow'], 6, /timed out/);
  await expectRun(['weather', 'Kigali'], 4, /Could not connect/, {
    IKIRERE_GEOCODING_URL: 'http://127.0.0.1:1',
  });
});
