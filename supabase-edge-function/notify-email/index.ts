// Supabase Edge Function: notify-email
// Wysyła e-mail (przez Resend) przy każdej nowej rezerwacji lub wiadomości.
//
// Instalacja (z terminala, wymaga Supabase CLI: npm i -g supabase):
//   supabase functions deploy notify-email
//   supabase secrets set RESEND_API_KEY=twoj_klucz_z_resend.com
//   supabase secrets set NOTIFY_TO=sterburtagd@gmail.com
//
// Potem w Supabase Dashboard → Database → Webhooks:
//   - Utwórz webhook dla tabeli "bookings", event: INSERT,
//     typ: Supabase Edge Function, wybierz "notify-email"
//   - Utwórz drugi webhook dla tabeli "messages", event: INSERT,
//     ten sam Edge Function "notify-email"

import { serve } from "https://deno.land/std@0.177.0/http/server.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY")!;
const NOTIFY_TO = Deno.env.get("NOTIFY_TO") ?? "sterburtagd@gmail.com";

serve(async (req) => {
  try {
    const payload = await req.json();
    const table = payload.table;
    const r = payload.record ?? {};

    let subject = "Nowe zgłoszenie ze strony Sterburta";
    let html = "";

    if (table === "bookings") {
      subject = `Nowa rezerwacja: ${r.date ?? ""} (${r.package ?? ""})`;
      html = `
        <h2>Nowa rezerwacja rejsu</h2>
        <p><strong>Data:</strong> ${r.date ?? "-"}</p>
        <p><strong>Godzina:</strong> ${r.time ?? "-"}</p>
        <p><strong>Pakiet:</strong> ${r.package ?? "-"}</p>
        <p><strong>Liczba osób:</strong> ${r.people ?? "-"}</p>
        <p><strong>Imię i nazwisko:</strong> ${r.name ?? "-"}</p>
        <p><strong>Telefon:</strong> ${r.phone ?? "-"}</p>
        <p><strong>E-mail:</strong> ${r.email ?? "-"}</p>
        <p><strong>Uwagi:</strong> ${r.notes ?? "-"}</p>
      `;
    } else if (table === "messages") {
      subject = `Nowa wiadomość od ${r.name ?? "gościa"}`;
      html = `
        <h2>Nowa wiadomość z formularza kontaktowego</h2>
        <p><strong>Imię i nazwisko:</strong> ${r.name ?? "-"}</p>
        <p><strong>Telefon:</strong> ${r.phone ?? "-"}</p>
        <p><strong>Wiadomość:</strong> ${r.message ?? "-"}</p>
      `;
    } else {
      return new Response(JSON.stringify({ skipped: true }), { status: 200 });
    }

    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${RESEND_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "Sterburta <onboarding@resend.dev>", // zmień po weryfikacji własnej domeny w Resend
        to: [NOTIFY_TO],
        reply_to: r.email || undefined,
        subject,
        html,
      }),
    });

    const result = await res.json();
    return new Response(JSON.stringify({ ok: res.ok, result }), {
      status: res.ok ? 200 : 500,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), { status: 500 });
  }
});
