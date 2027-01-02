import { useEffect, useState } from 'preact/hooks';
import { send, type SendError } from '~/client/send';
import { money } from '~/lib/money';
import { FindBox, useMore, when } from './desk-parts';
import { justMade, linkTo, type Area, type DeskData, type Sales } from './desk-types';
import { Ico, niceDate, Note } from './ui';

interface Said { id: number; at: string; by_name: string; what: string; about: string; was: string }

/** Who changed what, for the owner: settings, prices, accounts. What a text said before is there to copy. */
export function Log() {
  const [list, setList] = useState<Said[] | null>(null), [problem, setProblem] = useState<string | null>(null), [text, setText] = useState('');
  useEffect(() => { send<{ list: Said[] }>('staff/log').then((r) => setList(r.list), (e: SendError) => setProblem(e.message)); }, []);
  const words = text.trim().toLowerCase(), found = (list ?? []).filter((s) => !words || `${s.by_name} ${s.what} ${s.about} ${s.was}`.toLowerCase().includes(words));
  const { rows, more } = useMore(found, words);
  return (
    <section><h2>Who changed what</h2>
      <p>Settings, prices, codes and accounts, the last 200 changes. Orders, repairs and stock each keep a list of their own. Nobody can change this one.</p>
      {problem && <Note>{problem}</Note>}
      {!list && !problem && <p role="status">Looking</p>}
      {list && list.length === 0 && <p class="dk-none">Nothing was changed yet.</p>}
      {list && list.length > 0 && <>
        <div class="dk-find"><FindBox label="Find a change" placeholder="Name, product or setting" value={text} onValue={setText} /></div>
        {found.length === 0 && <p class="dk-none">Nothing matches that.</p>}
        <ul class="dk-log">{rows.map((s) => (
          <li key={s.id}><p><b>{s.what}</b>{s.about && <span>{s.about}</span>}</p><small>{s.by_name || 'The site itself'}, {when(s.at)}</small>
            {s.was && (s.was.length > 60 || s.was.includes('\n') ? <details><summary>What it was before</summary><p>{s.was}</p></details> : <small>Before: {s.was}</small>)}</li>
        ))}</ul>{more}
      </>}
    </section>
  );
}

/** Whether everything behind the desk does its work. What is not all right comes first, with what to do. */
export function State({ data }: { data: DeskData }) {
  const [sales, setSales] = useState<Sales | null>(null), [problem, setProblem] = useState(false);
  useEffect(() => { send<Sales>('staff/sales?days=7').then(setSales, () => setProblem(true)); }, []);
  const last = [data.backup?.last ?? '', justMade.at].sort().pop()!, age = last ? (Date.now() - Date.parse(last)) / 86_400_000 : Infinity;
  const link = data.ledger?.link, looked = link?.lookedAt ? (Date.now() - Date.parse(link.lookedAt)) / 60_000 : Infinity, broke = sales?.visitors.errors ?? [];
  const lines: { name: string; ok: boolean | null; says: string; to?: [string, Area, string] }[] = [
    { name: 'Website and database', ok: !problem, says: problem ? 'The numbers did not arrive. Try again in a minute.' : 'They answer.' },
    { name: 'Backups', ok: !data.backup ? null : age < 2, says: !data.backup ? 'Not switched on here.' : last ? `The last copy is of ${when(last).replace(/^(Today|Yesterday)/, (d) => d.toLowerCase())}.` : 'There is no copy yet.', to: ['Open backups', 'Settings', 'backups'] },
    ...(data.sharper ? [{ name: 'Small photos made sharp', ok: data.sharper.ok, says: data.sharper.ok ? `Tried ${when(data.sharper.at).replace(/^(Today|Yesterday)/, (d) => d.toLowerCase())}, and it works.` : 'Cloudflare does not do it just now. Until it does, the shop makes small photos larger by itself, and they look softer.' }] : []),
    { name: 'Alerts for new work', ok: data.alertsOn && !data.failed.length, says: !data.alertsOn ? 'Nobody hears about new orders.' : data.failed.length ? `${data.failed.length === 1 ? '1 alert' : `${data.failed.length} alerts`} did not arrive.` : 'Somebody hears them.', to: data.failed.length ? ['See them', 'Dashboard', ''] : ['Open alerts', 'Settings', 'alerts'] },
    ...(data.ledger ? [{ name: 'Your money ledger', ok: link?.lookedAt ? looked < 30 && !link.problem : null, says: !link?.lookedAt ? 'Not linked.' : link.problem ? 'It does not answer, or it refuses.' : `Looked at ${Math.max(0, Math.round(looked))} minutes ago.`, to: ['Open the link', 'Settings', 'ledger'] as [string, Area, string] }] : []),
    { name: 'Pages for customers', ok: sales ? broke.length === 0 : null, says: !sales ? 'Looking' : broke.length ? `${broke.length === 1 ? 'One page' : `${broke.length} pages`} had a problem in the last 7 days.` : 'No page broke in the last 7 days.', ...(broke.length > 0 && { to: ['See which', 'Dashboard', 'numbers'] as [string, Area, string] }) },
  ];
  lines.sort((a, b) => Number(a.ok !== false) - Number(b.ok !== false));
  return (
    <section><h2>Is everything working?</h2>
      <p>{lines.some((l) => l.ok === false) ? 'Something needs a look. It stands first.' : 'Everything that can be looked at from here is all right.'}</p>
      <ul class="dk-health">{lines.map((l) => <li key={l.name} data-ok={l.ok === null ? undefined : l.ok ? 'yes' : 'no'}><i aria-hidden="true">{l.ok !== null && <Ico name={l.ok ? 'check' : 'bell'} size={18} />}</i><p><b>{l.name}</b><small>{l.ok === false && <span class="sr">Not all right. </span>}{l.says}</small></p>{l.to && l.ok !== true && <a class="link" href={linkTo(l.to[1], l.to[2])}>{l.to[0]}</a>}</li>)}</ul>
      <p class="soft">Cloudflare also writes to the owner by email when the site has errors or comes near its free limit.</p>
    </section>
  );
}

/** How far the month is. Only the owner sees it. */
export function Goal({ month }: { month: Sales['month'] }) {
  if (!month) return null;
  const part = Math.max(0, Math.min(1, month.now / month.goal));
  return <div class="dk-goal"><p><b class="num">{Math.round((month.now / month.goal) * 100)}%</b> of this month’s {money(month.goal)}</p><div aria-hidden="true"><i style={`inline-size:${part * 100}%`} /></div></div>;
}
export const sinceWhen = (at: string) => (at ? niceDate(at) : '');
