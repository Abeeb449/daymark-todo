-- Daymark database setup
-- Run the entire file in Supabase Dashboard > SQL Editor > New query.
-- All user data is protected by PostgreSQL Row Level Security (RLS).

create table if not exists public.todo_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade default auth.uid(),
  name text not null check (char_length(btrim(name)) between 1 and 60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.todo_items (
  id uuid primary key default gen_random_uuid(),
  list_id uuid not null references public.todo_lists (id) on delete cascade,
  text text not null check (char_length(btrim(text)) between 1 and 240),
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists todo_lists_user_id_idx
  on public.todo_lists (user_id, created_at);

create index if not exists todo_items_list_id_created_at_idx
  on public.todo_items (list_id, created_at);

-- Enable RLS. These rules are enforced by Postgres for every API request.
alter table public.todo_lists enable row level security;
alter table public.todo_items enable row level security;

-- Remove any prior policies with these names so this script can be safely re-run.
drop policy if exists "Users can read their own lists" on public.todo_lists;
drop policy if exists "Users can create their own lists" on public.todo_lists;
drop policy if exists "Users can update their own lists" on public.todo_lists;
drop policy if exists "Users can delete their own lists" on public.todo_lists;

drop policy if exists "Users can read items in their own lists" on public.todo_items;
drop policy if exists "Users can add items to their own lists" on public.todo_items;
drop policy if exists "Users can update items in their own lists" on public.todo_items;
drop policy if exists "Users can delete items in their own lists" on public.todo_items;

create policy "Users can read their own lists"
  on public.todo_lists for select to authenticated
  using ((select auth.uid()) = user_id);

create policy "Users can create their own lists"
  on public.todo_lists for insert to authenticated
  with check ((select auth.uid()) = user_id);

create policy "Users can update their own lists"
  on public.todo_lists for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

create policy "Users can delete their own lists"
  on public.todo_lists for delete to authenticated
  using ((select auth.uid()) = user_id);

-- Items inherit ownership from their parent list. A user cannot read, add,
-- edit, or delete an item unless they own the list it belongs to.
create policy "Users can read items in their own lists"
  on public.todo_items for select to authenticated
  using (
    exists (
      select 1 from public.todo_lists as parent_list
      where parent_list.id = todo_items.list_id
        and parent_list.user_id = (select auth.uid())
    )
  );

create policy "Users can add items to their own lists"
  on public.todo_items for insert to authenticated
  with check (
    exists (
      select 1 from public.todo_lists as parent_list
      where parent_list.id = todo_items.list_id
        and parent_list.user_id = (select auth.uid())
    )
  );

create policy "Users can update items in their own lists"
  on public.todo_items for update to authenticated
  using (
    exists (
      select 1 from public.todo_lists as parent_list
      where parent_list.id = todo_items.list_id
        and parent_list.user_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1 from public.todo_lists as parent_list
      where parent_list.id = todo_items.list_id
        and parent_list.user_id = (select auth.uid())
    )
  );

create policy "Users can delete items in their own lists"
  on public.todo_items for delete to authenticated
  using (
    exists (
      select 1 from public.todo_lists as parent_list
      where parent_list.id = todo_items.list_id
        and parent_list.user_id = (select auth.uid())
    )
  );

-- Grant only the operations the signed-in app needs. There are no anon grants.
grant usage on schema public to authenticated;
grant select, insert, update, delete on public.todo_lists to authenticated;
grant select, insert, update, delete on public.todo_items to authenticated;
revoke all on public.todo_lists from anon, public;
revoke all on public.todo_items from anon, public;

-- Note: auth.users handles password hashing and session issuance. The app never
-- receives or stores a plaintext password after sign-up/sign-in completes.
