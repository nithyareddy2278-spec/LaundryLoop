-- Free-time slots and queue logic, copied from the live Supabase project.
-- Run after 001. The column setup, trigger and permissions below were written to go with the functions.
alter table public.requests add column if not exists slots tstzmultirange;
update public.requests set slots = tstzmultirange(tstzrange(free_from, free_until)) where slots is null;

CREATE OR REPLACE FUNCTION public.fill_slots()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
  if new.slots is null then
    new.slots := tstzmultirange(tstzrange(new.free_from, new.free_until));
  end if;
  return new;
end $function$;

CREATE OR REPLACE FUNCTION public.next_start(p_slots tstzmultirange, p_after timestamp with time zone, p_minutes integer)
 RETURNS timestamp with time zone
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select min(greatest(lower(r), p_after)) from unnest(p_slots) as u(r)
  where greatest(lower(r), p_after) + make_interval(mins => p_minutes) <= upper(r)
$function$;

CREATE OR REPLACE FUNCTION public.join_queue_slots(p_slots jsonb, p_minutes integer)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare s tstzmultirange;
begin
  if auth.uid() is null then raise exception 'Please log in'; end if;
  if jsonb_array_length(p_slots) not between 1 and 3 then
    raise exception 'Add between 1 and 3 free times';
  end if;
  if exists (select 1 from jsonb_to_recordset(p_slots) as x("from" timestamptz, until timestamptz)
      where x.until < greatest(x."from", now()) + make_interval(mins => p_minutes)) then
    raise exception 'Each free time must be in the future and fit the whole wash';
  end if;
  select range_agg(tstzrange(x."from", x.until)) into s
    from jsonb_to_recordset(p_slots) as x("from" timestamptz, until timestamptz);
  insert into requests(user_id, free_from, free_until, cycle_minutes, slots)
    values (auth.uid(), lower(s), upper(s), p_minutes, s);
  perform tick();
end $function$;

CREATE OR REPLACE FUNCTION public.tick()
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare m record; c requests; e requests; free timestamptz[]; mine int; k int;
  s timestamptz; ok boolean;
begin
  perform pg_advisory_xact_lock(1);
  update requests set status = 'missed'
    where status = 'offered' and offered_at < now() - interval '10 minutes';
  update requests set status = 'collect' where status = 'washing' and ends_at <= now();
  update requests set status = 'expired'
    where status = 'waiting' and next_start(slots, now(), cycle_minutes) is null;

  for m in select id from machines mc where not broken and not exists
      (select 1 from requests r where r.machine_id = mc.id
       and r.status in ('offered','washing','collect')) order by id
  loop
    for c in select * from requests where status = 'waiting'
        and next_start(slots, now(), cycle_minutes) <= now()
        order by upper(slots), created_at
    loop
      -- when each working machine is next free
      select array_agg(case r.status when 'washing' then r.ends_at
               when 'offered' then now() + make_interval(mins => r.cycle_minutes)
               else now() end order by mc.id) into free
        from machines mc left join requests r on r.machine_id = mc.id
          and r.status in ('offered','washing','collect')
        where not mc.broken;
      -- position of this machine in that list
      select count(*) into mine from machines where not broken and id <= m.id;
      free[mine] := now() + make_interval(mins => c.cycle_minutes);
      ok := true;
      -- everyone ahead must still be able to wash
      for e in select * from requests where status = 'waiting'
          and (created_at, id) < (c.created_at, c.id) order by created_at, id
      loop
        select g into k from generate_subscripts(free, 1) as g order by free[g] limit 1;
        s := next_start(e.slots, free[k], e.cycle_minutes);
        if s is null then ok := false; exit; end if;
        free[k] := s + make_interval(mins => e.cycle_minutes);
      end loop;
      if ok then
        update requests set status = 'offered', machine_id = m.id, offered_at = now()
          where id = c.id;
        exit;
      end if;
    end loop;
  end loop;
end $function$;

drop trigger if exists fill_slots on public.requests;
create trigger fill_slots before insert on public.requests
  for each row execute function public.fill_slots();

revoke execute on function public.join_queue_slots(jsonb, int) from public, anon;
grant execute on function public.join_queue_slots(jsonb, int) to authenticated;
