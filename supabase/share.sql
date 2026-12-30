create table if not exists public.shares (id uuid primary key default gen_random_uuid(), owner uuid not null default auth.uid() references auth.users on delete cascade, project text not null, data jsonb not null, status text not null default 'waiting', comment text, client_name text, created_at timestamptz default now(), answered_at timestamptz);
alter table public.shares enable row level security;
create policy "own shares" on public.shares for all to authenticated using (owner=auth.uid()) with check (owner=auth.uid());
create or replace function public.get_share(share_id uuid) returns json language sql security definer set search_path='' as
$$ select json_build_object('data',data,'status',status,'comment',comment) from public.shares where id=share_id $$;
create or replace function public.answer_share(share_id uuid, answer text, note text, who text) returns boolean language plpgsql security definer set search_path='' as
$$ begin
 if answer not in ('approved','changes','rejected') or length(coalesce(note,''))>2000 or length(coalesce(who,'')) not between 1 and 80 then return false; end if;
 update public.shares set status=answer, comment=note, client_name=who, answered_at=now() where id=share_id and status='waiting';
 return found; end $$;
