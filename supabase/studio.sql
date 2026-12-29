create table if not exists public.workspaces (user_id uuid primary key references auth.users on delete cascade, data jsonb not null, updated_at timestamptz default now());
alter table public.workspaces enable row level security;
create policy "own workspace" on public.workspaces for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
insert into storage.buckets (id,name,public,file_size_limit) values ('studio','studio',false,10485760) on conflict do nothing;
create or replace function public.studio_used() returns bigint language sql security definer set search_path='' as
$$ select coalesce(sum((metadata->>'size')::bigint),0) from storage.objects where bucket_id='studio' and (storage.foldername(name))[1]=auth.uid()::text $$;
create policy "studio read" on storage.objects for select to authenticated using (bucket_id='studio' and (storage.foldername(name))[1]=auth.uid()::text);
create policy "studio upload" on storage.objects for insert to authenticated with check (bucket_id='studio' and (storage.foldername(name))[1]=auth.uid()::text and public.studio_used() < 52428800);
create policy "studio delete" on storage.objects for delete to authenticated using (bucket_id='studio' and (storage.foldername(name))[1]=auth.uid()::text);
