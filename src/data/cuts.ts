/**
 * Photos of the shop that have a copy without the coloured wall behind them, so the item stands on the quiet ground of the page. Nothing on the item is changed.
 * The key is the name of the uploaded photo. When the owner takes a new one it has another name, and shows as it is: the newest photo always wins.
 * `row` is how many of it stand behind each other on the large card of the home page: only for something narrow.
 */
export const cuts: Record<string, { file: string; row?: number }> = {
  '12f096f4-e97d-4f03-b5bc-75d34ae9a7c6': { file: 'iphone-17-pro-max', row: 3 },
  '7f17762b-6769-4a1c-9b2d-66153a551531': { file: 'iphone-duo' },
  'da14f6c9-64b8-44f2-868b-083787ec7881': { file: 'sandisk' },
  'c3b7e961-ccdd-4f28-bd4c-6361755204eb': { file: 'camera-lens' },
  'a120a213-d7c9-40be-a834-d657d8ec8606': { file: 'power-bank' },
  '1670cb2d-61db-4a52-88c3-e80eaad4cc5f': { file: 'pad' },
};
/** The name of an uploaded photo, without its size and its kind. */
export const photoName = (url: string) => url.slice(url.lastIndexOf('/') + 1).replace(/(-\d+wm?s?|-s)?\.\w+$/, '');
/** The copy of a photo without its wall, when there is one. A photo that is such a copy already is its own. */
export const cutOf = (url: string) => cuts[photoName(url)] ?? Object.values(cuts).find((c) => url === `/cut/${c.file}.webp`);
/** The same photo a second time, in front of another wall. Next to the one without a wall it says nothing new. */
export const again = new Set(['e3e2071d-fc4f-4caa-8f2a-80c2841893ff', '4bf5a307-5981-4945-abf8-9168d1dd8964']);
