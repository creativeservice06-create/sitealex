# HARDGRID – site

Site static în `public/`, cu o funcție Cloudflare Pages în `functions/api/contact.js` care trimite cererile din formular pe email prin Gmail (SMTP).

## Formularul de contact → Gmail
În Cloudflare: Workers & Pages → `sitealex` → Settings → Variables and Secrets → adaugă (tip **Secret**):
- `SMTP_USER` = adresa Gmail (de aici pleacă mailurile)
- `SMTP_PASS` = parola de aplicație Gmail (16 litere; NU parola contului). Gmail: myaccount.google.com → Security → 2-Step Verification → App passwords
- `CONTACT_TO` = (opțional) altă adresă care primește cererile; implicit `SMTP_USER`

După ce adaugi secretele, fă un redeploy (GitHub → Actions → Run workflow) și trimite o cerere de test.

_Redeploy declanșat după adăugarea secretelor SMTP._
