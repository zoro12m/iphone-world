import type { SettingRow } from './shop';

/** What the team sees in the desk and no customer does. The goal and the hour of the evening report are the owner's. */
export interface House {
  note: { text: string; by: string; at: string } | null;
  /** How much the owner wants to collect this month. 0 means no goal. */
  goal?: number;
  /** When the owner hears how the day was, as 21:00. Empty: never. */
  dayReport?: string;
}

export function readHouse(rows: SettingRow[], owner: boolean): House {
  const saved = new Map(rows.map((r) => [r.key, r.value])), note = saved.get('teamNote') as House['note'] | undefined, at = saved.get('dayReport');
  return {
    note: note && typeof note === 'object' && typeof note.text === 'string' && note.text ? { text: note.text, by: String(note.by ?? ''), at: String(note.at ?? '') } : null,
    ...(owner && { goal: Number(saved.get('monthGoal')) || 0, dayReport: typeof at === 'string' && /^\d{2}:\d{2}$/.test(at) ? at : '' }),
  };
}
