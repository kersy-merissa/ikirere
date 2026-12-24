import { clearHistory, getHistory } from '../storage/history.js';
import { AppError, EXIT_CODES } from '../utils/errors.js';

// ikirere history [clear]
export async function historyCommand([action]) {
  if (action === 'clear') {
    await clearHistory();
    console.log('History cleared.');
    return;
  }
  if (action) {
    throw new AppError('Usage: ikirere history [clear]', EXIT_CODES.USAGE);
  }

  const history = await getHistory();
  if (history.length === 0) {
    console.log('No searches yet.');
    return;
  }

  console.log('Recent searches:');
  for (const entry of history) {
    const when = new Date(entry.searchedAt).toLocaleString();
    console.log(`  ${when} | ${entry.location} | ${entry.temperature}, ${entry.condition}`);
  }
}
