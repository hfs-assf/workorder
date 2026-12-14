/**
 * What each role may do. Screens check a PERMISSION ("can assign work orders?"),
 * never a role name, so changing who can do what only happens here.
 *
 *   const canAssign = useCan("work-orders.assign");
 *   <Can permission="users.manage">…</Can>
 *
 * Hiding a button is not security: the server must refuse the same actions for the wrong role.
 */
import { useCurrentUser } from "./session";
import { Role, UserProfile } from "./types";

export type Permission =
  | "work-orders.view-all" // see every work order, not only your own
  | "work-orders.assign" // assign a technician to a work order
  | "reports.view" // summary reports
  | "users.manage" // add, edit, deactivate users
  | "areas.manage"; // edit the list of houses and messes

const ROLE_PERMISSIONS: Record<Role, Permission[]> = {
  user: [],
  admin: ["work-orders.view-all", "work-orders.assign", "reports.view"],
  "system-admin": [
    "work-orders.view-all",
    "work-orders.assign",
    "reports.view",
    "users.manage",
    "areas.manage",
  ],
};

/** For plain functions: can(user, "users.manage") */
export function can(user: UserProfile | null, permission: Permission) {
  return !!user && ROLE_PERMISSIONS[user.role].includes(permission);
}

/** For components: const canAssign = useCan("work-orders.assign") */
export function useCan(permission: Permission) {
  return can(useCurrentUser(), permission);
}
