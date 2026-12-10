/**
 * Everything a form needs, in one hook: values, errors, saving, and submit.
 *
 *   const { values, set, errors, saving, submit } = useForm({
 *     initial: { name: '', area: null as string | null },
 *     validate: (v) => ({ name: required(v.name, 'Enter your name') }),
 *     onSubmit: (v) => sendSomething(v),
 *     onSuccess: () => { toast.success('Saved'); router.back(); },
 *   });
 *
 *   <AppInput value={values.name} onChangeText={set('name')} error={errors.name} />
 *   <FormScreen saving={saving} onSubmit={submit} …>
 *
 * submit() runs: validate → (stop + toast if invalid) → saving → onSubmit → onSuccess, or an error toast.
 */
import { useState } from "react";

import { toast } from "@/components/ui";
import { getErrorMessage } from "@/lib/api";

type Options<V> = {
  /** Starting values. Use `null as string | null` for empty Selects/DatePickers */
  initial: V;
  /** Return an error message per field, or undefined when the field is fine */
  validate?: (values: V) => Partial<Record<keyof V, string | undefined>>;
  /** Send the data. Throw (or let it throw) when it fails */
  onSubmit: (values: V) => Promise<unknown>;
  /** After a successful submit: success toast, close the screen… */
  onSuccess?: (values: V) => void;
  /** Title of the toast when onSubmit fails */
  errorTitle?: string;
};

export function useForm<V extends Record<string, unknown>>({
  initial,
  validate,
  onSubmit,
  onSuccess,
  errorTitle = "Couldn't save",
}: Options<V>) {
  const [values, setValues] = useState<V>(initial);
  const [errors, setErrors] = useState<Partial<Record<keyof V, string>>>({});
  const [saving, setSaving] = useState(false);

  /**
   * Change one field, and clear its error (the user is fixing it).
   * Made for inputs: onChangeText={set('name')}  ·  onChange={set('area')}
   */
  const set =
    <K extends keyof V>(key: K) =>
    (value: V[K]) => {
      setValues((prev) => ({ ...prev, [key]: value }));
      setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));
    };

  /** Fill a field only if it's still empty (e.g. from the profile once a list has loaded) */
  const prefill = <K extends keyof V>(key: K, value: V[K]) =>
    setValues((prev) =>
      prev[key] == null || prev[key] === "" ? { ...prev, [key]: value } : prev,
    );

  const submit = async () => {
    if (saving) return; // ignore double taps

    // 1. Validate
    const found = validate?.(values) ?? {};
    const clean = Object.fromEntries(
      Object.entries(found).filter(([, msg]) => msg),
    ) as Partial<Record<keyof V, string>>;
    setErrors(clean);
    if (Object.keys(clean).length > 0) {
      toast.error("Some fields need attention", {
        message: "Check the fields marked in red.",
      });
      return;
    }

    // 2. Send
    setSaving(true);
    try {
      await onSubmit(values);
      onSuccess?.(values);
    } catch (error) {
      console.log("[useForm] submit failed:", error);
      // Keep the form filled in, so the user can simply try again
      toast.error(errorTitle, { message: getErrorMessage(error) });
    } finally {
      setSaving(false);
    }
  };

  return { values, set, prefill, errors, saving, submit };
}
