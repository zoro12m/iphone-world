/** Our own files have a half-size copy. Uploaded photos have one size, because resizing them is not free. */
export const small = (url: string) => (url.startsWith('/photos/') ? url.replace(/\.webp$/, '-500.webp') : url);
export const srcset = (url: string, width = 1000) => (url.startsWith('/photos/') ? `${small(url)} 500w, ${url} ${width}w` : undefined);
