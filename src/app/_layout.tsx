import { Toaster } from "@/components/ui";
import { FONT_FILES } from "@/constants/fonts";
import { restoreSession, useAuthStatus, useCan } from "@/features/auth";
import { resetHome } from "@/features/home";
import { useTheme } from "@/hooks/use-theme";
import { loadThemeMode } from "@/store/theme-mode";
import { useFonts } from "expo-font";
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { StatusBar } from "expo-status-bar";
import { useEffect, useState } from "react";

// Keep the splash screen up until everything below is ready (must be called at module scope)
SplashScreen.preventAutoHideAsync();

/**
 * Root navigator: a Stack, split by login state.
 * - signed in  → (tabs), create (modal), pending, applications, playground
 * - signed out → login only
 * Switching between them happens automatically when the auth status changes.
 */
export default function RootLayout() {
  const t = useTheme();
  const [fontsLoaded, fontError] = useFonts(FONT_FILES);
  const authStatus = useAuthStatus();
  const isAdmin = useCan("reports.view"); // admin or system-admin
  const [storageLoaded, setStorageLoaded] = useState(false);

  // Before the first screen shows: the saved Light/Dark choice (no flash) and the saved login
  useEffect(() => {
    Promise.all([loadThemeMode(), restoreSession()]).finally(() =>
      setStorageLoaded(true),
    );
  }, []);

  const ready = (fontsLoaded || !!fontError) && storageLoaded;

  useEffect(() => {
    if (ready) SplashScreen.hideAsync();
  }, [ready]);

  // Signed out (Log out button or expired token): clear data kept in memory,
  // so the next user who logs in on this phone starts clean
  useEffect(() => {
    if (authStatus === "signed-out") resetHome();
  }, [authStatus]);

  // ── All hooks are above this line ──────────────────────────────────────
  if (!ready) return null;

  const navTheme = t.dark ? DarkTheme : DefaultTheme;
  const signedIn = authStatus === "signed-in";

  return (
    <ThemeProvider
      value={{
        ...navTheme,
        colors: { ...navTheme.colors, background: t.colors.background },
      }}
    >
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: t.colors.background },
        }}
      >
        {/* Signed in: the app. Every screen that needs a login goes in this block. */}
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="create" options={{ presentation: "modal" }} />
          <Stack.Screen name="pending" />
          <Stack.Screen name="applications" />
          <Stack.Screen name="playground" options={{ presentation: "modal" }} />

          {/* Admins only: a user can't open these, even with a link */}
          <Stack.Protected guard={isAdmin}>
            <Stack.Screen name="admin" />
          </Stack.Protected>
        </Stack.Protected>
      </Stack>
      <Toaster />
      <StatusBar style={t.dark ? "light" : "dark"} />
    </ThemeProvider>
  );
}
