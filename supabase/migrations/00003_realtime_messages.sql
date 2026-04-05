-- Enable Realtime for messages table
alter publication supabase_realtime add table public.messages;

-- Allow authenticated users to insert messages (policy might already exist)
do $$
begin
  if not exists (
    select 1 from pg_policies where policyname = 'Authenticated users can send messages'
  ) then
    create policy "Authenticated users can send messages"
      on public.messages for insert
      with check (auth.uid() = user_id);
  end if;
end $$;
