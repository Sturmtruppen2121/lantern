// Lantern relay: a tiny Cloudflare Worker that lets the Lantern page talk to Gelbooru.
// It only forwards to gelbooru.com hosts, adds the headers a browser needs, and sends
// the Referer Gelbooru's image server expects.
const ALLOW = /^(?:[a-z0-9-]+\.)*gelbooru\.com$/i;
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, OPTIONS' };

export default {
  async fetch(request) {
    if (request.method === 'OPTIONS') return new Response(null, { headers: CORS });
    const target = new URL(request.url).searchParams.get('url');
    let url;
    try { url = new URL(target); } catch { return new Response('Missing or bad url', { status: 400, headers: CORS }); }
    if (url.protocol !== 'https:' || !ALLOW.test(url.hostname)) return new Response('Host not allowed', { status: 403, headers: CORS });
    const isApi = url.pathname.endsWith('index.php');
    const upstream = await fetch(url, {
      headers: { Referer: 'https://gelbooru.com/', 'User-Agent': 'Mozilla/5.0 (Lantern relay)' },
      cf: isApi ? { cacheTtl: 0 } : { cacheEverything: true, cacheTtl: 86400 },
    });
    const headers = new Headers(upstream.headers);
    for (const [k, v] of Object.entries(CORS)) headers.set(k, v);
    headers.delete('set-cookie');
    return new Response(upstream.body, { status: upstream.status, headers });
  },
};
