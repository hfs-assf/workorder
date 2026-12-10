import { useEffect } from "react";

import { FormScreen } from "@/components/navigation";
import {
  AppInput,
  FormSection,
  ImageUploadField,
  Select,
  TextArea,
  toast,
} from "@/components/ui";
import { useCurrentUser } from "@/features/auth";
import {
  CHECKING_LOCATIONS,
  submitMaintenance,
  UNIT_CATEGORIES,
  useAreas,
  useCloseCreateFlow,
} from "@/features/create";
import { useForm } from "@/hooks/use-form";
import { fromProfile, required } from "@/utils/form";
import { PickedImage } from "@/utils/image-picker";

const PHONE = /^(\+?62|0)8\d{7,12}$/; // Indonesian mobile: 08… or +628…

export default function MaintenanceFormScreen() {
  const closeFlow = useCloseCreateFlow();
  const user = useCurrentUser();
  const { areas, loading: areasLoading } = useAreas("all");

  const { values, set, prefill, errors, saving, submit } = useForm({
    initial: {
      workdayId: user?.workdayId ?? "",
      name: user?.name ?? "",
      phone: user?.phone ?? "",
      area: null as string | null,
      category: null as string | null,
      location: null as string | null,
      remarks: "",
      photos: [] as PickedImage[],
    },
    validate: (v) => ({
      workdayId: required(v.workdayId, "Enter your Workday ID"),
      name: required(v.name, "Enter your name"),
      phone: PHONE.test(v.phone.replace(/[\s-]/g, ""))
        ? undefined
        : "Use a mobile number, e.g. 0812 3456 7890",
      area: required(v.area, "Choose the area"),
      category: required(v.category, "Choose what needs fixing"),
      location: required(v.location, "Choose where it is"),
    }),
    // `!` is safe: validate() already checked these are chosen
    onSubmit: (v) =>
      submitMaintenance({
        ...v,
        area: v.area!,
        category: v.category!,
        location: v.location!,
      }),
    onSuccess: (v) => {
      const category = UNIT_CATEGORIES.find(
        (c) => c.value === v.category,
      )?.label;
      toast.success("Request sent", { message: `${category} · ${v.area}` });
      closeFlow();
    },
    errorTitle: "Couldn't send the request",
  });

  // Pre-fill the area from the profile once the list has loaded (only if it's in the list)
  const profileArea =
    user && areas.some((a) => a.value === user.area.name)
      ? user.area.name
      : null;
  useEffect(() => {
    if (profileArea) prefill("area", profileArea);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profileArea]);

  return (
    <FormScreen
      title="Maintenance request"
      subtitle="Report something broken"
      submitLabel="Send request"
      saving={saving}
      onSubmit={submit}
      onClose={closeFlow}
    >
      <FormSection icon="person-outline" title="Your details">
        <AppInput
          label="Workday ID"
          placeholder="e.g. 10234567"
          keyboardType="number-pad"
          value={values.workdayId}
          onChangeText={set("workdayId")}
          error={errors.workdayId}
          hint={fromProfile(values.workdayId, user?.workdayId)}
        />
        <AppInput
          label="Name"
          placeholder="Full name"
          autoCapitalize="words"
          value={values.name}
          onChangeText={set("name")}
          error={errors.name}
          hint={fromProfile(values.name, user?.name)}
        />
        <AppInput
          label="Contact number"
          placeholder="0812 3456 7890"
          leftIcon="call-outline"
          keyboardType="phone-pad"
          value={values.phone}
          onChangeText={set("phone")}
          error={errors.phone}
          hint={
            fromProfile(values.phone, user?.phone) ??
            "So the technician can reach you"
          }
        />
      </FormSection>

      <FormSection icon="build-outline" title="The problem">
        <Select
          label="Area"
          placeholder={areasLoading ? "Loading areas…" : "e.g. Mess C6"}
          disabled={areasLoading}
          leftIcon="location-outline"
          sheetTitle="Choose area"
          options={areas}
          searchable
          value={values.area}
          onChange={set("area")}
          error={errors.area}
          hint={fromProfile(values.area, profileArea)}
        />
        <Select
          label="Unit category"
          placeholder="What needs fixing?"
          leftIcon="grid-outline"
          sheetTitle="What needs fixing?"
          options={UNIT_CATEGORIES}
          value={values.category}
          onChange={set("category")}
          error={errors.category}
        />
        <Select
          label="Unit checking location"
          placeholder="Which room?"
          leftIcon="navigate-outline"
          sheetTitle="Which room?"
          options={CHECKING_LOCATIONS}
          value={values.location}
          onChange={set("location")}
          error={errors.location}
        />
        <TextArea
          label="Remarks"
          placeholder="Describe the problem, e.g. AC drips water and smells"
          value={values.remarks}
          onChangeText={set("remarks")}
          maxLength={500}
          rows={3}
        />
      </FormSection>

      <FormSection
        icon="attach-outline"
        title="Attachments"
        description="Photos help the technician bring the right tools."
      >
        <ImageUploadField
          value={values.photos}
          onChange={set("photos")}
          multiple
          maxCount={10}
          maxSizeMB={5}
        />
      </FormSection>
    </FormScreen>
  );
}
