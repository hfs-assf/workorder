/**
 * The one helper for talking to the backend.
 *
 * While EXPO_PUBLIC_API_URL is empty in .env, USE_MOCK is true and screens use their mock data.
 * When the backend is ready, set the URL, restart with `npx expo start -c`, and the same screens
 * call the server instead. No other change is needed.
 */
const BASE_URL = (process.env.EXPO_PUBLIC_API_URL ?? "").replace(/\/+$/, ""); // remove a trailing "/"

/** true until a backend URL is set in .env */
export const USE_MOCK = BASE_URL === "";

/** Wait a moment, like a real network would. Used in mock mode so loading states are visible. */
export const fakeDelay = (ms = 700) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

/**
 * Send JSON, get JSON back.
 *   const orders = await api<WorkOrder[]>('/work-orders');
 *   await api('/acknowledgements/WO-1045', { method: 'POST' });
 *   await api('/maintenance-requests', { method: 'POST', body: JSON.stringify(data) });
 */
export async function api<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (!response.ok) {
    throw new Error(`Request failed (${response.status})`);
  }

  // Some endpoints reply with an empty body (e.g. 204 No Content)
  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}

/**
 * Send files (photos) with form fields.
 * Different from api(): no Content-Type header, because the phone must set
 * "multipart/form-data; boundary=…" itself. Setting it by hand breaks uploads.
 */
export async function upload<T>(path: string, form: FormData): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    method: "POST",
    headers: { Accept: "application/json" },
    body: form,
  });

  if (!response.ok) {
    throw new Error(`Upload failed (${response.status})`);
  }

  const text = await response.text();
  return (text ? JSON.parse(text) : null) as T;
}
