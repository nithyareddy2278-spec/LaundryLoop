-- LaundryLoop: run once in Supabase > SQL Editor

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  name text not null, roll_number text, block text,
  is_admin boolean not null default false
);

create table public.machines (
  id serial primary key,
  name text not null unique,
  broken boolean not null default false
);

create table public.requests (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles,
  free_from timestamptz not null,
  free_until timestamptz not null,
  cycle_minutes int not null check (cycle_minutes between 15 and 120),
  status text not null default 'waiting' check (status in
    ('waiting','offered','washing','collect','done','cancelled','missed','expired')),
  machine_id int references public.machines,
  offered_at timestamptz, ends_at timestamptz,
  created_at timestamptz not null default now(),
  check (free_until >= free_from + make_interval(mins => cycle_minutes))
);
-- no double bookings: one active request per student and per machine
create unique index one_per_user on public.requests(user_id)
  where status in ('waiting','offered','washing','collect');
create unique index one_per_machine on public.requests(machine_id)
  where status in ('offered','washing','collect');

create table public.issues (
  id bigint generated always as identity primary key,
  machine_id int not null references public.machines,
  user_id uuid not null references public.profiles,
  description text not null check (length(description) between 5 and 500),
  resolved boolean not null default false,
  created_at timestamptz not null default now()
);

create function public.new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles(id, name, roll_number, block) values (new.id,
    coalesce(new.raw_user_meta_data->>'name', 'Student'),
    new.raw_user_meta_data->>'roll_number', new.raw_user_meta_data->>'block');
  return new;
end $$;
create trigger on_signup after insert on auth.users
  for each row execute function public.new_user();

-- Advances the queue: timeouts, finished washes, new offers
create function public.tick() returns void
language plpgsql security definer set search_path = public as $$
declare m record; c requests; e requests; t timestamptz; ok boolean;
begin
  perform pg_advisory_xact_lock(1);  -- one scheduler at a time
  update requests set status = 'missed'
    where status = 'offered' and offered_at < now() - interval '10 minutes';
  update requests set status = 'collect' where status = 'washing' and ends_at <= now();
  update requests set status = 'expired' where status = 'waiting'
    and free_until < now() + make_interval(mins => cycle_minutes);

  for m in select id from machines mc where not broken and not exists
      (select 1 from requests r where r.machine_id = mc.id
       and r.status in ('offered','washing','collect')) order by id
  loop
    -- shortest window first, only if everyone ahead can still finish in theirs
    for c in select * from requests where status = 'waiting' and free_from <= now()
        order by free_until, created_at
    loop
      ok := true;
      t := now() + make_interval(mins => c.cycle_minutes);
      for e in select * from requests where status = 'waiting'
          and (created_at, id) < (c.created_at, c.id) order by created_at, id
      loop
        t := greatest(t, e.free_from) + make_interval(mins => e.cycle_minutes);
        if t > e.free_until then ok := false; exit; end if;
      end loop;
      if ok then
        update requests set status = 'offered', machine_id = m.id, offered_at = now()
          where id = c.id;
        exit;
      end if;
    end loop;
  end loop;
end $$;

create function public.join_queue(p_from timestamptz, p_until timestamptz, p_minutes int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Please log in'; end if;
  if p_until < greatest(p_from, now()) + make_interval(mins => p_minutes) then
    raise exception 'Your free time is too short for this wash';
  end if;
  insert into requests(user_id, free_from, free_until, cycle_minutes)
    values (auth.uid(), p_from, p_until, p_minutes);
  perform tick();
end $$;

create function public.leave_queue() returns void
language plpgsql security definer set search_path = public as $$
begin
  update requests set status = 'cancelled'
    where user_id = auth.uid() and status in ('waiting','offered');
  perform tick();
end $$;

-- called from the machine's QR page
create function public.start_wash(p_machine int, p_minutes int) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform tick();
  update requests set status = 'washing', cycle_minutes = p_minutes,
    ends_at = now() + make_interval(mins => p_minutes)
    where user_id = auth.uid() and machine_id = p_machine and status = 'offered';
  if not found then raise exception 'This machine is not reserved for you'; end if;
end $$;

create function public.collect(p_machine int) returns void
language plpgsql security definer set search_path = public as $$
begin
  perform tick();
  update requests set status = 'done'
    where user_id = auth.uid() and machine_id = p_machine and status = 'collect';
  if not found then raise exception 'Nothing of yours to collect here'; end if;
  perform tick();
end $$;

-- admin override: mark broken/fixed, or free a stuck machine (p_broken = false)
create function public.admin_set_machine(p_machine int, p_broken boolean) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = auth.uid() and is_admin) then
    raise exception 'Admins only';
  end if;
  update machines set broken = p_broken where id = p_machine;
  update requests set status = 'cancelled'
    where machine_id = p_machine and status in ('offered','washing','collect');
  perform tick();
end $$;

-- security: everyone logged in can read the queue; changes go through functions
alter table public.profiles enable row level security;
alter table public.machines enable row level security;
alter table public.requests enable row level security;
alter table public.issues enable row level security;
create policy read_own on public.profiles for select to authenticated using (id = auth.uid());
create policy read_machines on public.machines for select to authenticated using (true);
create policy read_queue on public.requests for select to authenticated using (true);
create policy read_issues on public.issues for select to authenticated using (true);
create policy add_issue on public.issues for insert to authenticated with check (user_id = auth.uid());

revoke execute on all functions in schema public from public, anon;
grant execute on all functions in schema public to authenticated;

insert into public.machines(name) values ('Washing Machine 1'), ('Washing Machine 2'), ('Washing Machine 3');

create extension if not exists pg_cron;
select cron.schedule('laundry-tick', '* * * * *', 'select public.tick()');

grant select on public.profiles, public.machines, public.requests, public.issues to authenticated;
grant insert on public.issues to authenticated;
