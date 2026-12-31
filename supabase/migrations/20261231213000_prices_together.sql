-- New prices for many products in one go: all of them, or none.
--
-- The desk sends what it showed next to what it wants. When somebody else changed one of these prices in between, nothing changes and the desk shows the new ones.
-- What is in a sale stays out: its old price belongs to it, and `end_sale` puts it back.
create function public.staff_set_prices(p_changes jsonb) returns integer
language plpgsql volatile set search_path = '' as $$
declare
  v_asked integer := jsonb_array_length(p_changes);
  v_changed integer;
begin
  -- Always in the same order, so two people who do this at once wait for each other instead of blocking each other.
  perform 1 from public.products p where p.id in (select (c ->> 'id')::integer from jsonb_array_elements(p_changes) c) order by p.id for update;
  update public.products p set price = c.price, storage_prices = c.sizes, updated_at = now()
    from (select (x ->> 'id')::integer as id, (x ->> 'was')::numeric as was, (x ->> 'price')::numeric as price, x -> 'was_sizes' as was_sizes, x -> 'sizes' as sizes
          from jsonb_array_elements(p_changes) x) c
    where p.id = c.id and p.price = c.was and p.storage_prices = c.was_sizes and p.compare_at_price is null and not p.price_on_request and c.price >= 0;
  get diagnostics v_changed = row_count;
  if v_changed <> v_asked then
    raise exception 'prices_changed';
  end if;
  return v_changed;
end $$;

revoke all on function public.staff_set_prices(jsonb) from public, anon, authenticated;
grant execute on function public.staff_set_prices(jsonb) to service_role;

-- Two columns that point at another table and had no index: deleting a product, or a request of the ledger, read the whole table for them.
create index if not exists stock_alerts_product_id_idx on public.stock_alerts (product_id);
create index if not exists ledger_requests_corrects_idx on public.ledger_requests (corrects) where corrects is not null;
