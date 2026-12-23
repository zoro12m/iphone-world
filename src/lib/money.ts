const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const money = (value: number) => (Number.isInteger(value) ? whole : cents).format(value);

export function lowestPrice(p: { price: number; storage_options: string[]; storage_prices: Record<string, number> }): number {
  const prices = p.storage_options.map((s) => p.storage_prices[s] ?? p.price);
  return prices.length ? Math.min(...prices) : p.price;
}

export function priceLabel(p: Parameters<typeof lowestPrice>[0] & { price_on_request: boolean }): string {
  if (p.price_on_request) return 'Ask for price';
  const low = lowestPrice(p);
  const varies = p.storage_options.some((s) => (p.storage_prices[s] ?? p.price) !== low);
  return varies ? `From ${money(low)}` : money(low);
}
