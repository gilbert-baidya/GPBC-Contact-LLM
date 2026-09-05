import { afterEach, describe, expect, it, vi } from 'vitest';
import { loginWithGoogleCredential } from './authApi';

describe('loginWithGoogleCredential', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('posts the Google ID credential to the Apps Script googleLogin action', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        success: true,
        token: 'app-token',
        user: { email: 'pastor@gracepraise.church', name: 'Pastor', role: 'admin' },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const result = await loginWithGoogleCredential('google-id-token');

    expect(result.success).toBe(true);
    const [url, options] = fetchMock.mock.calls[0];
    expect(url).toContain('action=googleLogin');
    expect(options).toEqual(expect.objectContaining({
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: expect.any(URLSearchParams),
    }));
    const body = options.body as URLSearchParams;
    expect(body.get('credential')).toBe('google-id-token');
  });

  it('returns unauthorized Google user errors from the backend without creating a session', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({
        success: false,
        error: 'Your Google account is not authorized to access GPBC Contact System.',
      }),
    }));

    const result = await loginWithGoogleCredential('unauthorized-token');

    expect(result).toEqual({
      success: false,
      error: 'Your Google account is not authorized to access GPBC Contact System.',
    });
  });
});