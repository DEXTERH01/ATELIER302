import { afterEach, describe, expect, it, vi } from 'vitest';
import { onRequest } from './[[path]]';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('Cloudflare Pages API proxy', () => {
  it('forwards URL, method, credentials and a multipart body without rewriting the response', async () => {
    let forwarded: Request | undefined;
    const renderResponse = new Response(JSON.stringify({ code: 'INVALID_FILE' }), {
      status: 422,
      headers: {
        'Content-Type': 'application/json',
        'Set-Cookie': 'ATELIER_REFRESH=rotated; Path=/api/v1/auth; HttpOnly; Secure; SameSite=Lax',
        'X-Correlation-Id': 'corr-123',
      },
    });

    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        forwarded = input instanceof Request ? input : new Request(input);
        return renderResponse;
      }),
    );

    const form = new FormData();
    form.set('categoria', 'COMPROBANTE');
    form.set('archivo', new Blob(['pdf-content'], { type: 'application/pdf' }), 'pago.pdf');
    const request = new Request('https://atelier.pages.dev/api/v1/pagos?proyecto=42', {
      method: 'POST',
      headers: {
        Authorization: 'Bearer access-token',
        Cookie: 'ATELIER_REFRESH=opaque-token',
      },
      body: form,
    });

    const response = await onRequest({
      request,
      env: { API_ORIGIN: 'https://atelier-api.onrender.com/' },
    });

    expect(forwarded).toBeDefined();
    expect(forwarded?.url).toBe('https://atelier-api.onrender.com/api/v1/pagos?proyecto=42');
    expect(forwarded?.method).toBe('POST');
    expect(forwarded?.headers.get('Authorization')).toBe('Bearer access-token');
    expect(forwarded?.headers.get('Cookie')).toBe('ATELIER_REFRESH=opaque-token');
    expect(forwarded?.headers.get('Content-Type')).toMatch(/^multipart\/form-data; boundary=/);

    const forwardedForm = await forwarded?.formData();
    expect(forwardedForm?.get('categoria')).toBe('COMPROBANTE');
    expect((forwardedForm?.get('archivo') as File).name).toBe('pago.pdf');

    expect(response).toBe(renderResponse);
    expect(response.status).toBe(422);
    expect(response.headers.get('Set-Cookie')).toContain('HttpOnly');
    expect(response.headers.get('X-Correlation-Id')).toBe('corr-123');
  });

  it('preserves non-POST methods and JSON bodies', async () => {
    let forwarded: Request | undefined;
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        forwarded = input instanceof Request ? input : new Request(input);
        return new Response(null, { status: 204 });
      }),
    );

    const response = await onRequest({
      request: new Request('https://atelier.pages.dev/api/v1/notificaciones/7/leer', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ leida: true }),
      }),
      env: { API_ORIGIN: 'https://atelier-api.onrender.com' },
    });

    expect(forwarded?.method).toBe('PATCH');
    expect(await forwarded?.json()).toEqual({ leida: true });
    expect(response.status).toBe(204);
  });

  it('fails closed when API_ORIGIN is missing', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);

    const response = await onRequest({
      request: new Request('https://atelier.pages.dev/api/v1/auth/me'),
      env: {},
    });

    expect(response.status).toBe(500);
    expect(response.headers.get('Cache-Control')).toBe('no-store');
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
