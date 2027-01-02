declare const __BUILD__: string | undefined;
/** Which version of the site this is: a print of its code, the same in the browser and on the server. A desk that was left open compares the two. Empty where nobody built it, as in the unit tests. */
export const BUILD = typeof __BUILD__ === 'string' ? __BUILD__ : '';
