const INDEX_PATH = '/index.html';
const ORIGIN_PLACEHOLDER = '__CHARTQ_ORIGIN__';

function isDocumentRequest(request, url) {
  if (request.method !== 'GET') return false;
  const acceptsHtml = request.headers.get('accept')?.includes('text/html');
  const finalSegment = url.pathname.split('/').pop() ?? '';
  return Boolean(acceptsHtml || !finalSegment.includes('.'));
}

function withSecurityHeaders(headers) {
  const next = new Headers(headers);
  next.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  next.set('X-Content-Type-Options', 'nosniff');
  next.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  return next;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let response = await env.ASSETS.fetch(request);

    if (response.status === 404 && isDocumentRequest(request, url)) {
      const indexUrl = new URL(INDEX_PATH, url.origin);
      response = await env.ASSETS.fetch(new Request(indexUrl, request));
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('text/html')) {
      const html = (await response.text()).replaceAll(ORIGIN_PLACEHOLDER, url.origin);
      return new Response(html, {
        status: response.status,
        statusText: response.statusText,
        headers: withSecurityHeaders(response.headers),
      });
    }

    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers: withSecurityHeaders(response.headers),
    });
  },
};
