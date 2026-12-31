import { describe, expect, it } from 'vitest';
import { areaAt, canOpen, menu, pickOf, readPick, type DeskData, type DeskProduct } from '~/islands/desk-types';

describe('where the parts of the desk are', () => {
  it('has five places, and each part stands in one of them only', () => {
    expect(menu.map((m) => m.name)).toEqual(['Dashboard', 'Orders', 'Products', 'Website', 'Settings']);
    const spots = menu.flatMap((m) => m.spots.map((s) => `${s.area}/${s.show ?? ''}`));
    expect(new Set(spots).size).toBe(spots.length);
    // A place opens with the part that has its name.
    for (const m of menu) expect(m.spots[0]).toMatchObject({ name: m.name, area: m.name });
  });

  it('still opens an address from before, as an old alert or a bookmark has it', () => {
    for (const [from, to] of [
      ['Stock/', 'Products/'], ['Stock/book', 'Products/book'], ['Stock/low', 'Products/low'], ['Prices/', 'Settings/repair-prices'], ['Prices/trade-in', 'Settings/trade-in'], ['Prices/delivery', 'Settings/delivery'],
      ['Prices/sale', 'Website/sale'], ['Prices/codes', 'Website/codes'], ['Prices/gifts', 'Website/gifts'], ['Settings/reviews', 'Website/reviews'], ['Settings/ledger', 'Settings/ledger'], ['Orders/done', 'Orders/done'], ['Nothing/here', 'Dashboard/'],
    ]) { const [name, show] = from.split('/'); expect(areaAt(name, show).join('/'), from).toBe(to); }
  });

  it('shows what goods cost to the owner only, and the ledger once it is linked', () => {
    const who = (role: string, link: object | null) => ({ staff: { role }, ledger: { link } }) as unknown as DeskData;
    expect(canOpen('Buying', who('owner', null))).toBe(true);
    expect(canOpen('Buying', who('staff', null))).toBe(false);
    expect(canOpen('Ledger', who('owner', null))).toBe(false);
    expect(canOpen('Ledger', who('staff', { lookedAt: '2026-12-31' }))).toBe(true);
    expect(canOpen('Website', who('staff', null))).toBe(true);
  });

  it('reads back which window a link opens', () => {
    for (const what of ['sell', 'in', 'count', 'add'] as const) expect(readPick(pickOf(what, { id: 12 } as DeskProduct))).toMatchObject({ what, id: 12 });
    expect(readPick('sell-')).toBeNull();
    expect(readPick('IW-ABC234')).toBeNull();
  });
});
