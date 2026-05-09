-- ==========================================
-- ELEGODDUS WEB LAB - SUPABASE SCHEMA
-- ==========================================

-- 1. Bảng Profiles (Lưu thông tin người dùng)
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade not null primary key,
  email text,
  full_name text,
  avatar_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Tự động tạo Profile khi có User mới đăng ký
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id, 
    new.email, 
    new.raw_user_meta_data->>'full_name', 
    new.raw_user_meta_data->>'avatar_url'
  );
  return new;
end;
$$ language plpgsql security definer;

-- Trigger cho hàm trên
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- 2. Bảng Services (Các dịch vụ cung cấp)
create table if not exists public.services (
  id uuid default gen_random_uuid() primary key,
  title text not null,
  description text,
  icon text,
  price_text text,
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Bảng Bookings (Các cuộc hẹn/Kèo)
create table if not exists public.bookings (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  service_id uuid references public.services(id) on delete set null,
  status text default 'pending' check (status in ('pending', 'accepted', 'rejected', 'cancelled')),
  scheduled_time timestamp with time zone not null,
  location text,
  notes text,
  cancel_reason text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- BẢO MẬT: ROW LEVEL SECURITY (RLS)
-- ==========================================

alter table public.profiles enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;

-- Ai cũng xem được Services
create policy "Services are viewable by everyone." on public.services
  for select using (true);

-- User tự xem và sửa Profile của mình
create policy "Users can view own profile." on public.profiles
  for select using (auth.uid() = id);
create policy "Users can update own profile." on public.profiles
  for update using (auth.uid() = id);

-- Bookings: User chỉ xem và tạo booking của mình
create policy "Users can view own bookings." on public.bookings
  for select using (auth.uid() = user_id);
create policy "Users can insert own bookings." on public.bookings
  for insert with check (auth.uid() = user_id);
create policy "Users can update own bookings." on public.bookings
  for update using (auth.uid() = user_id);

-- ==========================================
-- DỮ LIỆU MẪU (SEED DATA)
-- ==========================================
insert into public.services (title, description, icon, price_text)
values 
  ('Hẹn đi chơi / Cafe', 'Cùng đi uống nước, trò chuyện, xả stress hoặc bàn bạc công việc.', 'Coffee', 'Tùy tâm / Trả tiền cafe'),
  ('Làm Website', 'Thiết kế và lập trình Website cá nhân, Portfolio hoặc Landing page.', 'Code', 'Liên hệ báo giá'),
  ('Chơi Game Cùng', 'Gánh tạ hoặc bị gánh trong các tựa game như LoL, Valorant, v.v.', 'Gamepad', 'Miễn phí')
on conflict do nothing;
