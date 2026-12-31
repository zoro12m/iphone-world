import { useMemo, useState } from 'preact/hooks';
import { PLACES } from '~/lib/gift';
import { money } from '~/lib/money';
import { fullNumber } from '~/lib/phone';
import { ask, attempt, dayName, say, sure } from './desk-parts';
import type { GiftDue, Part } from './desk-types';
import { chat, Field, Note, useSubmit, values } from './ui';

/** The gift that waits for this customer, when their card is full. */
export const dueFor = (gifts: GiftDue[], phone: string) => gifts.find((g) => fullNumber(g.phone) === fullNumber(phone));

/** Asks first, then writes down that somebody has their gift. */
function Give({ due, save }: { due: GiftDue; save: Part['save'] }) {
  // One key for this card, so a second try after a lost connection never gives two.
  const key = useMemo(() => crypto.randomUUID(), [due.phone, due.spent]);
  const [busy, setBusy] = useState(false);
  const give = () => void ask({ title: `Did ${due.name} get the gift?`, text: `${due.gift}. Their card is empty then and starts again. If the gift comes from your shelf, take it out under Products too.`, yes: 'They have it', no: 'Not yet', bad: false }).then((yes) => {
    if (!yes) return;
    setBusy(true);
    attempt(() => save({ type: 'gift_given', key, phone: due.phone }).finally(() => setBusy(false)), `${due.name} has the gift`);
  });
  return <button class="btn small lime" type="button" disabled={busy} aria-label={`Gift given to ${due.name}`} onClick={give}>{busy ? 'Saving' : 'Gift given'}</button>;
}

/** In an order: this customer has a full card, so the gift can go along with it. */
export function GiftHere({ data, save, phone }: Part & { phone: string }) {
  const due = dueFor(data.gifts.due, phone);
  if (!due) return null;
  return <section class="dk-gift"><h3>Their gift card is full</h3><p>{due.gift}</p><Give due={due} save={save} /></section>;
}

const LEVELS = [1, 2];
const num = (v: string) => (v.trim() === '' ? 0 : Number(v));

export function GiftCards({ data, save }: Part) {
  const { giftCard: s } = data.settings, { due, given } = data.gifts;
  const { busy, message, fields, form, run } = useSubmit();
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    const v = values(form.current!);
    void run(async () => {
      const more = LEVELS.map((i) => ({ from: num(v[`from${i}`]), gift: v[`gift${i}`] })).filter((g) => g.gift.trim() || g.from);
      await save({ type: 'gift_card', on: v.on === 'on', smallest: num(v.smallest), gifts: [{ from: 0, gift: v.gift0 }, ...more] });
      form.current?.removeAttribute('data-dirty');
      say(v.on === 'on' ? 'Customers can collect now' : 'The gift card is saved, and switched off');
    });
  };
  return (
    <>
      {due.length > 0 && <section>
        <h2>Gifts to give</h2><p>These cards are full.</p>
        <ul class="dk-team">{due.map((g) => <li key={g.phone}><div><p><b>{g.name}</b><small>{g.phone}, {money(Number(g.spent))} in {PLACES} orders</small></p><p>{g.gift}</p>
          <p class="dk-links"><a class="btn small quiet" href={chat(g.phone, `Hello ${g.name}, this is iPhone World. Your gift card is full, and we have a gift for you: ${g.gift}.`)} target="_blank" rel="noopener" aria-label={`WhatsApp ${g.name}`}>WhatsApp</a><Give due={g} save={save} /></p></div></li>)}</ul>
      </section>}
      <section>
        <h2>Gift card</h2><p>Six orders fill a card, and a full card brings a gift. An order counts on the day it is delivered, by the phone number of the customer. That goes for orders of the site and for those you write down yourself.</p>
        <form method="post" class="dk-form" ref={form} noValidate onSubmit={submit} onInput={(e) => (e.currentTarget as HTMLElement).setAttribute('data-dirty', '')} key={JSON.stringify(s)}>
          <div class="dk-wide"><Field label="The gift for any six orders" name="gift0" maxLength={80} placeholder="What they get, however much they spent" defaultValue={s.gifts[0]?.gift ?? ''} error={fields.gift0} /></div>
          {LEVELS.map((i) => <div class="dk-wide dk-level" key={i}>
            <Field label="When the six cost at least $" name={`from${i}`} type="number" min="0" step="any" inputMode="decimal" placeholder="No more gifts" defaultValue={s.gifts[i]?.from ?? ''} error={fields[`from${i}`]} />
            <Field label="They get this instead" name={`gift${i}`} maxLength={80} defaultValue={s.gifts[i]?.gift ?? ''} error={fields[`gift${i}`]} />
          </div>)}
          <div class="dk-wide"><Field label="Smallest order that counts, in $" name="smallest" type="number" min="0" step="any" inputMode="decimal" placeholder="Every order" hint="Without delivery. It keeps six small cables from filling a card." defaultValue={s.smallest || ''} error={fields.smallest} /></div>
          <div class="dk-wide"><label class="dk-check"><input type="checkbox" name="on" defaultChecked={s.on} />Customers can collect</label><p class="soft">Customers do not see these gifts or amounts. With more than one gift the shop says "The more you buy, the bigger your gift", and they read their own once their card is full. Some are halfway, so change the gifts with care, and give those that are due before you switch the card off.</p></div>
          {message && !Object.keys(fields).length && <Note>{message}</Note>}
          <p class="dk-links dk-wide"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : 'Save the gift card'}</button></p>
        </form>
      </section>
      {given.length > 0 && <section>
        <h2>Gifts you gave</h2>
        <ul class="dk-team">{given.map((g) => <li key={g.id}><div><p><b>{g.name}</b><small>{[dayName(g.created_at), g.given_by].filter(Boolean).join(', ')}</small></p><p>{g.gift}<small>{money(Number(g.spent))} in {PLACES} orders</small></p>
          <button class="btn small quiet" type="button" aria-label={`Undo the gift for ${g.name}`} onClick={() => sure({ title: `${g.name} did not get it?`, text: 'Their six orders go back on the card.', yes: 'Put them back', no: 'They have it' }, () => save({ type: 'gift_undo', id: g.id }), `The card of ${g.name} is full again`)}>Undo</button></div></li>)}</ul>
      </section>}
    </>
  );
}
