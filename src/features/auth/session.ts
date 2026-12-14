/**
 * Who is logged in, kept in memory for the screens and in SecureStore so it survives app restarts.
 * SecureStore = Keychain on iOS, Keystore on Android: the right place for a token (AsyncStorage is not encrypted).
 *
 *   await restoreSession();               // once at startup (root layout)
 *   await signIn(workdayId, password);    // login screen; throws if wrong
 *   await signOut();                      // Settings → Log out, or automatically on a 401
 *   const user = useCurrentUser();        // any screen
 */
import * as SecureStore from "expo-secure-store";
import { useSyncExternalStore } from "react";

import { setAuthToken, setUnauthorizedHandler } from "@/lib/api";

import { login, logout } from "./api";
import { Session, UserProfile } from "./types";

const STORAGE_KEY = "session";

const LAST_USER_KEY = "last-user";

/** Who logged in last on this phone: kept after logout, so Login can say "Welcome back, Token" */
export type LastUser = { name: string; workdayId: string };

/** loading = still reading the phone's storage at startup */
export type AuthStatus = "loading" | "signed-out" | "signed-in";

let status: AuthStatus = "loading";
let user: UserProfile | null = null;
let lastUser: LastUser | null = null;

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

function apply(session: Session | null) {
  setAuthToken(session?.token ?? null);
  user = session?.user ?? null;
  status = session ? "signed-in" : "signed-out";
  emit();
}

/** Read the saved session, if any. Call once before hiding the splash screen. */
export async function restoreSession() {
  try {
    const [saved, last] = await Promise.all([
      SecureStore.getItemAsync(STORAGE_KEY),
      SecureStore.getItemAsync(LAST_USER_KEY),
    ]);
    lastUser = last ? (JSON.parse(last) as LastUser) : null;
    apply(saved ? (JSON.parse(saved) as Session) : null);
  } catch (error) {
    console.log("[auth] restore failed:", error);
    apply(null);
  }
}

/** Log in and remember the session. Throws (e.g. ApiError 401) when the details are wrong. */
export async function signIn(workdayId: string, password: string) {
  const session = await login(workdayId, password);
  lastUser = { name: session.user.name, workdayId: session.user.workdayId };
  await Promise.all([
    SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(session)),
    SecureStore.setItemAsync(LAST_USER_KEY, JSON.stringify(lastUser)),
  ]);
  apply(session);
}

/** Forget the session on this phone, and tell the server (without waiting for it). */
export async function signOut() {
  logout().catch(() => {});
  await SecureStore.deleteItemAsync(STORAGE_KEY);
  apply(null);
}

/** Update the saved profile (e.g. after editing it), keeping the same token. */
export async function updateUser(next: UserProfile) {
  const saved = await SecureStore.getItemAsync(STORAGE_KEY);
  if (!saved) return;
  const session: Session = { ...(JSON.parse(saved) as Session), user: next };
  await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(session));
  apply(session);
}

/** "Not you?" on the login screen: forget who logged in last */
export async function forgetLastUser() {
  lastUser = null;
  await SecureStore.deleteItemAsync(LAST_USER_KEY);
  emit();
}

export const useLastUser = () =>
  useSyncExternalStore(
    subscribe,
    () => lastUser,
    () => lastUser,
  );

// An expired token anywhere in the app → sign out (the route guard then shows Login)
setUnauthorizedHandler(() => {
  signOut();
});

export const useAuthStatus = () =>
  useSyncExternalStore(
    subscribe,
    () => status,
    () => status,
  );
export const useCurrentUser = () =>
  useSyncExternalStore(
    subscribe,
    () => user,
    () => user,
  );
