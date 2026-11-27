interface Env {
  API_ORIGIN?: string;
}

interface FunctionContext {
  request: Request;
  env: Env;
}

function upstreamUrl(requestUrl: string, configuredOrigin: string): URL {
  const origin = new URL(configuredOrigin.trim());

  if (origin.protocol !== 'https:' && origin.protocol !== 'http:') {
    throw new TypeError('API_ORIGIN must use http or https');
  }

  const incoming = new URL(requestUrl);
  return new URL(`${incoming.pathname}${incoming.search}`, origin.origin);
}

export async function onRequest({ request, env }: FunctionContext): Promise<Response> {
  if (!env.API_ORIGIN?.trim()) {
    return Response.json(
      { error: 'API_ORIGIN is not configured' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  let destination: URL;
  try {
    destination = upstreamUrl(request.url, env.API_ORIGIN);
  } catch {
    return Response.json(
      { error: 'API_ORIGIN is invalid' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }

  // Reusing the incoming Request as the initializer keeps its method, headers,
  // cookies and body stream intact (including multipart boundaries).
  return fetch(new Request(destination, request));
}
