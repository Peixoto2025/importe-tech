create table if not exists public.client_plans(
  user_id uuid primary key references auth.users(id) on delete cascade,
  plan text check (plan in ('bronze','prata','ouro')) not null,
  start_date date not null default current_date,
  end_date date not null default (current_date + interval '1 year')
);
alter table public.client_plans enable row level security;
create policy cp_self on public.client_plans for select using (auth.uid()=user_id);
create policy cp_upsert_self on public.client_plans for insert with check (auth.uid()=user_id);
create policy cp_update_self on public.client_plans for update using (auth.uid()=user_id);