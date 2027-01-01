/** How somebody paid, in the words of the desk. Cash is what the drawer holds. */
export const payWays = { cash: 'Cash', whish: 'Whish', omt: 'OMT', card: 'Card', other: 'Another way' } as const;
export type PayWay = keyof typeof payWays;
export const payNames = Object.keys(payWays) as [PayWay, ...PayWay[]];
export const payName = (how: string | null | undefined) => payWays[how as PayWay] ?? payWays.cash;

/** Why an order was cancelled. Staff choose the reason, and the customer reads the sentence on the page of their order. */
export const cancelReasons = {
  changed_mind: { name: 'They changed their mind', said: 'You told us that you do not need it any more.' },
  no_answer: { name: 'We could not reach them', said: 'We called you and could not reach you. Order it again when it suits you.' },
  not_available: { name: 'We do not have it', said: 'We do not have it any more. We are sorry.' },
  twice: { name: 'It was there twice', said: 'It was ordered twice, so we kept the other one.' },
  test: { name: 'Only a test', said: '' },
} as const;
export type CancelReason = keyof typeof cancelReasons;
export const cancelNames = Object.keys(cancelReasons) as [CancelReason, ...CancelReason[]];
export const whyCancelled = (reason: string | null | undefined) => cancelReasons[reason as CancelReason]?.said ?? '';
