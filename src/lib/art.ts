import type { Product } from './types';

/**
 * Product drawings as SVG strings. They fill the photo slot until a product has a photo.
 * Every shade is mixed from the CSS variable --c, so changing one variable recolours a phone.
 */
export type ArtKind =
  | 'pro-bar' | 'air-bar' | 'single' | 'dual' | 'dual-diagonal' | 'triple'
  | 'earbuds-pro' | 'earbuds' | 'puck' | 'adapter' | 'cable' | 'case-clear' | 'case' | 'glass' | 'power-bank' | 'box';

const phones = new Set<ArtKind>(['pro-bar', 'air-bar', 'single', 'dual', 'dual-diagonal', 'triple']);
export const isPhoneArt = (kind: ArtKind) => phones.has(kind);

export function artKind(name: string): ArtKind {
  const n = name.toLowerCase();
  if (/airpods.*pro/.test(n)) return 'earbuds-pro';
  if (/airpods|earbud|headphone/.test(n)) return 'earbuds';
  if (/power ?bank|battery pack/.test(n)) return 'power-bank';
  if (/clear.*case/.test(n)) return 'case-clear';
  if (/case|cover/.test(n)) return 'case';
  if (/protector|tempered/.test(n)) return 'glass';
  if (/cable/.test(n)) return 'cable';
  if (/adapter|plug/.test(n)) return 'adapter';
  if (/magsafe|wireless|magnetic.*charger/.test(n)) return 'puck';
  if (!/iphone/.test(n)) return 'box';
  if (/1[789] pro/.test(n)) return 'pro-bar';
  if (/air/.test(n)) return 'air-bar';
  if (/1[1-6] pro/.test(n)) return 'triple';
  if (/1[6-9]e|se\b|xr/.test(n)) return 'single';
  if (/1[5432]/.test(n)) return 'dual-diagonal';
  return 'dual';
}

export const mix = (amount: number, to: 'white' | 'black' = 'black') => `color-mix(in oklab, var(--c), ${to} ${amount}%)`;

function lens(cx: number, cy: number, r: number): string {
  const circle = (k: number, style: string) => `<circle cx="${cx}" cy="${cy}" r="${(r * k).toFixed(2)}" style="${style}"/>`;
  return (
    circle(1.13, `fill:${mix(34)}`) +
    circle(1.06, `fill:${mix(26, 'white')}`) +
    circle(1, 'fill:#0d0e10') +
    circle(0.78, 'fill:#17191d;stroke:#2b2f36;stroke-width:.35') +
    circle(0.5, 'fill:#0a0b0e;stroke:#23303f;stroke-width:.5') +
    circle(0.26, 'fill:#1c2b3d') +
    `<path d="M${cx - r * 0.62} ${cy - r * 0.2}A${r * 0.66} ${r * 0.66} 0 0 1 ${cx - r * 0.05} ${cy - r * 0.65}" style="fill:none;stroke:#fff;stroke-opacity:.34;stroke-width:${(r * 0.12).toFixed(2)};stroke-linecap:round"/>` +
    `<circle cx="${cx + r * 0.3}" cy="${cy + r * 0.32}" r="${(r * 0.09).toFixed(2)}" style="fill:#8fb7e8;fill-opacity:.7"/>`
  );
}
const flash = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r="2.5" style="fill:#fbf3df;stroke:${mix(30)};stroke-width:.4"/>`;
const mic = (cx: number, cy: number) => `<circle cx="${cx}" cy="${cy}" r=".75" style="fill:#16171a"/>`;

/** Drawn in millimetres, so phones next to each other have believable proportions. */
export function phoneBack(kind: ArtKind, uid: string, w = 72, h = 150): string {
  const plate = (x: number, y: number, pw: number, ph: number, r: number) =>
    `<rect x="${x}" y="${y}" width="${pw}" height="${ph}" rx="${r}" style="fill:${mix(8, 'white')};stroke:${mix(20)};stroke-width:.35"/>`;
  const cameras: Record<string, string> = {
    'pro-bar':
      `<rect x="2.4" y="2.4" width="${w - 4.8}" height="36.5" rx="10.6" style="fill:${mix(5, 'white')};stroke:${mix(22)};stroke-width:.4"/>` +
      `<rect x="6" y="47" width="${w - 12}" height="${h - 53}" rx="7.4" style="fill:${mix(9, 'white')};fill-opacity:.85;stroke:${mix(14)};stroke-width:.3"/>` +
      lens(13.4, 13, 7.3) + lens(13.4, 29.2, 7.3) + lens(29.6, 21.1, 7.3) + flash(w - 9.6, 11.5) + mic(w - 9.6, 20.6) +
      `<circle cx="${w - 9.6}" cy="29.6" r="2.7" style="fill:#15161a"/>`,
    'air-bar':
      `<rect x="4.4" y="4.4" width="${w - 8.8}" height="21.5" rx="10.7" style="fill:${mix(6, 'white')};stroke:${mix(20)};stroke-width:.4"/>` +
      lens(15.4, 15.1, 7.6) + mic(w - 21, 15.1) + flash(w - 13.6, 15.1),
    single: plate(5, 5, 19, 19, 9.5) + lens(14.5, 14.5, 7.2) + mic(28, 14.5) + flash(33.2, 14.5),
    dual: plate(5.2, 5.2, 17.6, 35.6, 8.8) + lens(14, 14.3, 6.6) + lens(14, 31.7, 6.6) + mic(27, 16.4) + flash(28.6, 23),
    'dual-diagonal': plate(4.6, 4.6, 32, 32, 8.6) + lens(13.2, 13.2, 6.3) + lens(28, 28, 6.3) + flash(28, 11.6) + mic(13.4, 28.4),
    triple: plate(4.2, 4.2, 37.2, 37.2, 9.8) + lens(13.4, 13.4, 7) + lens(13.4, 31.4, 7) + lens(31.2, 22.4, 7) + flash(32, 9.6) + mic(22.6, 22.4) + `<circle cx="32" cy="36" r="2.4" style="fill:#15161a"/>`,
  };
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="${uid}-e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:${mix(38)}"/><stop offset=".03" style="stop-color:${mix(46, 'white')}"/><stop offset=".08" style="stop-color:${mix(14)}"/><stop offset=".92" style="stop-color:${mix(14)}"/><stop offset=".97" style="stop-color:${mix(34, 'white')}"/><stop offset="1" style="stop-color:${mix(44)}"/></linearGradient>
<linearGradient id="${uid}-b" x1=".1" y1="0" x2=".9" y2="1"><stop offset="0" style="stop-color:${mix(13, 'white')}"/><stop offset=".45" style="stop-color:var(--c)"/><stop offset="1" style="stop-color:${mix(13)}"/></linearGradient>
<linearGradient id="${uid}-s" x1="0" y1="0" x2="1" y2="1"><stop offset=".34" stop-color="#fff" stop-opacity="0"/><stop offset=".345" stop-color="#fff" stop-opacity=".13"/><stop offset=".6" stop-color="#fff" stop-opacity=".02"/><stop offset=".605" stop-color="#fff" stop-opacity="0"/></linearGradient>
</defs>
<rect x="-.5" y="31" width="1" height="7" rx=".4" style="fill:${mix(36)}"/><rect x="${w - 0.5}" y="46" width="1" height="15" rx=".4" style="fill:${mix(36)}"/>
<rect width="${w}" height="${h}" rx="12.4" fill="url(#${uid}-e)"/>
<rect x="1.1" y="1.1" width="${w - 2.2}" height="${h - 2.2}" rx="11.4" fill="url(#${uid}-b)"/>
${cameras[kind] ?? cameras.dual}
<rect x="1.1" y="1.1" width="${w - 2.2}" height="${h - 2.2}" rx="11.4" fill="url(#${uid}-s)"/>
</svg>`;
}

/** The front, with a wallpaper built from the sweep in the shop's logo. */
export function phoneFront(uid: string, w = 72, h = 150): string {
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
<defs>
<linearGradient id="${uid}-e" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style="stop-color:${mix(38)}"/><stop offset=".025" style="stop-color:${mix(50, 'white')}"/><stop offset=".07" style="stop-color:${mix(14)}"/><stop offset=".93" style="stop-color:${mix(14)}"/><stop offset=".975" style="stop-color:${mix(34, 'white')}"/><stop offset="1" style="stop-color:${mix(44)}"/></linearGradient>
<linearGradient id="${uid}-w" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" style="stop-color:${mix(55, 'white')}"/><stop offset="1" style="stop-color:${mix(24)}"/></linearGradient>
<clipPath id="${uid}-c"><rect x="2.6" y="2.6" width="${w - 5.2}" height="${h - 5.2}" rx="10"/></clipPath>
</defs>
<rect width="${w}" height="${h}" rx="12.4" fill="url(#${uid}-e)"/><rect x="1" y="1" width="${w - 2}" height="${h - 2}" rx="11.5" fill="#050506"/>
<g clip-path="url(#${uid}-c)"><rect width="${w}" height="${h}" fill="url(#${uid}-w)"/>
<path d="M-10 ${h * 0.86}C${w * 0.14} ${h * 0.6} ${w * 0.5} ${h * 0.4} ${w * 1.1} ${h * 0.3}V${h}H-10Z" style="fill:${mix(20)}"/>
<path d="M-10 ${h * 0.99}C${w * 0.2} ${h * 0.74} ${w * 0.58} ${h * 0.55} ${w * 1.1} ${h * 0.47}V${h + 5}H-10Z" style="fill:${mix(48)}"/>
<path d="M-10 ${h * 0.86}C${w * 0.14} ${h * 0.6} ${w * 0.5} ${h * 0.4} ${w * 1.1} ${h * 0.3}" style="fill:none;stroke:${mix(62, 'white')};stroke-width:.5"/></g>
<text x="${w / 2}" y="${h * 0.24}" text-anchor="middle" style="font:600 19px 'Mona Sans Variable',sans-serif;letter-spacing:-.5px;fill:#fff">9:41</text>
<text x="${w / 2}" y="${h * 0.128}" text-anchor="middle" style="font:500 4.4px 'Mona Sans Variable',sans-serif;fill:#fff;fill-opacity:.9">iPhone World</text>
<rect x="${w / 2 - 9.6}" y="5.4" width="19.2" height="5.7" rx="2.85" fill="#050506"/>
<rect x="${w / 2 - 11}" y="${h - 5.4}" width="22" height=".9" rx=".45" fill="#fff" fill-opacity=".8"/>
</svg>`;
}

const svg = (inner: string) => `<svg viewBox="0 0 160 160" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">${inner}</svg>`;
const white = 'style="fill:#fbfbfa;stroke:#d5d8d6;stroke-width:1"';

function accessory(kind: ArtKind): string {
  switch (kind) {
    case 'earbuds-pro':
    case 'earbuds': {
      const pro = kind === 'earbuds-pro';
      const bud = (x: number, flip: number) =>
        `<g transform="translate(${x} 34) scale(${flip} 1)"><path d="M0 18C-3 6 8-4 20 1C31 5 33 17 26 24C22 28 19 29 19 36V62A6 6 0 0 1 7 62V34C7 28 2 27 0 18Z" ${white}/>${
          pro ? `<path d="M1 9C-6 6-11 11-9 18S-2 27 3 22Z" style="fill:#e4e7e5;stroke:#cdd1ce"/>` : ''
        }<ellipse cx="15" cy="9" rx="6.5" ry="3" style="fill:#2a2c2e" transform="rotate(16 15 9)"/><path d="M8 62h10" style="stroke:#c6cac7;stroke-width:2.4"/></g>`;
      return svg(`${bud(46, 1)}${bud(114, -1)}<rect x="${pro ? 32 : 40}" y="86" width="${pro ? 96 : 80}" height="58" rx="24" ${white}/><path d="M${pro ? 32 : 40} 106h${pro ? 96 : 80}" style="stroke:#d5d8d6"/><circle cx="80" cy="120" r="2" style="fill:#a7ca28"/>`);
    }
    case 'puck':
      return svg(`<path d="M80 118C80 150 120 146 158 146" style="fill:none;stroke:#e6e8e6;stroke-width:5"/><circle cx="80" cy="72" r="47" style="fill:#d3d6d4"/><circle cx="80" cy="70" r="47" style="fill:#eceeec"/><circle cx="80" cy="70" r="40" ${white}/><path d="M80 44a26 26 0 0 1 26 26" style="fill:none;stroke:#a7ca28;stroke-width:3;stroke-linecap:round"/>`);
    case 'adapter':
      return svg(`<path d="M66 22v26M94 22v26" style="stroke:#b9bdba;stroke-width:7;stroke-linecap:round"/><rect x="42" y="44" width="76" height="88" rx="18" ${white}/><rect x="42" y="44" width="76" height="26" rx="13" style="fill:#f0f2f0"/><rect x="68" y="104" width="24" height="9" rx="4.5" style="fill:#33363a"/>`);
    case 'cable':
      return svg(`<g style="fill:none;stroke-linecap:round"><path d="M38 28C38 96 122 62 122 98S40 116 52 84S126 60 122 134" style="stroke:#33363a;stroke-width:8"/><path d="M38 28C38 96 122 62 122 98S40 116 52 84S126 60 122 134" style="stroke:#565b60;stroke-width:1.6;stroke-dasharray:2 4"/></g><rect x="29" y="12" width="18" height="24" rx="5" style="fill:#fbfbfa;stroke:#c6cac7"/><rect x="33" y="4" width="10" height="9" rx="3" style="fill:#c9cdca"/><rect x="113" y="124" width="18" height="24" rx="5" style="fill:#fbfbfa;stroke:#c6cac7"/><rect x="117" y="147" width="10" height="9" rx="3" style="fill:#c9cdca"/>`);
    case 'glass':
      return svg(`<g transform="rotate(8 80 80)"><rect x="50" y="14" width="66" height="134" rx="14" style="fill:#cfdde4;fill-opacity:.5;stroke:#a9bcc6;stroke-width:1.4"/><path d="M56 104L104 20M62 128L112 42" style="stroke:#fff;stroke-width:5;stroke-opacity:.8"/></g><g transform="rotate(-6 70 80)"><rect x="38" y="14" width="66" height="134" rx="14" style="fill:#e6eef2;fill-opacity:.66;stroke:#93a9b4;stroke-width:1.4"/><rect x="61" y="20" width="20" height="6" rx="3" style="fill:none;stroke:#93a9b4"/><path d="M46 96L84 30" style="stroke:#fff;stroke-width:6"/></g>`);
    case 'power-bank':
      return svg(`<rect x="50" y="20" width="66" height="122" rx="15" style="fill:#25272a"/><rect x="46" y="18" width="66" height="122" rx="15" style="fill:#3b3e42"/><circle cx="79" cy="66" r="24" style="fill:none;stroke:#565a5f;stroke-width:5"/><path d="M79 92v14" style="stroke:#565a5f;stroke-width:5;stroke-linecap:round"/><g style="fill:#a7ca28"><circle cx="67" cy="126" r="2"/><circle cx="75" cy="126" r="2"/><circle cx="83" cy="126" r="2"/></g><circle cx="91" cy="126" r="2" style="fill:#66696d"/>`);
    case 'case':
    case 'case-clear': {
      const clear = kind === 'case-clear';
      const body = clear ? 'fill:#f3f7f8;fill-opacity:.75;stroke:#b4c1c7;stroke-width:1.6' : `fill:var(--c);stroke:${mix(20)};stroke-width:1.4`;
      return svg(`<rect x="44" y="10" width="72" height="142" rx="16" style="${body}"/><rect x="48" y="14" width="64" height="134" rx="13" style="fill:none;stroke:${clear ? '#d3dde1' : mix(12, 'white')};stroke-width:1.2"/><rect x="51" y="17" width="58" height="34" rx="11" style="fill:#e9ecea;stroke:${clear ? '#b4c1c7' : mix(24)};stroke-width:1.4"/><circle cx="80" cy="92" r="20" style="fill:none;stroke:${clear ? '#c4d0d5' : mix(12)};stroke-width:3.4"/><path d="M80 114v11" style="stroke:${clear ? '#c4d0d5' : mix(12)};stroke-width:3.4;stroke-linecap:round"/>${clear ? '<path d="M54 134L104 62" style="stroke:#fff;stroke-width:5;stroke-opacity:.9"/>' : ''}`);
    }
    default:
      return svg(`<path d="M80 18l54 26v72l-54 26-54-26V44Z" style="fill:#eef0ee;stroke:#c9cdca;stroke-width:1.4"/><path d="M26 44l54 26 54-26M80 70v72" style="fill:none;stroke:#c9cdca;stroke-width:1.4"/><path d="M53 31l54 26v20" style="fill:none;stroke:#a7ca28;stroke-width:5"/>`);
  }
}

export function productArt(name: string, uid: string): string {
  const kind = artKind(name);
  return isPhoneArt(kind) ? phoneBack(kind, uid) : accessory(kind);
}

export const artColor = (p: Pick<Product, 'colors' | 'name_en'>) => p.colors[0]?.hex ?? (artKind(p.name_en) === 'case' ? '#3a3c3f' : '#d9dcda');
