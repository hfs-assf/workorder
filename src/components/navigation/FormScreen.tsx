/**
 * The standard layout for every form: header (back, title, close) + your fields + a submit button.
 *
 *   <FormScreen
 *     title="Maintenance request"
 *     subtitle="Report something broken"
 *     submitLabel="Send request"
 *     saving={saving}
 *     onSubmit={submit}
 *     onClose={closeFlow}>
 *     <FormSection …>…fields…</FormSection>
 *   </FormScreen>
 */
import { router } from "expo-router";
import { ReactNode } from "react";
import { Platform } from "react-native";

import {
  AppButton,
  IconButton,
  IconName,
  Screen,
  Stack,
} from "@/components/ui";

import { AppHeader } from "./AppHeader";

type Props = {
  title: string;
  subtitle?: string;
  /** Text on the main button, e.g. "Send request" */
  submitLabel: string;
  submitIcon?: IconName;
  /** true while sending → the button shows a spinner and can't be tapped twice */
  saving?: boolean;
  onSubmit: () => void;
  /** Shows an ✕ on the right (e.g. to close a whole modal flow). Leave out for no ✕ */
  onClose?: () => void;
  /** Back arrow on the left. Default: go back one screen. Pass `null` to hide it */
  onBack?: (() => void) | null;
  /**
   * Opened as a modal (the create flow)? On iOS a modal sits below the status bar already,
   * so the header doesn't need extra top space there. Default true.
   */
  modal?: boolean;
  children: ReactNode;
};

export function FormScreen({
  title,
  subtitle,
  submitLabel,
  submitIcon = "paper-plane-outline",
  saving = false,
  onSubmit,
  onClose,
  onBack = () => router.back(),
  modal = true,
  children,
}: Props) {
  return (
    <Screen
      scroll
      header={
        <AppHeader
          safeTop={modal ? Platform.OS !== "ios" : true}
          title={title}
          subtitle={subtitle}
          onBack={onBack ?? undefined}
          right={
            onClose ? (
              <IconButton
                icon="close"
                variant="ghost"
                accessibilityLabel="Close"
                onPress={onClose}
              />
            ) : undefined
          }
        />
      }
    >
      <Stack gap="lg">
        {children}
        <AppButton
          title={submitLabel}
          icon={submitIcon}
          size="lg"
          loading={saving}
          onPress={onSubmit}
        />
      </Stack>
    </Screen>
  );
}
