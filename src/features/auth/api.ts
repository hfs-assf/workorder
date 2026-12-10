/**
 * Every server call for login and logout.
 * Mock mode (no API URL): checks MOCK_ACCOUNTS instead.
 */
import { api, ApiError, fakeDelay, USE_MOCK } from "@/lib/api";

import { MOCK_ACCOUNTS } from "./mock-data";
import { Session } from "./types";

/** Exchange Workday ID + password for a token and the user's profile */
export async function login(
  workdayId: string,
  password: string,
): Promise<Session> {
  if (USE_MOCK) {
    await fakeDelay();
    const account = MOCK_ACCOUNTS.find(
      (a) => a.user.workdayId === workdayId.trim() && a.password === password,
    );
    // Same status and message a real server would send, so the screen handles both the same way
    if (!account) throw new ApiError("Wrong Workday ID or password", 401);
    return {
      token: `mock-token-${account.user.workdayId}`,
      user: account.user,
    };
  }
  return api<Session>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ workdayId: workdayId.trim(), password }),
  });
}

/** Tell the server to end this session. The app signs out locally even if this fails. */
export async function logout(): Promise<void> {
  if (USE_MOCK) return;
  await api("/auth/logout", { method: "POST" });
}
