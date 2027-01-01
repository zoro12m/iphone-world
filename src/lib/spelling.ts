/** Names their maker writes in its own way. The keyboard of a phone makes "Iphone" and "IPhone" of the first one. */
const own = ['iPhone', 'iPad', 'iPod', 'iMac', 'MacBook', 'AirPods', 'AirTag', 'MagSafe'];
const capital = (x: string) => x.toUpperCase();

/** "IPhone duo" and "iphone17 pro max case" the way the maker writes them: "iPhone Duo", "iPhone 17 Pro Max case". Only "mini" has no capital at Apple. Every other word stays as somebody typed it. */
export const spell = (text: string): string => own.reduce((t, name) => t.replace(new RegExp(`\\b${name}(?=s?\\b|\\d)`, 'gi'), name), text)
  .replace(/\biPhone(?=\d)/g, 'iPhone ')
  .replace(/\biPhone((?: (?:\d{1,2}e?|pro|max|plus|mini|air|duo|se|xs|xr|x)(?![\w-]))+)/gi, (_, model: string) => `iPhone${model.toLowerCase().replace(/ (?:se|x[sr]?)(?= |$)/g, capital).replace(/ (?!mini)[a-z]/g, capital)}`);
