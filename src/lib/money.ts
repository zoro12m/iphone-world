import { sizesNow } from './pieces';
import type { Piece } from './types';

/** "$1,250" or "$12.50". By hand, because making an `Intl.NumberFormat` is among the slowest things a page does right after the Worker starts. */
export const money = (value: number) => `${value < 0 ? '-' : ''}$${Math.abs(value).toFixed(Number.isInteger(value) ? 0 : 2).replace(/\B(?=(\d{3})+(?!\d))/g, ',')}`;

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
