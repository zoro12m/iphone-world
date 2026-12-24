import { sizesNow } from './pieces';
import type { Piece } from './types';

const whole = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const cents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export const money = (value: number) => (Number.isInteger(value) ? whole : cents).format(value);

/** The lowest price somebody can pay now. A size that is sold out does not count while another one is there. */
export function lowestPrice(p: { price: number; storage_options: string[]; storage_prices: Record<string, number>; pieces?: Piece[] }): number {
  const prices = sizesNow(p).map((s) => p.storage_prices[s] ?? p.price);
  return prices.length ? Math.min(...prices) : p.price;
}

export function priceLabel(p: Parameters<typeof lowestPrice>[0] & { price_on_request: boolean }): string {
  if (p.price_on_request) return 'Ask for price';
  const low = lowestPrice(p);
  const varies = sizesNow(p).some((s) => (p.storage_prices[s] ?? p.price) !== low);
  return varies ? `From ${money(low)}` : money(low);
}
