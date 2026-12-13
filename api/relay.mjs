// Lantern relay for Vercel: forwards Lantern's requests to Gelbooru, adds the
// headers a browser needs, and sends the Referer Gelbooru's image server expects.
// Only gelbooru.com hosts are allowed.
const ALLOW = /^(?:[a-z0-9-]+\.)*gelbooru\.com$/i;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };

export function OPTIONS() {
  return new Response(null, { headers: CORS });
}

export async function GET(request) {
  const target = new URL(request.url).searchParams.get('url');
  let url;
  try { url = new URL(target); } catch { return new Response('Missing or bad url', { status: 400, headers: CORS }); }
  if (url.protocol !== 'https:' || !ALLOW.test(url.hostname)) return new Response('Host not allowed', { status: 403, headers: CORS });
  const upstream = await fetch(url, {
    headers: {
      Referer: 'https://gelbooru.com/',
      'User-Agent': 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',
    },
  });
  const headers = new Headers();
  for (const k of ['content-type', 'cache-control', 'last-modified', 'etag']) {
    const v = upstream.headers.get(k);
    if (v) headers.set(k, v);
  }
  for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
  if (!url.pathname.endsWith('index.php')) headers.set('Cache-Control', 'public, max-age=86400, s-maxage=86400');
  return new Response(upstream.body, { status: upstream.status, headers });
}
