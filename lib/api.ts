// Talks to the CricsHub backend. The admin token lives in sessionStorage, so closing the browser signs out.

export const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "https://prod.cricshub.com";
const PANEL = `${API_BASE}/api/v1/admin/panel`;
const TOKEN_KEY = "chAdminToken";
const NAME_KEY = "chAdminName";

export function getToken(): string | null {
  return typeof window === "undefined" ? null : sessionStorage.getItem(TOKEN_KEY);
}

export function getAdminName(): string {
  return (typeof window !== "undefined" && sessionStorage.getItem(NAME_KEY)) || "Admin";
}

export function signOut() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem(NAME_KEY);
  window.location.href = "/login";
}

export class ApiError extends Error {
  constructor(message: string, public status: number) {
    super(message);
  }
}

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  const token = getToken();
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(init?.headers ?? {}),
    },
    cache: "no-store",
  });
  if (res.status === 401) {
    if (typeof window !== "undefined" && !url.includes("/auth/")) signOut();
    throw new ApiError("Please sign in again.", 401);
  }
  let body: { success?: boolean; message?: string; data?: T } | null = null;
  try {
    body = await res.json();
  } catch {
    /* empty body */
  }
  if (res.status === 403) throw new ApiError("This account is not an admin.", 403);
  if (!res.ok || body?.success === false) {
    throw new ApiError(body?.message || `Request failed (${res.status})`, res.status);
  }
  return (body?.data ?? (body as unknown)) as T;
}

export const panel = {
  get: <T,>(path: string) => call<T>(`${PANEL}${path}`),
  put: <T,>(path: string, body: unknown) => call<T>(`${PANEL}${path}`, { method: "PUT", body: JSON.stringify(body) }),
  post: <T,>(path: string, body?: unknown) =>
    call<T>(`${PANEL}${path}`, { method: "POST", body: body === undefined ? undefined : JSON.stringify(body) }),
  del: <T,>(path: string) => call<T>(`${PANEL}${path}`, { method: "DELETE" }),
};

export async function sendOtp(phone: string) {
  return call<string>(`${API_BASE}/api/v1/auth/send?phone=${encodeURIComponent(phone)}`, { method: "POST" });
}

/** Verifies the OTP, then checks that the account is an admin before keeping the token. */
export async function verifyOtp(phone: string, otp: string) {
  const data = await call<{ token: string; user: { id: string; name: string } }>(
    `${API_BASE}/api/v1/auth/verify?phone=${encodeURIComponent(phone)}&otp=${encodeURIComponent(otp)}&rememberMe=false`,
    { method: "POST" },
  );
  sessionStorage.setItem(TOKEN_KEY, data.token);
  try {
    await panel.get("/me");
  } catch (e) {
    sessionStorage.removeItem(TOKEN_KEY);
    throw e;
  }
  sessionStorage.setItem(NAME_KEY, data.user?.name ?? "Admin");
}

export interface Page<T> {
  items: T[];
  total: number;
  pageSize: number;
}
