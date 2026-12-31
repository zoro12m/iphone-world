-- The ledger can say that no customs were paid for a phone ("Not mjamrak"). The desk shows it, so nobody hands over such a phone without knowing.
-- A phone without that word is mjamrak, as in the ledger itself. The code that is online before this knows nothing about it, and goes on working.
alter table public.ledger_phones add column no_customs boolean not null default false;

-- The same function as before, with that one word more.
create or replace function public.ledger_sync(p_rev bigint, p_phones jsonb) returns jsonb
language plpgsql volatile set search_path = '' as $$
declare
  f public.ledger_phones;
  v_ids text[];
  v_taken boolean;
  v_hid boolean;
  v_shop boolean := false;
begin
  perform public.lock_ledger();
  if jsonb_typeof(p_phones) is distinct from 'array' or p_rev is null then
    raise exception 'bad_answer';
  end if;
  update public.ledger_link set rev = p_rev, looked_at = now(), problem = null where rev <= p_rev;
  if not found then
    -- Nobody is linked any more, or a newer answer was here first.
    return jsonb_build_object('shop', false);
  end if;

  v_ids := array(select x ->> 'id' from jsonb_array_elements(p_phones) x);
  perform 1 from public.products where id in (select product_id from public.ledger_phones where gone_at is null or id = any (v_ids)) order by id for update;
  insert into public.ledger_phones as l (id, name, imei, storage, color, battery, is_new, asking, no_customs)
    select distinct on (x.id) x.id, coalesce(x.name, ''), coalesce(x.imei, ''), coalesce(x.storage, ''), coalesce(x.color, ''), coalesce(x.battery, ''), coalesce(x.is_new, false), x.asking, coalesce(x.no_customs, false)
    from jsonb_to_recordset(p_phones) as x (id text, name text, imei text, storage text, color text, battery text, is_new boolean, asking numeric, no_customs boolean) order by x.id
    on conflict (id) do update set name = excluded.name, imei = excluded.imei, storage = excluded.storage, color = excluded.color,
      battery = excluded.battery, is_new = excluded.is_new, asking = excluded.asking, no_customs = excluded.no_customs
      where (l.name, l.imei, l.storage, l.color, l.battery, l.is_new, l.asking, l.no_customs) is distinct from
        (excluded.name, excluded.imei, excluded.storage, excluded.color, excluded.battery, excluded.is_new, excluded.asking, excluded.no_customs);
  for f in select * from public.ledger_phones where (gone_at is null) <> (id = any (v_ids)) order by product_id, id for update loop
    if f.gone_at is null then
      -- It left. A phone that somebody ordered on the site took its piece along then.
      v_taken := f.product_id is not null and f.order_id is null
        and public.change_stock(f.product_id, f.piece_storage, f.piece_color, -1, public.ledger_note(f)) is not null;
      update public.ledger_phones set gone_at = now(), taken = v_taken where id = f.id;
      -- A pre-owned phone was the only one of its kind, so its page goes too. A new model stays, and says that it is sold out.
      update public.products p set active = false, updated_at = now() where p.id = f.product_id and p.active and p.condition <> 'new' and p.stock = 0
        and not p.preorder and not exists (select 1 from public.ledger_phones o where o.product_id = p.id and o.gone_at is null);
      v_hid := found;
      update public.ledger_phones set hid = v_hid where id = f.id and hid <> v_hid;
    else
      -- It is back: the sale was undone, or it was taken out by mistake.
      if f.taken and f.product_id is not null then
        perform public.change_stock(f.product_id, f.piece_storage, f.piece_color, 1, public.ledger_note(f));
      end if;
      if f.hid then
        update public.products set active = true, updated_at = now() where id = f.product_id and not active;
      end if;
      update public.ledger_phones set gone_at = null, taken = false, hid = false where id = f.id;
    end if;
    v_shop := v_shop or f.product_id is not null;
  end loop;
  -- Whether a page of the shop shows something else now.
  return jsonb_build_object('shop', v_shop);
end $$;

-- The same as before: the phone that came in first goes first. But one that is not mjamrak only goes when there is no other.
create or replace function public.keep_ledger_phones() returns trigger
language plpgsql set search_path = '' as $$
begin
  -- As a list it is looked up once. After "in (select ... limit ... for update)" the database may look again for every row, and takes too many.
  update public.ledger_phones set order_id = new.order_id where id = any (array(
    select id from public.ledger_phones where product_id = new.product_id and piece_storage = coalesce(new.storage, '') and piece_color = coalesce(new.color, '')
      and gone_at is null and order_id is null order by no_customs, first_seen, id limit new.quantity for update));
  return null;
end $$;
