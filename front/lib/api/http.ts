import { headers } from 'next/headers';
import { API_URL } from './config';

async function forwardedHeaders(): Promise<Record<string, string>> {
  try {
    const incoming = await headers();
    const forwarded: Record<string, string> = {};

    const userAgent = incoming.get('user-agent');
    if (userAgent) {
      forwarded['user-agent'] = userAgent;
    }

    const clientIp =
      incoming.get('x-forwarded-for') ?? incoming.get('x-real-ip');
    if (clientIp) {
      forwarded['x-forwarded-for'] = clientIp;
    }

    return forwarded;
  } catch {
    return {};
  }
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    public readonly messages: string[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface BackendErrorBody {
  statusCode?: number;
  error?: string;
  message?: string | string[];
}

async function toApiError(res: Response): Promise<ApiError> {
  let body: BackendErrorBody = {};
  try {
    body = (await res.json()) as BackendErrorBody;
  } catch {
    body = {};
  }
  const messages = Array.isArray(body.message)
    ? body.message
    : body.message
      ? [body.message]
      : [`Erreur ${res.status}`];
  return new ApiError(res.status, messages[0], messages);
}

type Query = Record<string, string | number | boolean | undefined>;

function buildUrl(path: string, query?: Query): string {
  const url = new URL(`${API_URL}${path}`);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function request<T>(
  method: string,
  path: string,
  options: { query?: Query; body?: unknown } = {},
): Promise<T> {
  const res = await fetch(buildUrl(path, options.query), {
    method,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...(await forwardedHeaders()),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: 'no-store',
  });

  if (!res.ok) {
    throw await toApiError(res);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return (await res.json()) as T;
}

export const http = {
  get: <T>(path: string, query?: Query) => request<T>('GET', path, { query }),
  post: <T>(path: string, body: unknown) => request<T>('POST', path, { body }),
  patch: <T>(path: string, body: unknown) =>
    request<T>('PATCH', path, { body }),
  delete: <T>(path: string) => request<T>('DELETE', path),
};
