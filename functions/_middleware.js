// Adresa principală este https://hardgrid.ro.
// Adresa gratuită sitealex.pages.dev și www.hardgrid.ro redirecționează aici.
const MAIN = 'hardgrid.ro';
const REDIRECT_FROM = new Set(['sitealex.pages.dev', 'www.hardgrid.ro']);

export async function onRequest({ request, next }) {
  const url = new URL(request.url);
  if (REDIRECT_FROM.has(url.hostname)) {
    url.hostname = MAIN;
    url.protocol = 'https:';
    url.port = '';
    const keep = request.method === 'GET' || request.method === 'HEAD';
    return Response.redirect(url.toString(), keep ? 301 : 308);
  }
  return next();
}
