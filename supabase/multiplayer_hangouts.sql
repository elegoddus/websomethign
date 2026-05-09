-- ==========================================
-- ELEGODDUS WEB LAB - MULTIPLAYER HANGOUTS
-- ==========================================

-- 1. Bảng Rooms (Phòng / Kèo)
create table if not exists public.rooms (
  id uuid default gen_random_uuid() primary key,
  service_id uuid references public.services(id) on delete set null,
  creator_id uuid references public.profiles(id) on delete cascade not null,
  scheduled_time timestamp with time zone not null,
  location text,
  notes text,
  cancel_threshold_percent integer default 100, -- Mặc định 100% người hủy thì toang
  status text default 'active' check (status in ('active', 'stealth_cancelled', 'cancelled', 'completed')),
  announce_cancel_time timestamp with time zone, -- Thời điểm chính thức thông báo hủy
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Bảng Room Participants (Người tham gia)
create table if not exists public.room_participants (
  room_id uuid references public.rooms(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  status text default 'joined' check (status in ('joined', 'cancelled')),
  joined_at timestamp with time zone default timezone('utc'::text, now()) not null,
  cancelled_at timestamp with time zone,
  primary key (room_id, user_id)
);

-- BẢO MẬT RLS
alter table public.rooms enable row level security;
alter table public.room_participants enable row level security;

-- Rooms RLS
create policy "Users can view rooms they are in." on public.rooms
  for select using (
    exists (
      select 1 from public.room_participants 
      where room_participants.room_id = rooms.id 
      and room_participants.user_id = auth.uid()
    )
  );

create policy "Users can insert own rooms." on public.rooms
  for insert with check (auth.uid() = creator_id);

-- Gửi link mời thì ai có ID phòng cũng có thể xem để join
create policy "Anyone can view room by ID." on public.rooms
  for select using (true); 

-- Participants RLS
create policy "Users can view participants of their rooms." on public.room_participants
  for select using (true);

create policy "Users can join rooms." on public.room_participants
  for insert with check (auth.uid() = user_id);

create policy "Users can update own participation." on public.room_participants
  for update using (auth.uid() = user_id);


-- ==========================================
-- TRIGGER LÔ-GÍC HỦY ẨN DANH (STEALTH CANCEL)
-- ==========================================
create or replace function handle_room_cancellation()
returns trigger as $$
declare
  total_users int;
  cancelled_users int;
  room_record record;
  cancel_percent float;
  
  time_remaining interval;
  time_remaining_seconds float;
  max_delay_seconds float;
  min_delay_seconds float;
  random_delay_seconds float;
  final_announce_time timestamp with time zone;
begin
  -- Nếu user chuyển status thành cancelled
  if new.status = 'cancelled' and old.status = 'joined' then
    new.cancelled_at = now();
    
    -- Lấy thông tin phòng
    select * into room_record from public.rooms where id = new.room_id;
    
    if room_record.status = 'active' then
      -- Tính tổng số user và số user đã hủy
      select count(*) into total_users from public.room_participants where room_id = new.room_id;
      
      -- Tính cả user hiện tại đang update
      select count(*) into cancelled_users from public.room_participants 
      where room_id = new.room_id and status = 'cancelled' and user_id != new.user_id;
      
      cancelled_users := cancelled_users + 1;
      
      -- Tính % hủy
      if total_users > 0 then
        cancel_percent := (cancelled_users::float / total_users::float) * 100;
        
        if cancel_percent >= room_record.cancel_threshold_percent then
          -- THỎA ĐIỀU KIỆN HỦY KÈO -> Tính thời gian thông báo (Announce Time)
          time_remaining := room_record.scheduled_time - now();
          time_remaining_seconds := extract(epoch from time_remaining);
          
          if time_remaining_seconds > 0 then
            -- Tối đa là 1/3 thời gian còn lại
            max_delay_seconds := time_remaining_seconds / 3.0;
            
            -- Tối thiểu là 1 giờ (3600s), nếu thời gian còn lại < 1h thì tối thiểu là 1/3 của max_delay
            if time_remaining_seconds > 3600 then
               min_delay_seconds := 3600;
            else
               min_delay_seconds := max_delay_seconds / 3.0;
            end if;
            
            -- Random giữa min và max
            random_delay_seconds := min_delay_seconds + random() * (max_delay_seconds - min_delay_seconds);
            final_announce_time := now() + make_interval(secs := random_delay_seconds);
          else
            -- Đã quá giờ hẹn -> Thông báo ngay lập tức
            final_announce_time := now();
          end if;

          -- Cập nhật phòng thành stealth_cancelled
          update public.rooms 
          set status = 'stealth_cancelled', 
              announce_cancel_time = final_announce_time
          where id = new.room_id;
          
        end if;
      end if;
    end if;
  end if;
  
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_participant_cancelled on public.room_participants;
create trigger on_participant_cancelled
  before update on public.room_participants
  for each row execute procedure handle_room_cancellation();
