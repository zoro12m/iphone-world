import { describe, expect, it } from 'vitest';
import { aboutSlide, arrange, homeParts, isOwn, MOST_SLIDES, readHome, readParts, slideOf, type Good, type Home } from '~/lib/home';

let next = 0;
const good = (name_en: string, over: Partial<Good> = {}): Good => ({
  id: ++next, name_en, price: 100, compare_at_price: null, price_on_request: false, stock: 3, preorder: false, condition: 'new', featured: false, best_seller: false,
  fits_all: false, compatible_models: [], images: [{ url: '/photos/a.webp' }], ...over,
});
const nothing: Home = readHome(() => undefined);
const ids = (list: { id: number }[]) => list.map((p) => p.id);
const names = (list: Good[]) => list.map((p) => p.name_en);
const bannerOf = (all: Good[], home: Home) => arrange(all, home).banner.flatMap((b) => b.product?.id ?? []);

describe('what somebody chose for the home page', () => {
  it('reads nothing from a shop where nobody chose anything', () => {
    expect(nothing).toEqual({ banner: [], deals: [], today: [], phones: [], parts: homeParts.map(({ key }) => ({ key, on: true })) });
  });

  it('keeps only what makes sense, once each, and no more than there is room for', () => {
    const saved: Record<string, unknown> = {
      homeBanner: [{ id: 4, word: '  Just   in ', row: 3, free: true, url: '/cut/a.webp' }, { id: 4 }, { id: 'x' }, null, 7, { id: 5, row: 9, title: 12 }, ...Array.from({ length: 9 }, (_, i) => ({ id: 20 + i }))],
      homeDeals: [3, 3, 'a', -1, 2.5, 1, 8, 9], homeToday: 'no', homePhones: [1, 2, 3, 4, 5],
    };
    const home = readHome((key) => saved[key]);
    expect(home.banner).toHaveLength(MOST_SLIDES);
    expect(home.banner[0]).toEqual({ id: 4, to: 0, url: '/cut/a.webp', free: true, row: 3, word: 'Just in', title: '', text: '', from: '', until: '' });
    expect(home.banner[1]).toEqual(slideOf(5));
    expect(home).toMatchObject({ deals: [3, 1, 8], today: [], phones: [1, 2, 3, 4] });
  });
});

describe('the parts of the home page', () => {
  it('keeps the order of the owner, and puts a part that is newer than it where the shop has it', () => {
    const parts = readParts([{ key: 'reviews', on: true }, { key: 'banner', on: false }, { key: 'reviews' }, { key: 'nonsense' }, null]);
    expect(parts.map((p) => p.key).sort()).toEqual(homeParts.map((p) => p.key).sort());
    expect(parts.findIndex((p) => p.key === 'reviews')).toBeLessThan(parts.findIndex((p) => p.key === 'banner'));
    expect(parts.find((p) => p.key === 'banner')!.on).toBe(false);
    expect(parts.filter((p) => !p.on)).toHaveLength(1);
  });
  it('shows a slide only on its days, and chooses by itself when none of them has its day', () => {
    const all = [good('iPhone 16'), good('iPhone 17')], [a, b] = ids(all), on = (from: string, until: string, today: string) => arrange(all, { ...nothing, banner: [{ ...slideOf(a), from, until }] }, today).banner.flatMap((x) => x.product?.id ?? []);
    expect(on('2027-03-18', '2027-03-22', '2027-03-20')).toEqual([a]);
    expect(on('2027-03-18', '', '2027-03-17')).toEqual([a, b]);
    expect(on('', '2027-03-22', '2027-03-23')).toEqual([a, b]);
  });
});

describe('what stands where on the home page', () => {
  it('chooses by itself: new iPhones with a photo at the top, what is there first, and nothing twice', () => {
    const all = [good('iPhone 15', { stock: 0 }), good('iPhone 16'), good('iPhone 17', { featured: true }), good('iPhone 14', { condition: 'used' }), good('iPhone 13', { images: [] }), good('iPhone 12'), good('USB-C cable'), good('Case', { compare_at_price: 150 })];
    const { banner, deals, today, phones } = arrange(all, nothing);
    expect(names(banner.flatMap((b) => b.product ?? []))).toEqual(['iPhone 17', 'iPhone 16', 'iPhone 12']);
    expect(names(deals)).toEqual(['Case']);
    expect(names(today)).toEqual(['USB-C cable']);
    expect(names(phones)).toEqual(['iPhone 14', 'iPhone 13', 'iPhone 15']);
    const every = [...banner.flatMap((b) => b.product ?? []), ...deals, ...today, ...phones];
    expect(new Set(every).size).toBe(every.length);
  });

  it('shows exactly the banner somebody chose, in that order, also when a product is sold out', () => {
    const all = [good('iPhone 16'), good('AirPods Pro'), good('iPhone 17', { stock: 0 })], [a, b, c] = ids(all);
    expect(bannerOf(all, { ...nothing, banner: [slideOf(c), slideOf(b)] })).toEqual([c, b]);
    expect(arrange(all, { ...nothing, banner: [slideOf(c), slideOf(b)] }).phones.map((p) => p.id)).toEqual([a]);
  });

  it('goes back to choosing by itself when nothing of the chosen banner is left', () => {
    const all = [good('iPhone 16'), good('iPhone 12', { condition: 'used', stock: 0 }), good('Speaker', { images: [] })], [a, sold, bare] = ids(all);
    expect(bannerOf(all, { ...nothing, banner: [slideOf(999), slideOf(sold), slideOf(bare)] })).toEqual([a]);
    // A photo that was chosen for the banner is enough.
    expect(bannerOf(all, { ...nothing, banner: [{ ...slideOf(bare), url: '/img/x.webp' }] })).toEqual([bare]);
  });

  it('puts the chosen products of a row first and fills the other places', () => {
    const all = [good('Cable'), good('Case', { best_seller: true }), good('Charger'), good('Speaker'), good('Power bank'), good('Holder')];
    const { today } = arrange(all, { ...nothing, today: [all[4].id, all[0].id] });
    expect(today).toHaveLength(4);
    expect(names(today).slice(0, 3)).toEqual(['Power bank', 'Cable', 'Case']);
  });

  it('never says something about a product that is not true', () => {
    const all = [good('Cable'), good('Case', { compare_at_price: 200, stock: 0 }), good('Charger', { compare_at_price: 200, price_on_request: true }), good('iPhone 16'), good('Speaker', { compare_at_price: 200 })];
    const every = ids(all), { deals, today, phones } = arrange(all, { ...nothing, deals: every, today: every, phones: every });
    expect(names(deals)).toEqual(['Speaker']);
    expect(names(today)).toEqual(['Cable', 'Charger', 'Speaker']);
    expect(names(phones)).toEqual(['iPhone 16']);
  });

  it('keeps a product that somebody chose for a row out of the places the shop fills', () => {
    const all = [good('iPhone 17', { featured: true }), good('iPhone 16'), good('iPhone 15')];
    const { banner, phones } = arrange(all, { ...nothing, phones: [all[0].id] });
    expect(names(banner.flatMap((b) => b.product ?? []))).toEqual(['iPhone 16', 'iPhone 15']);
    expect(names(phones)).toEqual(['iPhone 17']);
  });
});

describe('a new arrival the owner made without a product', () => {
  const made = (id: number, over = {}) => ({ ...slideOf(id), url: '/img/own.webp', title: 'iPhone 18 Pro Max', ...over });
  it('stands there with a picture and a name, and opens a product only when one was chosen', () => {
    const all = [good('iPhone 16'), good('iPhone 15', { condition: 'used', stock: 0 })], [a, sold] = ids(all);
    const { banner, phones } = arrange(all, { ...nothing, banner: [made(-1), made(-2, { to: a }), made(-3, { to: sold }), made(-4, { to: 999 })] });
    expect(banner.map((b) => [b.slide.id, b.product?.id ?? null])).toEqual([[-1, null], [-2, a], [-3, null], [-4, null]]);
    // What it opens is on the page already, so the shop does not fill a place with it again.
    expect(names(phones)).toEqual([]);
  });
  it('waits for its picture, its name and its days', () => {
    const all = [good('iPhone 16')], shown = (over: object) => arrange(all, { ...nothing, banner: [made(-1, over)] }, '2027-03-20').banner.some((b) => isOwn(b.slide));
    expect([shown({}), shown({ url: '' }), shown({ title: ' ' }), shown({ from: '2027-03-21' }), shown({ until: '2027-03-19' })]).toEqual([true, false, false, false, false]);
  });
  it('is read back as it was saved, and a slide of a product never opens another one', () => {
    const { banner } = readHome(() => [{ ...made(-1), to: 7 }, { ...made(-1) }, { ...made(-2), to: -3 }, { ...slideOf(5), to: 7 }, { id: 0 }, { id: -1.5 }]);
    expect(banner.map((s) => [s.id, s.to])).toEqual([[-1, 7], [-2, 0], [5, 0]]);
  });
});

it('says the sizes or the colour of a product under its name', () => {
  const colors = [{ name: 'Black', hex: '#000000' }];
  expect(aboutSlide({ storage_options: ['128GB', '256GB', '1TB'], colors })).toBe('128GB to 1TB');
  expect(aboutSlide({ storage_options: ['256GB'], colors })).toBe('Black, 256GB');
  expect(aboutSlide({ storage_options: [], colors: [...colors, ...colors] })).toBe('');
});
