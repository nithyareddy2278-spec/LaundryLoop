-- Run once in the Supabase SQL Editor.
-- Lets a student start a wash that runs longer than the free time they entered,
-- and updates the queue straight after the wash starts.
create or replace function public.start_wash(p_machine int, p_minutes int) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_minutes is null or p_minutes not between 15 and 120 then
    raise exception 'Enter a wash time between 15 and 120 minutes';
  end if;
  perform tick();
  update requests set status = 'washing', cycle_minutes = p_minutes,
    ends_at = now() + make_interval(mins => p_minutes),
    free_until = greatest(free_until, now() + make_interval(mins => p_minutes))
    where user_id = auth.uid() and machine_id = p_machine and status = 'offered';
  if not found then raise exception 'This machine is not reserved for you'; end if;
  perform tick();
end $$;
