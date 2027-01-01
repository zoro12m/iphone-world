import { z } from 'zod';
import { ApiError } from './api';

const DAY = 86_400_000, date = z.iso.date();

/** The last day and how many there are: the last 1, 7 or 30, or from one day to another. */
export function spanOf(q: URLSearchParams): { p_days: number; p_until?: string } {
  if (!q.has('from')) { const days = Number(q.get('days')); return { p_days: [1, 7, 30].includes(days) ? days : 7 }; }
  const from = date.safeParse(q.get('from')), to = date.safeParse(q.get('to'));
  if (!from.success || !to.success) throw new ApiError(422, 'check_fields', 'Choose the first and the last day.');
  const p_days = Math.round((Date.parse(to.data) - Date.parse(from.data)) / DAY) + 1;
  if (p_days < 1) throw new ApiError(422, 'check_fields', 'The last day is before the first one.');
  if (p_days > 366) throw new ApiError(422, 'check_fields', 'Choose a year at most.');
  return { p_days, p_until: to.data };
}
