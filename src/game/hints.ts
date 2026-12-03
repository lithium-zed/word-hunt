export const INITIAL_HINT_CHARGES = 3;
export const MAX_HINT_CHARGES = 9;

function assertNonNegativeInteger(value: number, label: string): void {
  if (!Number.isInteger(value) || value < 0) {
    throw new RangeError(`${label} must be a non-negative integer`);
  }
}

export function pickHintWord<T>(unfoundWords: readonly T[], rng: () => number): T | null {
  if (unfoundWords.length === 0) return null;
  const sample = rng();
  if (!Number.isFinite(sample) || sample < 0 || sample >= 1) {
    throw new RangeError('rng must return a number from 0 inclusive to 1 exclusive');
  }
  return unfoundWords[Math.floor(sample * unfoundWords.length)];
}

export function canAfford(balance: number, cost: number): boolean {
  assertNonNegativeInteger(balance, 'balance');
  assertNonNegativeInteger(cost, 'cost');
  return balance >= cost;
}

export function applyHintCost(balance: number, cost: number): number {
  return canAfford(balance, cost) ? balance - cost : balance;
}

export function addCharges(balance: number, amount: number): number {
  assertNonNegativeInteger(balance, 'balance');
  assertNonNegativeInteger(amount, 'amount');
  return Math.min(MAX_HINT_CHARGES, balance + amount);
}
