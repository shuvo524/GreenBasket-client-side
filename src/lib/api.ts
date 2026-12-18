/**
 * Same-origin API access.
 *
 * Login happens through the /api/auth rewrite, so the Better Auth session
 * cookie belongs to THIS (client) origin. Calling the Express server
 * cross-origin would never send that cookie and every dashboard/cart call
 * would 401. So all requests use relative paths and next.config.ts rewrites
 * /api/:path* to the server (NEXT_PUBLIC_API_URL is used only there).
 *
 * This module is for client components/hooks. Relative fetch URLs do not
 * work during server rendering, so server components must not call these
 * helpers — fetch on the client (React Query) instead, as every page does.
 */

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  code?: string;
  meta?: unknown;
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<{ data: T; meta?: unknown }> {
  let res: Response;
  try {
    if (typeof window === "undefined") {
      throw new ApiError(
        "GreenBasket API calls run in the browser so the session cookie is sent. Fetch this data from a client component.",
        0,
      );
    }
    res = await fetch(path.startsWith("/") ? path : `/${path}`, {
      ...options,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      "Could not reach the GreenBasket server. Please try again in a moment.",
      0,
    );
  }
  let body: ApiResponse<T> | null = null;
  try {
    body = (await res.json()) as ApiResponse<T>;
  } catch {
    body = null;
  }
  if (!res.ok || !body?.success) {
    throw new ApiError(
      body?.message || `Request failed (${res.status})`,
      res.status,
      body?.code,
    );
  }
  return { data: body.data, meta: body.meta };
}

export async function apiGet<T>(path: string): Promise<T> {
  return (await request<T>(path)).data;
}

export async function apiGetWithMeta<T>(
  path: string,
): Promise<{ data: T; meta?: unknown }> {
  return request<T>(path);
}

export async function apiPost<T>(path: string, payload?: unknown): Promise<T> {
  return (
    await request<T>(path, {
      method: "POST",
      body: payload === undefined ? undefined : JSON.stringify(payload),
    })
  ).data;
}

export async function apiPatch<T>(path: string, payload?: unknown): Promise<T> {
  return (
    await request<T>(path, {
      method: "PATCH",
      body: payload === undefined ? undefined : JSON.stringify(payload),
    })
  ).data;
}

export async function apiDelete<T>(path: string): Promise<T> {
  return (await request<T>(path, { method: "DELETE" })).data;
}
