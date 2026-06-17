# Konfiguracja rezerwacji + maila (Supabase + Resend)

Strona jest już przygotowana w kodzie (`sterburta.html`). Zostały tylko kroki po Twojej stronie — zajmie to ok. 15 minut.

## 1. Załóż projekt Supabase
1. Wejdź na [supabase.com](https://supabase.com) → załóż darmowe konto → **New project**.
2. Po utworzeniu wejdź w **SQL Editor** → wklej całą zawartość pliku `supabase-setup.sql` (jest w tym folderze) → **Run**.
   To tworzy tabele `bookings` i `messages` oraz zabezpieczenia (gość strony nigdy nie zobaczy danych innych osób).

## 2. Podaj mi dane projektu
W Supabase: **Project Settings → API**. Skopiuj i wyślij mi:
- **Project URL**
- **anon public** key

(To jest publiczny klucz, bezpieczny do użycia w kodzie strony — wklejam go w `sterburta.html` w miejscu `SUPABASE_URL` / `SUPABASE_ANON_KEY`.)

Od tego momentu formularz rezerwacji i formularz kontaktowy zapisują się do Twojej bazy, a kalendarz pokazuje realnie zajęte daty.

## 3. Powiadomienia e-mail (Resend)
1. Załóż darmowe konto na [resend.com](https://resend.com) (100 maili/dzień za darmo).
2. W Resend: **API Keys → Create API Key** → skopiuj klucz.
3. Zainstaluj Supabase CLI i wdróż funkcję z folderu `supabase-edge-function/notify-email`:
   ```
   npm install -g supabase
   supabase login
   supabase link --project-ref TWOJ_PROJECT_REF
   supabase functions deploy notify-email
   supabase secrets set RESEND_API_KEY=twoj_klucz_resend
   supabase secrets set NOTIFY_TO=sterburtagd@gmail.com
   ```
4. W Supabase Dashboard → **Database → Webhooks** → **Create a new webhook**:
   - Tabela: `bookings`, zdarzenie: `INSERT`, typ: Edge Function → `notify-email`
   - Powtórz dla tabeli `messages`

Od tego momentu każda nowa rezerwacja i wiadomość trafi też na Twój mail.

## To, co ja już zrobiłem w kodzie
- formularz rezerwacji i formularz kontaktowy zapisują dane do Supabase (z walidacją i obsługą błędów)
- kalendarz wczytuje realnie zajęte daty z bazy
- przygotowany kod funkcji wysyłki maila przez Resend

Jeśli wolisz, żebym ja wdrożył funkcję Edge Function za Ciebie — nie mam dostępu do Twojego konta Supabase/Resend, więc te dwa kroki (CLI + webhook w dashboardzie) musisz wykonać sam. Chętnie przejdę z Tobą krok po kroku, jeśli coś nie zadziała.
