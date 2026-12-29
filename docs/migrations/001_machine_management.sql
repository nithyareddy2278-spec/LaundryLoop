-- Run once in the LaundryLoop Supabase SQL Editor.
begin;

alter table public.machines add column if not exists retired_at timestamptz;
alter table public.machines drop constraint if exists retired_machine_is_broken;
alter table public.machines add constraint retired_machine_is_broken
  check (retired_at is null or broken);

create or replace function public.admin_add_machine(p_name text)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Admins only';
  end if;
  if p_name is null or length(trim(p_name)) not between 1 and 80 then
    raise exception 'Enter a machine name of up to 80 characters';
  end if;
  insert into machines(name) values (trim(p_name));
end $$;

create or replace function public.admin_remove_machine(p_machine int)
returns void language plpgsql security definer set search_path = public, pg_temp as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Admins only';
  end if;
  -- Serialize with the scheduler before checking reservations.
  perform pg_advisory_xact_lock(1);
  if not exists (select 1 from machines where id = p_machine and retired_at is null for update) then
    raise exception 'Machine not found';
  end if;
  if exists (select 1 from requests where machine_id = p_machine
      and status in ('offered', 'washing', 'collect')) then
    raise exception 'Finish the active reservation or wash before removing this machine';
  end if;
  update machines set retired_at = now(), broken = true where id = p_machine;
end $$;

revoke all on function public.admin_add_machine(text) from public, anon;
revoke all on function public.admin_remove_machine(int) from public, anon;
grant execute on function public.admin_add_machine(text) to authenticated;
grant execute on function public.admin_remove_machine(int) to authenticated;
commit;
