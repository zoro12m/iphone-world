/** The day it is in the shop, as 2026-12-27, wherever the device or the server is. `shop_day()` in the database says the same. */
export const shopDay = (at: Date | number = Date.now()) => new Date(at).toLocaleDateString('en-CA', { timeZone: 'Asia/Beirut' });
