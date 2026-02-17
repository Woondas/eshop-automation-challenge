/**
 * Returns a random integer in the inclusive range min max
 */
export function randomIntInclusive(min: number, max: number): number {
  if (!Number.isFinite(min) || !Number.isFinite(max)) {
    throw new Error(`Invalid range. Expected finite numbers, got min=${min}, max=${max}.`);
  }
  const lo = Math.ceil(Math.min(min, max));
  const hi = Math.floor(Math.max(min, max));
  if (hi < lo) {
    throw new Error(`Invalid range. Expected min <= max, got min=${min}, max=${max}.`);
  }
  return Math.floor(Math.random() * (hi - lo + 1)) + lo;
}

/**
 * Picks count unique random items from a list
 * Order is random and no item is repeated
 */
export function pickRandomUnique<T>(items: readonly T[], count: number): T[] {
  if (!Number.isInteger(count) || count < 0) {
    throw new Error(`Invalid count. Expected a non-negative integer, got ${count}.`);
  }
  if (count > items.length) {
    throw new Error(`Cannot pick ${count} items from a list of length ${items.length}.`);
  }

  // FisherYates shuffle on indices, take first N
  const indices = items.map((_, idx) => idx);
  for (let i = indices.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }

  return indices.slice(0, count).map((idx) => items[idx]);
}
