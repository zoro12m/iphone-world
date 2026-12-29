import { describe, expect, it } from 'vitest';
import { iphoneFacts } from '../../src/data/iphone-facts';
import { changes } from '../../src/lib/changes';
import { iphones } from '../../src/lib/fit';

const what = (from: string, to: string) => changes(from, to)?.map((c) => c.what);

describe('what changes from one iPhone to another', () => {
  it('says what somebody notices, in both directions', () => {
    expect(what('iPhone 13', 'iPhone 16 Pro')).toEqual(['8 hours more', '0.2 inches larger', '25 g heavier', 'USB-C cable']);
    expect(what('iPhone 16 Pro', 'iPhone 13')).toEqual(['8 hours less', '0.2 inches smaller', '25 g lighter', 'Lightning cable']);
  });
  it('says when nothing changes, and does not count a gram or two', () => {
    expect(what('iPhone 14', 'iPhone 13')).toEqual(['1 hour less', 'The same size', 'About the same', 'Your cables fit']);
    expect(changes('iPhone 12', 'iPhone 11')?.[0]).toEqual({ about: 'Video on one charge', what: 'As long as yours', how: 'Up to 17 hours on both, when new' });
  });
  it('compares nothing it does not know, and no phone with itself', () => {
    expect(changes('iPhone SE', 'iPhone 16')).toBeNull();
    expect(changes('iPhone 16', 'iPhone Duo')).toBeNull();
    expect(changes('iPhone 16', 'iPhone 16')).toBeNull();
    expect(changes('', 'iPhone 16')).toBeNull();
  });
  it('knows every iPhone of the shop except the two that cannot be compared', () => {
    expect(iphones.filter((m) => !iphoneFacts[m])).toEqual(['iPhone Duo', 'iPhone SE']);
    expect(Object.keys(iphoneFacts).filter((m) => !iphones.includes(m))).toEqual([]);
  });
});
