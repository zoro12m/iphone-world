/**
 * Many customers and suppliers have a name in Arabic. Next to it, numbers and English words jump to the other side: "35 pieces" of a supplier became "35", his
 * name, "pieces". Between these two marks, which nobody sees, a name keeps to itself.
 */
export const own = (text: string | null | undefined) => (text && /[\u0590-\u08ff\ufb1d-\ufefc]/.test(text) ? `\u2068${text}\u2069` : (text ?? ''));
