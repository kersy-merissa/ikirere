// Every expected failure has its own exit code, so scripts can tell them apart.
export const EXIT_CODES = {
  UNEXPECTED: 1,
  USAGE: 2,
  CITY_NOT_FOUND: 3,
  NETWORK: 4,
  API: 5,
  TIMEOUT: 6,
  STORAGE: 7,
};

// An error we expect and can explain to the user in plain words.
export class AppError extends Error {
  constructor(message, exitCode = EXIT_CODES.UNEXPECTED) {
    super(message);
    this.name = 'AppError';
    this.exitCode = exitCode;
  }
}
