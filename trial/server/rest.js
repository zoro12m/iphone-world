/**
 * The part of Supabase's Data API (PostgREST) that the shop uses, on the Postgres inside the page.
 * It answers like the real one: rows as JSON made by Postgres itself, and errors with Postgres's own codes.
 */
const name = (s) => { if (!/^[a-z_][a-z0-9_]*$/i.test(s)) throw bad(`"${s}" is not a name`); return `"${s}"`; };
const text = (s) => `'${String(s).replaceAll("'", "''")}'`;
const bad = (message) => Object.assign(new Error(message), { status: 400, code: 'PGRST100' });

/** Cuts at the commas that are not inside brackets or quotes. */
export function parts(s) {
  const out = [];
  let depth = 0, quoted = false, from = 0;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (quoted) { if (c === '\\') i++; else if (c === '"') quoted = false; } else if (c === '"') quoted = true;
    else if (c === '(') depth++; else if (c === ')') depth--;
    else if (c === ',' && !depth) { out.push(s.slice(from, i)); from = i + 1; }
  }
  if (from < s.length || out.length) out.push(s.slice(from));
  return out;
}
const unquote = (s) => (s.startsWith('"') ? s.slice(1, -1).replace(/\\(.)/g, '$1') : s);
const signs = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=', like: 'like', ilike: 'ilike' };

/** One condition: `eq.5`, `not.in.(a,b)`, `is.null`. */
function condition(column, rule) {
  const not = rule.startsWith('not.');
  const [, op, value] = /^([a-z]+)\.(.*)$/s.exec(not ? rule.slice(4) : rule) ?? [];
  let sql;
  if (op === 'is') { if (!/^(null|true|false)$/i.test(value)) throw bad(rule); sql = `${column} is ${value}`; }
  else if (op === 'in') { const list = parts(value.slice(1, -1)).map((x) => text(unquote(x))); sql = list.length ? `${column} in (${list.join(',')})` : 'false'; }
  else if (signs[op]) sql = `${column} ${signs[op]} ${text(/like/.test(op) ? unquote(value).replaceAll('*', '%') : unquote(value))}`;
  else throw bad(rule);
  return not ? `not (${sql})` : sql;
}
/** `(a.eq.1,and(b.is.null,c.gt.2))` */
function group(table, list, joint) {
  return `(${parts(list.slice(1, -1)).map((item) => {
    const inner = /^(and|or)(\(.*\))$/s.exec(item);
    if (inner) return group(table, inner[2], inner[1]);
    const dot = item.indexOf('.');
    return condition(`${table}.${name(item.slice(0, dot))}`, item.slice(dot + 1));
  }).join(` ${joint} `)})`;
}

export function dataApi(db) {
  let keys, functions;
  const learn = async () => {
    keys ??= (await db.query(`select c.conrelid::regclass::text as "from", c.confrelid::regclass::text as "to", a.attname as "column", b.attname as "id",
        exists (select 1 from pg_index i where i.indrelid = c.conrelid and i.indisunique and i.indnkeyatts = 1 and i.indkey[0] = c.conkey[1] and i.indpred is null) as "one"
      from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = c.conkey[1] join pg_attribute b on b.attrelid = c.confrelid and b.attnum = c.confkey[1]
      where c.contype = 'f' and array_length(c.conkey, 1) = 1 and c.connamespace = 'public'::regnamespace`)).rows.map((k) => ({ ...k, from: k.from.replace(/^public\./, ''), to: k.to.replace(/^public\./, '') }));
    functions ??= new Map((await db.query(`select p.proname as name, p.proretset as many, t.typname as gives, coalesce((select json_agg(json_build_object('name', p.proargnames[i], 'type', format_type(p.proargtypes[i - 1], null), 'kind', (select typcategory from pg_type where oid = p.proargtypes[i - 1])) order by i) from generate_series(1, p.pronargs) i), '[]') as args
      from pg_proc p join pg_type t on t.oid = p.prorettype where p.pronamespace = 'public'::regnamespace and p.prokind = 'f'`)).rows.map((f) => [f.name, f]));
  };
  /** The columns of `select=`, with rows of related tables inside: `supplier:suppliers(name)`. */
  function columns(table, list, joins, query = new URLSearchParams()) {
    if (!list || list === '*') return `${table}.*`;
    return parts(list).map((item) => {
      const inside = /^(?:([a-z_]+):)?([a-z_]+)(!inner)?\((.*)\)$/s.exec(item.trim());
      if (!inside) return `${table}.${name(item.trim())}`;
      const [, alias, other, inner, wanted] = inside;
      const up = keys.find((k) => k.from === table && k.to === other), down = keys.find((k) => k.from === other && k.to === table);
      if (!up && !down) throw bad(`No relation between ${table} and ${other}`);
      const on = up ? `${other}.${name(up.id)} = ${table}.${name(up.column)}` : `${other}.${name(down.column)} = ${table}.${name(down.id)}`;
      if (inner) joins.push([other, on]);
      // A rule like `here.id=eq.5` says which of the related rows come along. Without "!inner" it leaves no row of the table itself out.
      const called = alias ?? other, only = inner ? [] : [...query].filter(([key]) => key.startsWith(`${called}.`)).map(([key, value]) => condition(`${other}.${name(key.slice(called.length + 1))}`, value));
      joins.seen = [...(joins.seen ?? []), called];
      const rows = `(select ${columns(other, wanted, [])} from public.${name(other)} as ${other} where ${[on, ...only].join(' and ')}) as x`;
      return `${up || down.one ? `(select row_to_json(x) from ${rows})` : `coalesce((select json_agg(x) from ${rows}), '[]'::json)`} as ${name(called)}`;
    }).join(', ');
  }
  const where = (table, query, joins) => {
    const all = [];
    for (const [key, value] of query) {
      if (['select', 'order', 'limit', 'offset', 'on_conflict'].includes(key)) continue;
      if (key === 'or' || key === 'and') { all.push(group(table, value, key)); continue; }
      const [column, of] = key.split('.').reverse();
      if (!of) { all.push(condition(`${table}.${name(column)}`, value)); continue; }
      const join = joins.find(([other]) => other === of);
      if (!join && joins.seen?.includes(of)) continue;
      if (!join) throw bad(key);
      join[1] += ` and ${condition(`${of}.${name(column)}`, value)}`;
    }
    for (const [other, on] of joins) all.push(`exists (select 1 from public.${name(other)} as ${other} where ${on})`);
    return all.length ? ` where ${all.join(' and ')}` : '';
  };
  const order = (table, list) => (list ? ` order by ${parts(list).map((x) => { const [column, ...how] = x.split('.'); return `${table}.${name(column)}${how.includes('desc') ? ' desc' : ''}${how.includes('nullslast') ? ' nulls last' : how.includes('nullsfirst') ? ' nulls first' : ''}`; }).join(', ')}` : '');
  const argument = (a, json) => {
    const at = `(${text(json)}::jsonb -> ${text(a.name)})`, plain = `(${text(json)}::jsonb ->> ${text(a.name)})`;
    if (a.type === 'jsonb') return at;
    if (a.type === 'json') return `${at}::json`;
    if (a.kind === 'A') return `(select case when jsonb_typeof(${at}) = 'array' then array(select jsonb_array_elements_text(${at}))::${a.type} end)`;
    return `${plain}::${a.type}`;
  };
  /** The one statement that answers a request. */
  function statement(method, path, query, body, prefer) {
    if (path.startsWith('rpc/')) {
      const f = functions.get(path.slice(4));
      if (!f) throw Object.assign(new Error(`Could not find the function public.${path.slice(4)}`), { status: 404, code: 'PGRST202' });
      const sent = JSON.parse(body || '{}');
      const unknown = Object.keys(sent).filter((k) => !f.args.some((a) => a.name === k));
      if (unknown.length) throw Object.assign(new Error(`Could not find the function public.${f.name}(${Object.keys(sent)})`), { status: 404, code: 'PGRST202' });
      const call = `public.${name(f.name)}(${f.args.filter((a) => a.name in sent).map((a) => `${name(a.name)} => ${argument(a, body)}`).join(', ')})`;
      if (f.many) return `select coalesce(json_agg(x), '[]')::text as body from ${call} as x`;
      return f.gives === 'void' ? `select null::text as body from (select ${call}) as x` : `select to_json(x.v)::text as body from (select ${call} as v) as x`;
    }
    const table = path, from = `public.${name(table)}`, joins = [], wanted = columns(table, query.get('select'), joins, query);
    const rows = (inner) => `with x as (${inner}) select coalesce(json_agg(x), '[]')::text as body from x`;
    if (method === 'GET') return `select coalesce(json_agg(x), '[]')::text as body from (select ${wanted} from ${from} as ${table}${where(table, query, joins)}${order(table, query.get('order'))}${query.has('limit') ? ` limit ${Number(query.get('limit'))}` : ''}${query.has('offset') ? ` offset ${Number(query.get('offset'))}` : ''}) as x`;
    if (method === 'DELETE') return rows(`delete from ${from} as ${table}${where(table, query, joins)} returning ${wanted}`);
    const sent = JSON.parse(body), list = Array.isArray(sent) ? sent : [sent], fields = [...new Set(list.flatMap(Object.keys))].map(name);
    if (method === 'PATCH') return rows(`update ${from} as ${table} set ${fields.map((f) => `${f} = new_row.${f}`).join(', ')} from json_populate_record(null::${from}, ${text(body)}::json) as new_row${where(table, query, joins)} returning ${wanted}`);
    if (method !== 'POST') throw bad(method);
    const again = /merge-duplicates/.test(prefer) ? ` on conflict (${query.get('on_conflict').split(',').map(name).join(', ')}) do update set ${fields.map((f) => `${f} = excluded.${f}`).join(', ')}` : '';
    return rows(`insert into ${from} as ${table} (${fields.join(', ')}) select ${fields.join(', ')} from json_populate_recordset(null::${from}, ${text(JSON.stringify(list))}::json)${again} returning ${wanted}`);
  }

  return async ({ method, path, query, body, prefer = '' }) => {
    await learn();
    try {
      const sql = statement(method, path, query, body, prefer);
      const answer = await db.transaction(async (tx) => {
        await tx.exec("set local role service_role; set local timezone to 'UTC'; set local search_path to public, extensions;");
        return (await tx.query(sql)).rows[0]?.body ?? null;
      });
      if (path.startsWith('rpc/') || method === 'GET') return { status: 200, body: answer ?? 'null' };
      const told = /return=representation/.test(prefer);
      return { status: method === 'POST' ? 201 : told ? 200 : 204, body: told ? answer : null };
    } catch (error) {
      const { code, message, detail: details = null, hint = null, status } = error;
      return { status: status ?? (code === '23505' || code === '23503' ? 409 : code === '42501' ? 403 : code === '42P01' ? 404 : 400), body: JSON.stringify({ code: code ?? 'XX000', message, details, hint }) };
    }
  };
}
