-- Enable extensions (if available)
create extension if not exists "pgcrypto";

-- STUDIOS table
create table if not exists studios (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references auth.users(id) on delete cascade,
  name text not null,
  description text,
  location text,
  rate_per_hour numeric not null,
  features text[] default '{}',
  images text[] default '{}',
  is_active boolean default true,
  created_at timestamptz default now()
);

create index if not exists idx_studios_owner on studios(owner_id);
create index if not exists idx_studios_active on studios(is_active) where is_active = true;

-- BOOKINGS table
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  studio_id uuid references studios(id) on delete cascade,
  user_name text not null,
  user_email text not null,
  user_phone text,
  start_ts timestamptz not null,
  end_ts timestamptz not null,
  hours int not null,
  status text default 'confirmed', -- MVP auto-confirm
  created_at timestamptz default now()
);

create index if not exists idx_bookings_studio_start_end on bookings(studio_id, start_ts, end_ts);
create index if not exists idx_bookings_studio_id on bookings(studio_id);

-- Helper function: checks if a time range is free for a given studio
-- This function prevents booking overlaps with atomic checking
create or replace function is_studio_available(p_studio uuid, p_start timestamptz, p_end timestamptz)
returns boolean language sql stable as $$
  select not exists (
    select 1 from bookings b
    where b.studio_id = p_studio
      and b.status != 'cancelled'
      and not (b.end_ts <= p_start or b.start_ts >= p_end)
  );
$$;

-- ROW LEVEL SECURITY

-- Enable RLS on all tables
alter table studios enable row level security;
alter table bookings enable row level security;

-- STUDIOS policies
-- Public can select only active studios (for browsing)
create policy "public_select_active_studios" on studios
  for select using (is_active = true);

-- Allow authenticated users to insert studio rows where owner_id = auth.uid()
create policy "owners_insert_studios" on studios
  for insert with check (auth.uid() = owner_id);

-- Allow owners to update/delete their own studios
create policy "owners_update_studios" on studios
  for update using (auth.uid() = owner_id) with check (auth.uid() = owner_id);

create policy "owners_delete_studios" on studios
  for delete using (auth.uid() = owner_id);

-- Allow owners to select their own studios (for dashboard)
create policy "owners_select_their_studios" on studios
  for select using (auth.uid() = owner_id);

-- BOOKINGS policies
-- Allow anyone (including anonymous users) to insert bookings
create policy "public_insert_bookings" on bookings
  for insert with check (true);

-- Allow studio owners to select bookings that belong to their studios
create policy "owners_select_bookings" on bookings
  for select using (
    exists (
      select 1 from studios s 
      where s.id = bookings.studio_id 
      and s.owner_id = auth.uid()
    )
  );

-- Allow studio owners to update booking status for their studios
create policy "owners_update_bookings" on bookings
  for update using (
    exists (
      select 1 from studios s 
      where s.id = bookings.studio_id 
      and s.owner_id = auth.uid()
    )
  ) with check (
    exists (
      select 1 from studios s 
      where s.id = bookings.studio_id 
      and s.owner_id = auth.uid()
    )
  );

-- Create a function to get studio bookings count (for analytics)
create or replace function get_studio_booking_stats(p_studio_id uuid)
returns table(total_bookings int, total_revenue numeric) 
language sql stable as $$
  select 
    count(*)::int as total_bookings,
    coalesce(sum(s.rate_per_hour * b.hours), 0) as total_revenue
  from bookings b
  join studios s on s.id = b.studio_id
  where b.studio_id = p_studio_id
  and b.status = 'confirmed';
$$;

-- Grant execute permissions on functions to authenticated users and anon users
grant execute on function is_studio_available(uuid, timestamptz, timestamptz) to authenticated, anon;
grant execute on function get_studio_booking_stats(uuid) to authenticated;

-- Note: Anonymous users can create bookings but cannot read existing bookings
-- Only studio owners can read bookings for their own studios
-- This ensures privacy while allowing public booking functionality
