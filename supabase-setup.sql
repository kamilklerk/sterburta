-- ============================================================
-- Sterburta — konfiguracja bazy Supabase
-- Wklej całość w: Supabase Dashboard → SQL Editor → New query → Run
-- ============================================================

-- Tabela rezerwacji (formularz + kalendarz)
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  date date not null,
  time text,
  package text,
  name text not null,
  phone text not null,
  email text,
  people text,
  notes text
);

-- Tabela wiadomości z formularza kontaktowego
create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz default now(),
  name text not null,
  phone text not null,
  message text not null
);

-- Włączamy RLS (Row Level Security) — domyślnie blokuje wszystko,
-- dopóki nie dodamy poniższych polityk.
alter table bookings enable row level security;
alter table messages enable row level security;

-- Każdy (anonimowy gość strony) może DODAĆ rezerwację/wiadomość...
create policy "Anyone can insert booking" on bookings
  for insert to anon with check (true);

create policy "Anyone can insert message" on messages
  for insert to anon with check (true);

-- ...ale NIKT z poziomu strony nie może odczytać danych osobowych
-- (imię, telefon, e-mail) — to widzisz tylko Ty w panelu Supabase.
-- Dla kalendarza udostępniamy jedynie WIDOK z samymi datami:
create or replace view booked_dates as
  select date from bookings;

grant select on booked_dates to anon;

-- ============================================================
-- Gotowe. Teraz w Supabase Dashboard → Project Settings → API
-- skopiuj "Project URL" i klucz "anon public" i wklej je w
-- sterburta.html w miejscu SUPABASE_URL / SUPABASE_ANON_KEY.
-- ============================================================
