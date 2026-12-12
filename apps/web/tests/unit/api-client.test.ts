import { describe, expect, it, vi } from 'vitest';
import { ApiClientError, apiRequest } from '../../src/services/apiClient';

describe('Feature 2 — API client', () => {
  it('returns parsed JSON and attaches Authorization header when token is provided', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ events: [] }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
    );

    const data = await apiRequest<{ events: unknown[] }>('/events', {
      token: 'jwt-token-123',
      fetchImpl: fetchMock,
    });

    expect(data).toEqual({ events: [] });
    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/events$/),
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer jwt-token-123',
        }),
      }),
    );
  });

  it('throws ApiClientError with server code/message and invokes onUnauthorized on 401', async () => {
    const onUnauthorized = vi.fn();
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(
          JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Invalid or expired token.' } }),
          { status: 401, headers: { 'Content-Type': 'application/json' } },
        ),
      );

    await expect(
      apiRequest('/bookings/me', { fetchImpl: fetchMock, onUnauthorized }),
    ).rejects.toMatchObject({
      name: 'ApiClientError',
      status: 401,
      code: 'UNAUTHORIZED',
      message: 'Invalid or expired token.',
    });
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it('wraps network failures in ApiClientError', async () => {
    const fetchMock = vi.fn().mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(apiRequest('/events', { fetchImpl: fetchMock })).rejects.toBeInstanceOf(
      ApiClientError,
    );
    await expect(apiRequest('/events', { fetchImpl: fetchMock })).rejects.toMatchObject({
      status: 0,
      code: 'NETWORK_ERROR',
    });
  });
});
