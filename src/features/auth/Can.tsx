import { ReactNode } from "react";

import { Permission, useCan } from "./permissions";

type Props = {
  permission: Permission;
  children: ReactNode;
  /** Shown instead when the user may not (default: nothing) */
  fallback?: ReactNode;
};

/** Show children only to users with this permission: <Can permission="users.manage">…</Can> */
export function Can({ permission, children, fallback = null }: Props) {
  return <>{useCan(permission) ? children : fallback}</>;
}
