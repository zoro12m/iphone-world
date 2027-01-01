export interface Turn { /** Up is more than nothing, down is less. */ by: number; percent: boolean; /** 0 keeps the cents. */ step: number }

/** A price after a rise or a cut, rounded the way somebody asked. It never reaches nothing: an item for $0 would be a gift. What costs nothing already stays as it is. */
export function newPrice(price: number, { by, percent, step }: Turn): number {
  if (price <= 0) return price;
  const next = percent ? price * (1 + by / 100) : price + by;
  const round = step ? Math.round(next / step) * step : Math.round(next * 100) / 100;
  return Math.max(round, step || 0.01);
}
