/**
 * The one helper for talking to the backend.
 *
 * While EXPO_PUBLIC_API_URL is empty in .env, USE_MOCK is true and features use their mock data.
 * Set the URL and restart with `npx expo start -c` to call the real server instead.
 */
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, ""); // remove a trailing "/"

/** true until a backend URL is set in .env */
export const USE_MOCK = BASE_URL === "";

/** Wait a moment, like a real network would. Used in mock mode so loading states are visible. */
export const fakeDelay = (ms = 700) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

// ── Errors ─────────────────────────────────────────────────────────────────

/** A request the server answered with an error status (401, 404, 422, 500…) */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

/**
 * A sentence that's safe to show the user.
 * 4xx errors carry the server's own message ("Wrong Workday ID or password");
 * anything else (offline, 500, a bug) gets the general fallback.
 */
export function getErrorMessage(
  error: unknown,
  fallback = "Check your connection and try again.",
) {
  if (error instanceof ApiError && error.status >= 400 && error.status < 500)
    return error.message;
  return fallback;
}

// ── Login token ────────────────────────────────────────────────────────────
// Set by the auth feature, so this file never imports from features/.

let authToken: string | null = null;
let onUnauthorized: () => void = () => {};

/** Sent as "Authorization: Bearer …" with every request. null after logout. */
export function setAuthToken(token: string | null) {
  authToken = token;
}

/** What to do when the server says the token is no longer valid (401), e.g. sign out */
export function setUnauthorizedHandler(handler: () => void) {
  onUnauthorized = handler;
}

// ── Requests ───────────────────────────────────────────────────────────────

async function request<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...init,
    headers: {
      Accept: "application/json",
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...init.headers,
    },
  });

  // Some endpoints reply with an empty body (e.g. 204 No Content)
  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    if (response.status === 401 && authToken) onUnauthorized();
    throw new ApiError(
      data?.message ?? `Request failed (${response.status})`,
      response.status,
    );
  }
  return data as T;
}

/**
 * Send JSON, get JSON back.
 *   const orders = await api<WorkOrder[]>('/work-orders');
 *   await api('/maintenance-requests', { method: 'POST', body: JSON.stringify(data) });
 */
export function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  return request<T>(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...options.headers },
  });
}

/**
 * Send files (photos) with form fields.
 * No Content-Type here: the phone must set "multipart/form-data; boundary=…" itself.
 */
export function upload<T>(path: string, form: FormData): Promise<T> {
  return request<T>(path, { method: "POST", body: form });
}
