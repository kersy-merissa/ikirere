import { config } from '../config.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';

// Fetch a URL with query parameters and return the parsed JSON.
// All network problems are translated into friendly AppErrors here.
export async function getJson(baseUrl, params) {
  let response;
  let data;

  try {
    const url = new URL(baseUrl);
    url.search = new URLSearchParams(params).toString();

    // The signal cancels the request if it takes too long.
    response = await fetch(url, { signal: AbortSignal.timeout(config.timeoutMs) });

    if (response.ok) {
      data = await response.json();
    }
  } catch (error) {
    if (error.name === 'TimeoutError') {
      throw new AppError('The request timed out. Please try again.', EXIT_CODES.TIMEOUT);
    }
    if (error instanceof SyntaxError) {
      throw new AppError('The weather service sent an unreadable reply.', EXIT_CODES.API);
    }
    throw new AppError(
      'Could not connect. Check your internet connection and try again.',
      EXIT_CODES.NETWORK,
    );
  }

  if (!response.ok) {
    throw new AppError(
      `The weather service returned an error (HTTP ${response.status}). Try again later.`,
      EXIT_CODES.API,
    );
  }

  return data;
}
