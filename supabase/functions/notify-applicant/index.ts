// notify-applicant — sends Turkish status emails to scholarship applicants via Resend.
// Called by a pg_net database trigger on scholarship_applications (INSERT + status
// changes to revision/approved/rejected). Auth: shared secret header (NOTIFY_WEBHOOK_SECRET),
// deployed with verify_jwt=false since the caller is Postgres, not a user.
// Secrets: RESEND_API_KEY, NOTIFY_WEBHOOK_SECRET, MAIL_FROM (set via `supabase secrets set`).
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") ?? "";
const SECRET = Deno.env.get("NOTIFY_WEBHOOK_SECRET") ?? "";
const FROM = Deno.env.get("MAIL_FROM") ?? "onboarding@resend.dev";
const SITE = "https://balkanvakfi-burs.vercel.app";

interface Payload {
  event: "received" | "revision" | "approved" | "rejected";
  fullName: string;
  email: string;
  feedbackNote?: string | null;
  rejectReason?: string | null;
}

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function template(p: Payload): { subject: string; html: string } {
  const name = esc(p.fullName || "Öğrencimiz");
  const wrap = (title: string, body: string) => `
  <div style="font-family:Arial,Helvetica,sans-serif;background:#F5F4F0;padding:28px 16px">
    <div style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E4E1DA;border-radius:12px;overflow:hidden">
      <div style="background:#1F2230;padding:18px 24px">
        <div style="color:#C09456;font-size:13px;font-weight:bold;letter-spacing:.5px">BALKAN VAKFI</div>
        <div style="color:#fff;font-size:17px;font-weight:bold;margin-top:2px">${title}</div>
      </div>
      <div style="padding:24px;color:#1F2230;font-size:14px;line-height:1.65">
        <p style="margin:0 0 12px">Sayın <b>${name}</b>,</p>
        ${body}
        <p style="margin:18px 0 0;color:#6B6B6B;font-size:12px">Bu e-posta Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı burs başvuru sistemi tarafından otomatik gönderilmiştir.</p>
      </div>
    </div>
  </div>`;
  const btn = (label: string) =>
    `<p style="margin:18px 0 4px"><a href="${SITE}/basvuru" style="background:#C09456;color:#fff;text-decoration:none;padding:11px 22px;border-radius:8px;font-size:14px;font-weight:bold;display:inline-block">${label}</a></p>`;

  switch (p.event) {
    case "received":
      return {
        subject: "Burs başvurunuz alınmıştır — Balkan Vakfı",
        html: wrap(
          "Başvurunuz Alındı",
          `<p style="margin:0 0 12px">Balkan Vakfı burs programına yaptığınız başvuru başarıyla alınmıştır.</p>
           <p style="margin:0 0 12px">Başvurunuz Burs Komisyonu tarafından değerlendirilecektir. Süreçle ilgili tüm gelişmeler bu e-posta adresinize bildirilecektir. Başvurunuz incelemeye alınana kadar bilgilerinizi başvuru sayfasından güncelleyebilirsiniz.</p>
           ${btn("Başvurumu Görüntüle")}`,
        ),
      };
    case "revision":
      return {
        subject: "Başvurunuzda düzeltme talep edildi — Balkan Vakfı",
        html: wrap(
          "Düzeltme Talebi",
          `<p style="margin:0 0 12px">Burs Komisyonu, başvurunuzda düzeltme yapmanızı talep etmektedir.</p>
           ${p.feedbackNote ? `<div style="background:#FDF3E6;border-left:4px solid #C09456;padding:12px 16px;margin:0 0 12px;border-radius:0 8px 8px 0"><div style="font-size:12px;font-weight:bold;color:#A07A3E;margin-bottom:4px">KOMİSYON NOTU</div>${esc(p.feedbackNote)}</div>` : ""}
           <p style="margin:0 0 12px">Lütfen başvuru sayfanıza giriş yaparak gerekli düzeltmeleri yapınız ve başvurunuzu yeniden gönderiniz. Düzeltme yapılmayan başvurular değerlendirmeye alınamamaktadır.</p>
           ${btn("Düzeltme Yap")}`,
        ),
      };
    case "approved":
      return {
        subject: "Burs başvurunuz onaylandı — Balkan Vakfı",
        html: wrap(
          "Başvurunuz Onaylandı",
          `<p style="margin:0 0 12px">Balkan Vakfı burs programına yaptığınız başvuru <b>onaylanmıştır</b>. Vakfımız bursiyer ailesine hoş geldiniz.</p>
           <p style="margin:0 0 12px">Burs ödemeleri ve sonraki adımlar hakkında Vakıf tarafından sizinle iletişime geçilecektir.</p>
           ${btn("Başvurumu Görüntüle")}`,
        ),
      };
    case "rejected":
      return {
        subject: "Burs başvurunuz hakkında — Balkan Vakfı",
        html: wrap(
          "Başvuru Sonucu",
          `<p style="margin:0 0 12px">Balkan Vakfı burs programına yaptığınız başvuru, yapılan değerlendirme sonucunda maalesef uygun görülmemiştir.</p>
           ${p.rejectReason ? `<div style="background:#FBEAE8;border-left:4px solid #B4231F;padding:12px 16px;margin:0 0 12px;border-radius:0 8px 8px 0"><div style="font-size:12px;font-weight:bold;color:#B4231F;margin-bottom:4px">GEREKÇE</div>${esc(p.rejectReason)}</div>` : ""}
           <p style="margin:0 0 12px">Gösterdiğiniz ilgi için teşekkür eder, eğitim hayatınızda başarılar dileriz.</p>`,
        ),
      };
  }
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });
  if (!SECRET || req.headers.get("x-notify-secret") !== SECRET) {
    return new Response("unauthorized", { status: 401 });
  }

  let p: Payload;
  try {
    p = await req.json();
  } catch {
    return new Response("bad json", { status: 400 });
  }
  if (!p?.event || !p?.email || !/.+@.+\..+/.test(p.email)) {
    return new Response("invalid payload", { status: 400 });
  }

  const { subject, html } = template(p);
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: FROM, to: [p.email], subject, html }),
  });

  const body = await res.text();
  if (!res.ok) {
    console.error("resend failed", res.status, body, "event:", p.event, "to:", p.email);
    return new Response(JSON.stringify({ ok: false, resendStatus: res.status, body }), {
      status: 502,
      headers: { "Content-Type": "application/json" },
    });
  }
  console.log("sent", p.event, "to", p.email);
  return new Response(JSON.stringify({ ok: true }), {
    headers: { "Content-Type": "application/json" },
  });
});
