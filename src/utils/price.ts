/** Parses a UI price such as "$29.99" or "Item total: $39.98" into a number (29.99). */
export function parsePrice(text: string): number {
  const match = text.match(/\d+(?:\.\d+)?/);
  if (!match) {
    throw new Error(`Could not parse a price from "${text}"`);
  }
  return Number(match[0]);
}

/** Rounds to cents so floating point sums (e.g. 7.99 + 15.99) compare reliably. */
export function roundToCents(value: number): number {
  return Math.round(value * 100) / 100;
}
