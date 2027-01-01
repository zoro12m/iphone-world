import { useEffect, useState } from 'preact/hooks';
import { send, SendError } from '~/client/send';
import { shopDay } from '~/lib/day';
import { money } from '~/lib/money';
import { payName } from '~/lib/pay';
import { dayName, say } from './desk-parts';
import { linkTo, type DeskData, type Part } from './desk-types';
import { Field, Ico, niceDate, Note, useSubmit, values } from './ui';

interface Closed { day: string; start: number; came_in: number; taken: number; counted: number; note: string; by_name: string | null }
interface Day { day: string; cash: number; parts: Record<string, number>; other: Record<string, number>; last: Closed | null; closed: Closed | null; days: Closed[] }
const names: [string, string][] = [['orders', 'Orders'], ['counter', 'At the counter'], ['repairs', 'Repairs'], ['back', 'Given back']];
/** What is too much or too little in the drawer. */
const over = (c: Closed) => Math.round((Number(c.counted) - (Number(c.start) + Number(c.came_in) - Number(c.taken))) * 100) / 100;
const said = (n: number) => (n === 0 ? 'It is right' : n > 0 ? `${money(n)} too much` : `${money(-n)} missing`);

/** Counting the drawer at the end of a day: what the desk knows came in as cash, against what lies there. */
export default function Cash({ data, save }: { data: DeskData } & Pick<Part, 'save'>) {
  const today = shopDay(), [day, setDay] = useState(today);
  const [now, setNow] = useState<Day | null>(null), [problem, setProblem] = useState<string | null>(null);
  const [v, setV] = useState({ start: '', taken: '', counted: '' });
  const { busy, message, fields, form, run } = useSubmit();
  const show = (d: Day, fill: boolean) => {
    setNow(d); setProblem(null);
    // The drawer starts with what lay there the evening before. Whoever typed already keeps it.
    if (fill) setV(d.closed ? { start: String(d.closed.start), taken: String(d.closed.taken), counted: String(d.closed.counted) } : { start: d.last ? String(Number(d.last.counted)) : '', taken: '', counted: '' });
  };
  useEffect(() => {
    let current = true, fill = now?.day !== day;
    send<Day>(`staff/cash?day=${day}`).then((d) => { if (current) show(d, fill); }, (e: SendError) => current && setProblem(e.message));
    return () => { current = false; };
  }, [day, data]);
  const set = (key: keyof typeof v) => (e: Event) => setV({ ...v, [key]: (e.target as HTMLInputElement).value });
  const should = now ? Number(v.start || 0) + Number(now.cash) - Number(v.taken || 0) : 0, diff = Math.round((Number(v.counted) - should) * 100) / 100;
  const submit = (e: SubmitEvent) => {
    e.preventDefault();
    void run(async () => {
      if (!v.counted.trim()) throw new SendError('Enter what you counted.', 'check_fields', { counted: 'Enter what you counted.' });
      show(await save<Day>({ path: 'cash', day, start: Number(v.start || 0), taken: Number(v.taken || 0), counted: Number(v.counted), note: values(form.current!).note ?? '' }), false);
      say(`${niceDate(day)} is closed`);
    });
  };
  return (
    <>
      <p class="dk-up"><a class="link" href={linkTo('Dashboard')}><Ico name="left" size={18} />Dashboard</a></p>
      <header class="dk-numbers"><h2>Count the drawer</h2><label class="field"><span class="sr">Day</span><input type="date" max={today} value={day} onChange={(e) => { const d = (e.target as HTMLInputElement).value; if (d) setDay(d); }} /></label></header>
      {problem && <Note>{problem}</Note>}
      {now && <div class="dk-pair">
        <section><header><h2>In cash {dayName(day).toLowerCase()}</h2></header>
          <ul class="dk-rank">{names.filter(([key]) => now.parts[key]).map(([key, name]) => <li key={key}><span>{name}</span><b class="num">{money(Number(now.parts[key]))}</b></li>)}<li><span>All together</span><b class="num">{money(Number(now.cash))}</b></li></ul>
          {Object.keys(now.other).length > 0 && <><h3>Paid another way, not in the drawer</h3><ul class="dk-rank">{Object.entries(now.other).map(([how, n]) => <li key={how}><span>{payName(how)}</span><b class="num">{money(Number(n))}</b></li>)}</ul></>}
          {data.ledger && <p class="dk-foot">A sale that stands only in your ledger is not in it.</p>}
        </section>
        <section><header><h2>In the drawer</h2></header>
          <form method="post" class="dk-drawer" ref={form} noValidate onSubmit={submit} key={day}>
            <Field label="It started with, in $" name="start" type="number" min="0" step="any" inputMode="decimal" value={v.start} onInput={set('start')} hint={now.last && !now.closed ? `Counted ${niceDate(now.last.day)}.` : undefined} error={fields.start} />
            <Field label="Taken out, in $" name="taken" type="number" min="0" step="any" inputMode="decimal" placeholder="0" value={v.taken} onInput={set('taken')} hint="For the bank, a supplier or coffee." error={fields.taken} />
            <Field label="You count now, in $" name="counted" type="number" min="0" step="any" inputMode="decimal" value={v.counted} onInput={set('counted')} error={fields.counted} />
            <p class="dk-after num" aria-live="polite">There should be <b>{money(should)}</b>{v.counted.trim() && <>. <b data-low={diff < 0 || undefined}>{said(diff)}</b></>}</p>
            <Field label="Note (optional)" name="note" maxLength={300} defaultValue={now.closed?.note} error={fields.note} />
            {message && !Object.keys(fields).length && <Note>{message}</Note>}
            <p class="dk-links"><button class="btn lime" disabled={busy}>{busy ? 'Saving' : now.closed ? 'Save it again' : 'Close the day'}</button>{now.closed && <span class="soft">Closed by {now.closed.by_name}</span>}</p>
          </form>
        </section>
      </div>}
      {now && now.days.length > 0 && <section><header><h2>The days before</h2></header><ul class="dk-rank">{now.days.map((c) => <li key={c.day}><span>{niceDate(c.day)}{c.note && <small>{c.note}</small>}</span><small class="num">{said(over(c))}</small><b class="num">{money(Number(c.counted))}</b></li>)}</ul></section>}
    </>
  );
}
