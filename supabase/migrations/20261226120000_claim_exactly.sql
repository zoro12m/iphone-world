-- Never takes more messages than asked for.
-- After "in (select ... limit ... for update)" the database may look again for every row when the table is small, and then it takes more
-- each time. As a list it is looked up once. A free Worker can make 50 requests at a time, so the limit has to hold.
create or replace function public.claim_notifications(p_limit integer default 10) returns setof public.notifications
language sql volatile set search_path = '' as $$
  update public.notifications n set attempts = attempts + 1, next_attempt_at = now() + least(attempts + 1, 12) * interval '5 minutes'
  where n.id = any (array(
    select id from public.notifications where sent_at is null and next_attempt_at <= now() and attempts < 20
    order by id limit p_limit for update skip locked
  )) returning n.*;
$$;
