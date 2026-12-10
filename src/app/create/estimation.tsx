import { router, useLocalSearchParams } from "expo-router";
import { useEffect } from "react";

import { FormScreen } from "@/components/navigation";
import {
  AppInput,
  DatePicker,
  FormSection,
  newPhotoSlot,
  PhotoSlot,
  PhotoSlotsField,
  Screen,
  Select,
  StateView,
  TextArea,
  toast,
} from "@/components/ui";
import {
  ESTIMATION_FORMS,
  EstimationKind,
  isEstimationKind,
  submitEstimation,
  useAreas,
  useCloseCreateFlow,
} from "@/features/create";
import { useForm } from "@/hooks/use-form";
import { useCurrentUser } from "@/store/user";
import { fromProfile, required } from "@/utils/form";

/** One screen for all 4 estimation forms; `kind` in the URL picks the config. */
export default function EstimationFormScreen() {
  const { kind } = useLocalSearchParams<{ kind: string }>();
  const closeFlow = useCloseCreateFlow();
  const user = useCurrentUser();
  const config = isEstimationKind(kind) ? ESTIMATION_FORMS[kind] : null;

  // Areas the user can pick for this form (house list or mess list)
  const { areas, loading: areasLoading } = useAreas(
    config?.facility ?? "house",
  );

  const { values, set, prefill, errors, saving, submit } = useForm({
    initial: {
      requester: user?.name ?? "",
      workdayId: user?.workdayId ?? "",
      checkIn: null as Date | null,
      checkOut: null as Date | null,
      area: null as string | null,
      reference: "",
      remarks: "",
      photos: [newPhotoSlot()] as PhotoSlot[],
    },
    validate: (v) => ({
      requester: required(v.requester, "Enter the requester"),
      workdayId: required(v.workdayId, "Enter the Workday ID"),
      checkIn: required(v.checkIn, "Choose the last check-in date"),
      checkOut:
        required(v.checkOut, "Choose the last check-out date") ??
        (v.checkIn && v.checkOut! < v.checkIn
          ? "Check-out must be on or after check-in"
          : undefined),
      area: required(v.area, "Choose the area"),
      photos: v.photos.some((p) => p.images.length > 0)
        ? undefined
        : "Add at least one photo",
    }),
    // Safe: the form only shows when `kind` is valid, and validate() checked the dates and area
    onSubmit: (v) =>
      submitEstimation({
        ...v,
        kind: kind as EstimationKind,
        checkIn: v.checkIn!,
        checkOut: v.checkOut!,
        area: v.area!,
      }),
    onSuccess: (v) => {
      toast.success("Estimation sent", {
        message: `${config?.title} · ${v.area}`,
      });
      closeFlow(); // close the whole create flow
    },
    errorTitle: "Couldn't send the estimation",
  });

  // Pre-fill the area from the profile once the list has loaded (only if it's in this form's list)
  const profileArea =
    user && areas.some((a) => a.value === user.area.name)
      ? user.area.name
      : null;
  useEffect(() => {
    if (profileArea) prefill("area", profileArea);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileArea]);

  // ── All hooks are above this line ──────────────────────────────────────
  if (!config) {
    return (
      <Screen>
        <StateView
          type="error"
          message="This form doesn't exist."
          onRetry={() => router.back()}
        />
      </Screen>
    );
  }

  return (
    <FormScreen
      title={config.title}
      subtitle={config.description}
      submitLabel="Send estimation"
      saving={saving}
      onSubmit={submit}
      onClose={closeFlow}
    >
      <FormSection icon="person-outline" title="Requester">
        <AppInput
          label="Requester"
          placeholder="Full name"
          value={values.requester}
          onChangeText={set("requester")}
          error={errors.requester}
          hint={fromProfile(values.requester, user?.name)}
        />
        <AppInput
          label="Workday ID"
          placeholder="e.g. 10234567"
          keyboardType="number-pad"
          value={values.workdayId}
          onChangeText={set("workdayId")}
          error={errors.workdayId}
          hint={fromProfile(values.workdayId, user?.workdayId)}
        />
      </FormSection>

      <FormSection
        icon="calendar-outline"
        title="Stay dates"
        description="The resident's most recent stay."
      >
        <DatePicker
          label="Last check-in date"
          value={values.checkIn}
          maxDate={new Date()}
          onChange={set("checkIn")}
          error={errors.checkIn}
        />
        <DatePicker
          label="Last check-out date"
          value={values.checkOut}
          minDate={values.checkIn ?? undefined}
          onChange={set("checkOut")}
          error={errors.checkOut}
        />
      </FormSection>

      <FormSection icon="location-outline" title="Location">
        <Select
          label="Area"
          placeholder={
            areasLoading ? "Loading areas…" : `e.g. ${config.areaExample}`
          }
          disabled={areasLoading}
          leftIcon={
            config.facility === "house" ? "home-outline" : "restaurant-outline"
          }
          sheetTitle="Choose area"
          options={areas}
          searchable // type "GG-25" or "C6" to find it fast
          value={values.area}
          onChange={set("area")}
          error={errors.area}
          hint={fromProfile(values.area, profileArea)}
        />
        <AppInput
          label="Estimation reference"
          placeholder="e.g. EST-2026-0142"
          value={values.reference}
          onChangeText={set("reference")}
          hint="Optional"
        />
        {config.hasRemarks ? (
          <TextArea
            label="Remarks"
            placeholder="What extra work is needed?"
            value={values.remarks}
            onChangeText={set("remarks")}
            maxLength={500}
            rows={3}
          />
        ) : null}
      </FormSection>

      <FormSection
        icon="images-outline"
        title="Photos"
        description="Name each photo by the room, e.g. Ruang tamu, Dapur."
      >
        <PhotoSlotsField
          value={values.photos}
          onChange={set("photos")}
          labelPlaceholder="e.g. Ruang tamu"
          error={errors.photos}
        />
      </FormSection>
    </FormScreen>
  );
}
