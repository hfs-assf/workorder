# Work Order App

A maintenance work-order app for company houses and messes, built with Expo and React Native. It doubles as a boilerplate: the theme, UI kit, data layer and form tools are generic, so you can copy the project and build a different app on the same structure.

**Stack:** Expo SDK 58 · React Native 0.88 · TypeScript · Expo Router (file-based routes in `src/app`) · Reanimated 4

---

## Quick start

```bash
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env
npm run android             # Android emulator or a connected phone
```

Or run `npx expo start` and scan the QR code with Expo Go.

| Command             | What it does                                                                                              |
| ------------------- | --------------------------------------------------------------------------------------------------------- |
| `npm run android`   | Start the app on Android                                                                                  |
| `npm run typecheck` | Check types. No output means no errors. Run it before every commit                                        |
| `npx expo start -c` | Start with a clean cache. Use it after changing `.env`, adding routes, or when Metro shows strange errors |

---

## Mock mode and the real API

The app runs without a backend. Every screen gets its data from mock files until a server URL is set.

```bash
# .env
EXPO_PUBLIC_API_URL=                               # empty = mock mode
# EXPO_PUBLIC_API_URL=https://api.example.com/v1   # set = real server
```

Restart with `npx expo start -c` after changing `.env`; it is only read at startup.

- Only variables starting with `EXPO_PUBLIC_` reach the app, and anyone with the APK can read them. Never put secrets there.
- Commit `.env.example`. Keep `.env` out of git (it is in `.gitignore`).

In mock mode, requests wait about 0.7 s and form submits print what would be sent in the terminal (`[mock] POST /estimations { … }`), so loading and error states can be tested before the backend exists.

---

## Folder structure

```
src/
├── app/                  Screens. One file = one route (Expo Router)
│   ├── (tabs)/           Home · Orders · Scan · Settings (bottom tab bar)
│   ├── create/           The (+) flow, opened as a modal
│   └── _layout.tsx       Root: fonts, theme, toasts
├── features/             App-specific code, one folder per feature
│   ├── shared/           Concepts several features use (Facility, Priority)
│   ├── home/  orders/  create/
├── components/
│   ├── ui/               Generic UI kit (buttons, inputs, cards, sheets…)
│   └── navigation/       Headers, tab bar, FormScreen
├── hooks/                Generic hooks (useTheme, useLoad, useForm)
├── store/                App-wide state (current user, theme mode)
├── lib/                  Talks to the outside world (api.ts: HTTP)
├── utils/                Pure functions (dates, colors, form rules)
└── constants/            brand.ts → theme.ts (design tokens), fonts
```

### Import rules

Imports go **downwards** only:

```
app  →  features  →  components  →  hooks / store / lib / utils / constants
```

- `components/ui` never imports from `features` or `app`. That is what keeps it reusable in another project.
- `features/shared` never imports from another feature.
- Import a feature through its `index.ts` (`@/features/orders`), never a file inside it.

---

## The shape of a feature

Every folder in `features/` follows the same layout. To learn one, read one.

```
features/orders/
├── types.ts          Data shapes (WorkOrder) and their labels/colors (STATUS_META)
├── api.ts            EVERY server call for this feature, mock or real
├── mock-data.ts      Sample data. Private: only api.ts imports it
├── store.ts          Optional: state shared by several screens
├── use-*.ts          Optional: feature hooks
├── WorkOrderCard.tsx Feature components
└── index.ts          What screens may use. Does NOT export mock-data
```

`USE_MOCK` appears only in `lib/api.ts` and the `api.ts` files. Screens never know whether data is mock or real.

---

## Recipes

### Add an API call

In `features/<feature>/api.ts`, follow the same pattern as the existing functions:

```ts
export async function fetchWorkOrder(id: string): Promise<WorkOrder> {
  if (USE_MOCK) {
    await fakeDelay();
    const found = WORK_ORDERS.find((o) => o.id === id);
    if (!found) throw new Error("Not found");
    return found;
  }
  const json = await api<WorkOrderJson>(`/work-orders/${id}`);
  return toWorkOrder(json);
}
```

- Dates arrive from the server as text. Convert them in `api.ts` (see `toWorkOrder`), so screens always get `Date` objects.
- Use `upload()` instead of `api()` for photos (`FormData`). Never set `Content-Type` by hand for uploads.
- Let errors throw. The screen decides what to show.

### Add a screen that loads data

```tsx
export default function WorkOrderScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    data: order,
    loading,
    failed,
    reload,
  } = useLoad(() => fetchWorkOrder(id), [id]);

  return (
    <Screen
      scroll
      header={<AppHeader title="Work order" onBack={() => router.back()} />}
    >
      <LoadView
        loading={loading}
        failed={failed}
        onRetry={reload}
        skeletons={1}
      >
        {order && <AppText variant="heading">{order.title}</AppText>}
      </LoadView>
    </Screen>
  );
}
```

`useLoad` handles loading, errors, retry and screens that close mid-request. `LoadView` shows skeletons, then an error with Retry, then your content.

If several screens must show the **same** data and stay in sync (acknowledging on one screen updates a count on another), use a store instead. See `features/home/store.ts`.

### Add a form

```tsx
const { values, set, errors, saving, submit } = useForm({
  initial: { name: user?.name ?? "", area: null as string | null },
  validate: (v) => ({
    name: required(v.name, "Enter your name"),
    area: required(v.area, "Choose the area"),
  }),
  onSubmit: (v) => submitSomething({ ...v, area: v.area! }),
  onSuccess: () => {
    toast.success("Saved");
    router.back();
  },
  errorTitle: "Couldn't save",
});

return (
  <FormScreen
    title="New request"
    submitLabel="Send"
    saving={saving}
    onSubmit={submit}
    modal={false}
  >
    <FormSection icon="person-outline" title="Details">
      <AppInput
        label="Name"
        value={values.name}
        onChangeText={set("name")}
        error={errors.name}
      />
      <Select
        label="Area"
        options={areas}
        value={values.area}
        onChange={set("area")}
        error={errors.area}
      />
    </FormSection>
  </FormScreen>
);
```

- `set('name')` updates the value and clears that field's error.
- Use `null as string | null` for empty Selects and DatePickers.
- `submit()` validates, shows a toast if something is wrong, blocks double taps, and keeps the form filled in if sending fails.
- `FormScreen` props: `modal` (default `true`, for the create flow), `onClose` (adds ✕), `onBack={null}` (hides the back arrow).

### Add a route

1. Create the file in `src/app/` (for example `src/app/work-order/[id].tsx`).
2. Restart with `npx expo start -c` so typed routes pick it up.
3. Navigate with `router.push('/work-order/WO-1045')`.

### Add a UI component

Put it in `components/ui/`, export it from `components/ui/index.ts`, and:

- Take colors, spacing and radius from the theme (`useTheme()` / `makeStyles`). No hard-coded colors.
- Know nothing about work orders. If it needs app data, it belongs in a feature folder.
- Add it to `app/playground.tsx` (Settings → Open UI Kit) so others can find it.

### Add a facility or a priority

Edit `features/shared/facility.ts` or `priority.ts`. TypeScript then marks every place that needs a value for the new one (labels, icons, mock areas).

### Rebrand

Edit `src/constants/brand.ts` only: colors, font, roundness, density, glass strength and card style. Everything in `theme.ts` is generated from it.

---

## Conventions

| Topic      | Rule                                                                                                                                                                            |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| File names | Components `PascalCase.tsx`. Hooks, utils and the rest `kebab-case.ts` (`use-load.ts`)                                                                                          |
| Exports    | Named exports. Default export only for route files in `app/`                                                                                                                    |
| Types      | No `any`. Shared shapes live in `types.ts`; labels and colors for a type live next to it (`STATUS_META`)                                                                        |
| Hooks      | Only at the top of a component, never after an early `return` or inside callbacks. The React Compiler is on, and breaking this rule crashes at runtime with "Invalid hook call" |
| Errors     | Data functions throw. Screens show `LoadView` or a toast. Failures are logged with `console.log('[feature] …', error)`                                                          |
| Text       | Plain, short sentences in the UI. Every error says what to do next                                                                                                              |
| Comments   | Explain **why**, not what the next line does. Put a short usage example at the top of reusable hooks and components                                                             |

---

## Troubleshooting

| Symptom                                                       | Fix                                                                                                   |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| Metro: "Requiring unknown module" or old code still running   | `npx expo start -c`                                                                                   |
| Type error on a new route (`"/new-route"` is not assignable…) | Delete the `.expo` folder, then `npx expo start -c`                                                   |
| "Invalid hook call"                                           | A `use…` call is outside a component, after an early `return`, or inside a callback                   |
| A screen keeps showing its error state                        | Read the terminal: `useLoad` and `useForm` log the real reason. Check `EXPO_PUBLIC_API_URL` in `.env` |
| Red imports after moving files                                | VS Code: **Ctrl + Shift + P → TypeScript: Restart TS Server**                                         |

---

## API endpoints (for the backend team)

All bodies are JSON unless marked multipart. Dates are ISO strings (`2026-11-27T08:00:00Z`), except form dates, which are `YYYY-MM-DD`.

| Method | Path                                | Used by            | Reply                                                                                                                                                               |
| ------ | ----------------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| GET    | `/work-orders`                      | Orders tab         | `WorkOrder[]`                                                                                                                                                       |
| GET    | `/acknowledgements/pending`         | Home, Pending      | `PendingAck[]`                                                                                                                                                      |
| POST   | `/acknowledgements/:id`             | Acknowledge        | any 2xx                                                                                                                                                             |
| DELETE | `/acknowledgements/:id`             | Undo acknowledge   | any 2xx                                                                                                                                                             |
| GET    | `/applications`                     | Home, Applications | `Application[]`                                                                                                                                                     |
| GET    | `/areas?facility=house\|mess`       | Area pickers       | `string[]`                                                                                                                                                          |
| POST   | `/estimations` (multipart)          | Estimation forms   | any 2xx. Fields: `kind, requester, workdayId, checkIn, checkOut, area, reference, remarks`, then repeated `photos` (file) + `photoLabels` (text), in the same order |
| POST   | `/maintenance-requests` (multipart) | Maintenance form   | any 2xx. Fields: `workdayId, name, phone, area, category, location, remarks`, then repeated `photos` (file)                                                         |

The exact shapes are the TypeScript types in each feature's `types.ts`.
