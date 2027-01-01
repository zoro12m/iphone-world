import { describe, expect, it } from 'vitest';
import { find } from '~/client/find';
import type { Answer } from '~/pages/api/find';

const goods = (n: string, over: Partial<Answer> = {}): Answer => ({ t: 'Products', n, d: '$10', h: `/shop/${n.toLowerCase().replaceAll(' ', '-')}`, k: '', p: 10, ...over });
const all: Answer[] = [
  goods('iPhone 15 Pro', { z: ['256GB', '512GB'], c: ['Blue titanium', 'Black titanium'] }), goods('iPhone 13'),
  goods('Clear case', { f: '|iphone 13 pro|', k: 'iPhone 13 Pro' }), goods('Any case', { f: '*' }), goods('Hard case', { f: '|iphone 13|', k: 'iPhone 13' }), goods('Fast charger', { f: '*' }),
  { t: 'Repairs', n: 'iPhone 13 screen repair', d: '$85', h: '/repair?fix=screen&model=iPhone+13', k: 'repair cracked' },
];
const names = (text: string) => find(all, text).list.map((a) => a.n);

describe('the search box', () => {
  it('suggests only what fits the iPhone somebody names', () => {
    expect(names('iphone 13 case')).toEqual(['Hard case', 'Any case']);
    expect(names('13 pro case')).toEqual(['Clear case', 'Any case']);
    expect(names('charger iphone 11')).toEqual(['Fast charger']);
    expect(names('iphone 13')[0]).toBe('iPhone 13');
    expect(names('iphone 13 screen')[0]).toBe('iPhone 13 screen repair');
  });

  it('opens the size and colour that somebody types', () => {
    const at = (text: string) => find(all, text).list[0].h;
    expect(at('iphone 15 pro 512 black')).toBe('/shop/iphone-15-pro?storage=512GB&colour=Black+titanium');
    expect(at('15 pro blue')).toBe('/shop/iphone-15-pro?colour=Blue+titanium');
    // Both colours are made of titanium, so nobody can say which one they mean.
    expect(at('15 pro titanium')).toBe('/shop/iphone-15-pro');
  });
});
