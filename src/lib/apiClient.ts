interface ClerkGlobal {
  session?: { getToken: () => Promise<string | null> } | null;
}

declare global {
  interface Window {
    Clerk?: ClerkGlobal;
  }
}

async function authHeader(): Promise<Record<string, string>> {
  const token = await window.Clerk?.session?.getToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export interface ApiResult<T> {
  data: T | null;
  error: string | null;
}

export async function apiFetch<T = unknown>(path: string, options: RequestInit = {}): Promise<ApiResult<T>> {
  try {
    const headers = {
      'Content-Type': 'application/json',
      ...(await authHeader()),
      ...(options.headers as Record<string, string> | undefined),
    };
    const res = await fetch(`/api${path}`, { ...options, headers });
    const body = await res.json().catch(() => null);
    if (!res.ok) {
      return { data: null, error: (body && body.error) || `Request failed (${res.status})` };
    }
    return { data: body as T, error: null };
  } catch (e) {
    return { data: null, error: e instanceof Error ? e.message : 'Network error' };
  }
}
