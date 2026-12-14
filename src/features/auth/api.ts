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

/** The backend's login reply, exactly as it arrives */
type LoginJson = {
  access_token: string;
  data: {
    full_name: string;
    employee_id: string;
    mobile: string;
    role_code: "USER" | "ADMIN" | "SYSADMIN";
    photo_url: string | null;
    location: { type: "HOUSE" | "MESS"; name: string };
  };
};

const ROLE_FROM_SERVER = {
  USER: "user",
  ADMIN: "admin",
  SYSADMIN: "system-admin",
} as const;

/** Backend shape → app shape. The rest of the app never sees the backend's names. */
const toSession = (json: LoginJson): Session => ({
  token: json.access_token,
  user: {
    name: json.data.full_name,
    workdayId: json.data.employee_id,
    phone: json.data.mobile,
    role: ROLE_FROM_SERVER[json.data.role_code],
    avatarUri: json.data.photo_url,
    area: {
      facility: json.data.location.type === "HOUSE" ? "house" : "mess",
      name: json.data.location.name,
    },
  },
});
