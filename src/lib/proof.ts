import type { Product } from './types';

/**
 * What the shop writes down about one pre-owned phone, in the order a buyer asks for it. Kept with the other details of the
 * product, under exactly these names. Whatever is empty is left out of the page and never guessed.
 */
export const proofLabels = ['Battery health', 'Marks', 'Repairs and parts', 'In the box', 'Checked on'] as const;
export type ProofLabel = (typeof proofLabels)[number];
type Known = Pick<Product, 'specs'>;

export const proofValue = (p: Known, label: ProofLabel) => p.specs.find((s) => s.label === label)?.value.trim() ?? '';
export const proofOf = (p: Known) => proofLabels.map((label) => ({ label, value: proofValue(p, label) })).filter((f) => f.value);
/** The photos somebody wants to see before they pay for a pre-owned phone. The last two are pages of its settings. */
export const shotNames = { front: 'Front', back: 'Back', edges: 'Edges', cameras: 'Cameras', battery: 'Battery page', parts: 'Parts and service page' } as const;
export type Shot = keyof typeof shotNames;
export const shots = Object.keys(shotNames) as Shot[];
export const shotName = (shows?: string) => shotNames[shows as Shot] as string | undefined;
/** Everything else in the details. */
export const otherSpecs = (p: Known) => p.specs.filter((s) => !(proofLabels as readonly string[]).includes(s.label));
