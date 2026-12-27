import { storageAdapter } from '@/services/storage/storageAdapter';

/**
 * Client HTTP vers le backend Django (API REST).
 * L'URL est configurable via VITE_API_URL (par défaut "/api", proxifiée vers Django par Vite).
 */
const API_BASE = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api').replace(/\/$/, '');

export const UNAUTHORIZED_EVENT = 'stageconnect:unauthorized';

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

interface RequestOptions {
  body?: unknown;
  /** false : endpoint public (login, inscription...) — pas de jeton, pas de déconnexion sur 401. */
  auth?: boolean;
  /** Jeton explicite (utilisé pour la déconnexion, après effacement de la session). */
  token?: string;
}

async function request<T>(method: string, path: string, options: RequestOptions = {}): Promise<T> {
  const { body, auth = true, token } = options;
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const sessionToken = token ?? (auth ? storageAdapter.getSession()?.token : undefined);
  if (sessionToken) headers.Authorization = `Token ${sessionToken}`;

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new Error(
      'Impossible de joindre le serveur. Vérifiez que le backend Django est démarré.',
    );
  }

  if (response.status === 204) return undefined as T;

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    if (response.status === 401 && auth) {
      storageAdapter.clearSession();
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }
    const message =
      (data && typeof data === 'object' && 'message' in data
        ? String((data as { message: unknown }).message)
        : null) ?? `Erreur serveur (${response.status}).`;
    throw new ApiError(message, response.status);
  }

  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>('GET', path),
  post: <T>(path: string, body?: unknown, options: Omit<RequestOptions, 'body'> = {}) =>
    request<T>('POST', path, { ...options, body: body ?? {} }),
  put: <T>(path: string, body: unknown) => request<T>('PUT', path, { body }),
  patch: <T>(path: string, body: unknown) => request<T>('PATCH', path, { body }),
  delete: <T = void>(path: string) => request<T>('DELETE', path),
};
