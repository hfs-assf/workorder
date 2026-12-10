import { useEffect, useState } from "react";

import { FormScreen } from "@/components/navigation";
import {
  AppInput,
  FormSection,
  ImageUploadField,
  Select,
  TextArea,
  toast,
} from "@/components/ui";
import {
  CHECKING_LOCATIONS,
  submitMaintenance,
  UNIT_CATEGORIES,
  useAreas,
  useCloseCreateFlow,
} from "@/features/create";
import { useCurrentUser } from "@/store/user";
import { PickedImage } from "@/utils/image-picker";

type Errors = Partial<
  Record<
    "workdayId" | "name" | "phone" | "area" | "category" | "location",
    string
  >
>;

const PHONE = /^(\+?62|0)8\d{7,12}$/; // Indonesian mobile: 08… or +628…

export default function MaintenanceFormScreen() {
  const closeFlow = useCloseCreateFlow();
  const user = useCurrentUser();

  // All areas (houses and messes), loaded once
  const { areas, loading: areasLoading } = useAreas("all");

  // Pre-fill from the profile (the user can still change everything)
  const profileArea =
    user && areas.some((a) => a.value === user.area.name)
      ? user.area.name
      : null;

  const [workdayId, setWorkdayId] = useState(user?.workdayId ?? "");
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [area, setArea] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [remarks, setRemarks] = useState("");
  const [files, setFiles] = useState<PickedImage[]>([]);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);

  // The area list arrives a moment later, so pre-fill the area once it's here (unless the user already chose one)
  useEffect(() => {
    if (profileArea) setArea((current) => current ?? profileArea);
  }, [profileArea]);

  /** Hint under a pre-filled field, so users know where the value came from */
  const fromProfile = (
    value: string | null,
    original: string | null | undefined,
  ) =>
    original && value === original
      ? "From your profile · you can change it"
      : undefined;

  const clear = (key: keyof Errors) =>
    errors[key] && setErrors((e) => ({ ...e, [key]: undefined }));

  const validate = (): Errors => ({
    workdayId: workdayId.trim() ? undefined : "Enter your Workday ID",
    name: name.trim() ? undefined : "Enter your name",
    phone: PHONE.test(phone.replace(/[\s-]/g, ""))
      ? undefined
      : "Use a mobile number, e.g. 0812 3456 7890",
    area: area ? undefined : "Choose the area",
    category: category ? undefined : "Choose what needs fixing",
    location: location ? undefined : "Choose where it is",
  });

  const submit = async () => {
    const found = validate();
    setErrors(found);
    if (Object.values(found).some(Boolean)) {
      toast.error("Some fields need attention", {
        message: "Check the fields marked in red.",
      });
      return;
    }
    setSaving(true);
    try {
      await submitMaintenance({
        workdayId,
        name,
        phone,
        area: area!, // safe: validate() made sure these are chosen
        category: category!,
        location: location!,
        remarks,
        photos: files,
      });
      const categoryLabel = UNIT_CATEGORIES.find(
        (c) => c.value === category,
      )?.label;
      toast.success("Request sent", { message: `${categoryLabel} · ${area}` });
      closeFlow();
    } catch {
      // Keep the form open with everything filled in, so the user can simply try again
      toast.error("Couldn't send the request", {
        message: "Check your connection and tap Submit again.",
      });
    } finally {
      setSaving(false);
    }
  };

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
          value={workdayId}
          onChangeText={(v) => {
            setWorkdayId(v);
            clear("workdayId");
          }}
          error={errors.workdayId}
          hint={fromProfile(workdayId, user?.workdayId)}
        />
        <AppInput
          label="Name"
          placeholder="Full name"
          autoCapitalize="words"
          value={name}
          onChangeText={(v) => {
            setName(v);
            clear("name");
          }}
          error={errors.name}
          hint={fromProfile(name, user?.name)}
        />
        <AppInput
          label="Contact number"
          placeholder="0812 3456 7890"
          leftIcon="call-outline"
          keyboardType="phone-pad"
          value={phone}
          onChangeText={(v) => {
            setPhone(v);
            clear("phone");
          }}
          error={errors.phone}
          hint={
            fromProfile(phone, user?.phone) ?? "So the technician can reach you"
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
          value={area}
          onChange={(v) => {
            setArea(v);
            clear("area");
          }}
          error={errors.area}
          hint={fromProfile(area, profileArea)}
        />
        <Select
          label="Unit category"
          placeholder="What needs fixing?"
          leftIcon="grid-outline"
          sheetTitle="What needs fixing?"
          options={UNIT_CATEGORIES}
          value={category}
          onChange={(v) => {
            setCategory(v);
            clear("category");
          }}
          error={errors.category}
        />
        <Select
          label="Unit checking location"
          placeholder="Which room?"
          leftIcon="navigate-outline"
          sheetTitle="Which room?"
          options={CHECKING_LOCATIONS}
          value={location}
          onChange={(v) => {
            setLocation(v);
            clear("location");
          }}
          error={errors.location}
        />
        <TextArea
          label="Remarks"
          placeholder="Describe the problem, e.g. AC drips water and smells"
          value={remarks}
          onChangeText={setRemarks}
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
          value={files}
          onChange={setFiles}
          multiple
          maxCount={10}
          maxSizeMB={5}
        />
      </FormSection>
    </FormScreen>
  );
}
