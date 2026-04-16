const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:4000";

export type ApiError = { error: string };

export async function apiFetch<T>(
  path: string,
  opts: { method?: string; body?: unknown; token?: string } = {}
): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    method: opts.method ?? (opts.body ? "POST" : "GET"),
    headers: {
      "content-type": opts.body ? "application/json" : "application/json",
      ...(opts.token ? { authorization: `Bearer ${opts.token}` } : {})
    },
    body: opts.body ? JSON.stringify(opts.body) : undefined
  });

  const data = (await res.json().catch(() => ({}))) as any;
  if (!res.ok) throw data as ApiError;
  return data as T;
}

