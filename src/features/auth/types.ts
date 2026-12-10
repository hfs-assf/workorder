import type { Facility } from "@/features/shared";

/** What the user is allowed to do in the app */
export type Role = "user" | "admin" | "system-admin";

export const ROLE_LABEL: Record<Role, string> = {
  user: "User",
  admin: "Admin",
  "system-admin": "System Admin",
};

export type UserProfile = {
  name: string;
  workdayId: string;
  phone: string;
  role: Role;
  avatarUri?: string | null;
  /** Where the user lives / is assigned. Used to pre-fill forms. */
  area: { facility: Facility; name: string };
};

/** What the server returns after a successful login, and what we keep on the phone */
export type Session = {
  token: string;
  user: UserProfile;
};

/** "User · TS 2-Type FM-Blok GG-25": role and area in one line, for profile cards */
export function userSummary(user: UserProfile) {
  return `${ROLE_LABEL[user.role]} · ${user.area.name}`;
}
