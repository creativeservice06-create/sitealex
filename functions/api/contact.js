import { smtpSend, buildMime } from '../_lib/smtp.js';

// Formularul de contact: primește cererea și o trimite pe email prin Gmail (SMTP).
// Secrete în Cloudflare (Settings → Variables and Secrets, tip Secret):
//   SMTP_USER = adresa Gmail (de unde pleacă și unde ajung cererile)
//   SMTP_PASS = parola de aplicație Gmail (16 litere)
//   CONTACT_TO = (opțional) altă adresă care primește cererile; implicit SMTP_USER

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });

const clean = (v, max) => String(v ?? '').replace(/\r/g, '').trim().slice(0, max);
const line = (v, max) => clean(v, max).replace(/\n/g, ' ');
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

export async function onRequestPost({ request, env }) {
  if (!env.SMTP_USER || !env.SMTP_PASS) return json({ ok: false, error: 'not_configured' }, 503);

  const origin = request.headers.get('origin');
  if (origin && new URL(origin).host !== new URL(request.url).host) return json({ ok: false }, 403);

  let f;
  try { f = await request.formData(); } catch { return json({ ok: false }, 400); }

  if (clean(f.get('website'), 100)) return json({ ok: true }); // câmp-capcană pentru roboți

  const nume = line(f.get('nume'), 120);
  const tel = line(f.get('tel'), 40);
  const email = line(f.get('email'), 160);
  const serviciu = line(f.get('serviciu'), 120);
  const mesaj = clean(f.get('mesaj'), 5000);
  const nda = f.get('nda') ? 'da' : 'nu';
  if (!nume || !tel || !mesaj) return json({ ok: false, error: 'missing' }, 400);
  const replyTo = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email) ? email : '';

  const user = String(env.SMTP_USER).trim();
  const to = String(env.CONTACT_TO || user).trim();
  const host = env.SMTP_HOST || 'smtp.gmail.com';
  const cfg = { host, port: Number(env.SMTP_PORT) || 465, user, pass: String(env.SMTP_PASS).replace(/\s/g, ''), heloName: 'hardgrid' };

  const text = `Cerere nouă de pe site\n\nServiciu: ${serviciu || '-'}\nNume: ${nume}\nTelefon: ${tel}\nE-mail: ${email || '-'}\nNDA înainte de documentație: ${nda}\n\nDetalii:\n${mesaj}\n`;
  const html = `<div style="font:15px/1.5 Arial,sans-serif;color:#14171A"><h2 style="margin:0 0 12px">Cerere nouă de pe site</h2>
<p><b>Serviciu:</b> ${esc(serviciu || '-')}<br><b>Nume:</b> ${esc(nume)}<br><b>Telefon:</b> <a href="tel:${esc(tel)}">${esc(tel)}</a><br><b>E-mail:</b> ${esc(email || '-')}<br><b>NDA înainte de documentație:</b> ${nda}</p>
<p><b>Detalii:</b><br>${esc(mesaj).replace(/\n/g, '<br>')}</p></div>`;

  try {
    const raw = buildMime({ fromName: 'Site HARDGRID', fromAddr: user, to: [to], subject: `Cerere site: ${serviciu || 'contact'} - ${nume}`, text, html, replyTo });
    await smtpSend(cfg, [{ from: user, to: [to], raw }]);
    return json({ ok: true });
  } catch (e) {
    console.log('smtp error', e?.message || e);
    return json({ ok: false, error: 'send_failed' }, 502);
  }
}

export const onRequest = () => json({ ok: false }, 405);
