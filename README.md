# Cook & Keep

**Discover recipes, save your favourites and keep your own notes and photos of how they turned out.**

Cook & Keep is a React Native (CLI) discovery app built for IN3210 Assignment 2.
Users sign in, browse recipes from [TheMealDB](https://www.themealdb.com/api.php) by category or name, open full recipe details and save favourites. The **twist feature** lets them attach a short personal note and a photo (camera or gallery) to any favourite. Both persist across restarts and can be edited or removed.

> Demo account: **`emilys` / `emilyspass`** (DummyJSON)

---

## Features

| Area | What it does |
| --- | --- |
| **Authentication** | Login and registration with react-hook-form + Zod validation. DummyJSON `/auth/login`; registration is simulated with `/users/add` and redirects to Login. The session (tokens) is stored in the **iOS Keychain / Android Keystore** via `react-native-keychain`. The user's name is shown in the Home header and on Profile. Logout clears everything. |
| **Navigation** | Separate auth flow and app flow, bottom tabs (Discover, Favourites, Profile), Home → Details and Favourites → Details stacks. All route params are typed; Details receives only `mealId`. |
| **Home** | Category chips, debounced search, responsive card grid (2–4 columns), pull-to-refresh, loading / error (Retry) / empty states. |
| **Details** | Loads its own data by id: hero image, category/area/tags, ingredients, numbered method, YouTube/source links, favourite toggle. |
| **Favourites** | Toggle from cards and Details, Favourites tab with remove, persisted per user in AsyncStorage, tab badge. |
| **Twist: note & photos** | Validated note (max 280 chars) and up to 5 photos from camera or gallery on any recipe, favourites included. Shown on Details and in the Favourites tab's Notes list. Edit/remove both. Permission denial, "don't ask again" and missing camera are all handled. |
| **Bonus: dark mode** | Dark mode / "match device" switches on Profile, remembered after restart. |
| **Quality** | TypeScript throughout, feature-based folders, ESLint with 0 errors, 71 Jest tests, 2 Maestro E2E flows. |

## Screenshots

_Add screenshots here (Login, Home, Details with note & photo, Favourites, Profile in dark mode)._

---

## Getting started

### Prerequisites

- Node.js ≥ 22.11, JDK 17+ (21 works)
- Android Studio with the Android SDK and an emulator (or a device with USB debugging)
- `ANDROID_HOME` set (usually `%LOCALAPPDATA%\Android\Sdk` on Windows) with `platform-tools` on your `PATH`
- macOS + Xcode + CocoaPods for iOS

### Install and run

```bash
npm install

# Android
npm start          # Metro bundler (keep it running)
npm run android    # in a second terminal

# iOS (macOS only)
cd ios && bundle install && bundle exec pod install && cd ..
npm run ios
```

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run typecheck` | TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint |
| `npm test` | Jest unit + integration tests |
| `npm run check` | All three of the above |
| `npm run e2e` | Maestro flows in `.maestro/` (needs [Maestro](https://maestro.mobile.dev) and a running app) |
| `npm run format` | Prettier |

---

## Project structure

```
src/
  app/            store, typed hooks, listener middleware, bootstrap thunk
  components/ui/  shared UI kit: AppText, Button, IconButton, TextField, StateView, Screen, Banner, Icon, PageHeader, PressableScale
  hooks/          shared hooks (debounce, responsive grid columns)
  navigation/     navigators + typed param lists + navigation theme
  services/       infrastructure: secure storage (Keychain), AsyncStorage wrapper, HTTP error helpers
  theme/          design tokens (colours, spacing, typography, radius) + ThemeProvider
  features/
    auth/         authApi (RTK Query), authSlice, thunks, Zod schemas, Login/Register screens
    meals/        mealsApi (RTK Query), mappers, MealCard/CategoryChips/SearchBar, Home/Details screens
    favourites/   favouritesSlice, persistence, listeners, FavouriteButton, CookbookRow, Favourites screen
    notes/        twist: notesSlice + storage, permissions, photo picker & files, note editor, PersonalNotesSection
    settings/     settingsSlice (theme), persistence, Profile screen
```

Each feature owns its API, state, components and screens. Pure logic (mappers, schemas, persistence parsing, permission flow) lives in separate files with no native imports, so it can be unit tested directly.

### How data flows

```
Screen ──dispatch──▶ thunk / RTK Query ──▶ API (TheMealDB, DummyJSON)
   ▲                        │
   └──── useAppSelector ◀── Redux store ──▶ listener middleware ──▶ AsyncStorage / file system
```

- **Server data** (recipes, user profile) goes through **RTK Query**, which handles caching, loading/error flags and refetching.
- **Client state** (session, favourites, notes, theme) lives in **slices**.
- **Side effects** (saving to storage, deleting photo files) are handled by the **listener middleware**, so reducers stay pure.

---

## Key decisions

> _Draft. Rewrite each point in your own words before submitting; the brief requires your own explanation._

### 1. RTK Query for API data, slices + listener middleware for app state
TheMealDB and DummyJSON calls use RTK Query. Each endpoint gives `isLoading`, `isError`, `currentData` and `refetch` for free, which map directly onto the loading / error-with-retry / empty states the brief asks for. Results are cached by argument, so switching back to a category or reopening a recipe needs no new request. Writing the same logic by hand with thunks would have meant a lot of repeated `pending/fulfilled/rejected` code. Thunks are still used where several steps must happen in order (sign in → Keychain → load favourites → show tabs). Persistence is done in listener middleware: one listener reacts to any favourite/note/photo action and saves, instead of every screen remembering to save.

### 2. Secure session storage, split from normal storage
Tokens go **only** into the Keychain/Keystore through `react-native-keychain` (`WHEN_UNLOCKED_THIS_DEVICE_ONLY`). AsyncStorage holds only non-sensitive data: favourites, notes and the theme. On launch the app reads the session from the Keychain and opens straight away with the saved profile. It then checks the token against `/auth/me` in the background. If the token has expired it tries the refresh token once, and if that fails it signs the user out. Network errors are ignored, so the app still opens offline.

### 3. Feature-based folders
Code is grouped by feature (`auth`, `meals`, `favourites`, `notes`, `settings`) rather than by type (all screens together, all reducers together). Everything needed to understand or change "favourites" is in one folder. Cross-cutting pieces (UI kit, theme tokens, storage wrappers) live outside `features/`.

### 4. How the twist (note & photo) works
- Notes and photos live in their **own slice** (`features/notes/notesSlice.ts`), separate from favourites, and are saved per user under `cookandkeep:notes:<userId>`. This means any recipe can have a note (a favourite always can), and un-favouriting a recipe doesn't delete what the user wrote. Each note stores a small snapshot of the meal, so the Notes list works offline. Notes from older versions, which were kept on favourites, are moved over once on first load.
- The image picker returns a file in a temporary cache that the OS may clear, so the photo is **copied into the app's documents folder**.
- Only the **file name** is saved, not the full path, because the iOS app container path changes between installs/updates. The full URI is rebuilt when the photo is displayed.
- A listener deletes the file when a photo is removed, or when the reducer rejects a new photo because the 5-photo limit is reached, so no orphan files are left behind.
- **Permissions:** `check` first, then `request` only if still askable. *Denied* → an explanation with "Try again". *Blocked* (don't ask again / iOS denied once) → a message with **Open Settings**. *Unavailable* (no camera) → a suggestion to use the gallery. On Android 13+ the gallery uses the system Photo Picker, which needs no permission. On Android 12 and below, `READ_EXTERNAL_STORAGE` is requested.

### 5. Favourites are per user
Favourites are saved under `cookandkeep:favourites:<userId>` and loaded when a session starts, before the tabs appear. On logout they are cleared from memory but kept on the device, so another account on the same phone never sees someone else's notes and photos.

---

## Testing

- **Jest (71 tests)**: Zod validation rules, API error messages, TheMealDB mappers, favourites reducer/selectors (including note & photo), persistence parsing, permission flow, photo file naming, note validation, theme settings, and an **integration test** of the real store and listeners with mocked storage.
- **Maestro**: `.maestro/login.yaml` (validation → wrong password → login → restart keeps session → logout) and `.maestro/favourite-note.yaml` (save recipe → add note → restart → note still there).

```bash
npm run check
```

## Known limitations

- DummyJSON does not store new users, so after registering you must sign in with a demo account. The app explains this after sign-up.
- Favourites, notes and photos are stored on the device only (there is no backend sync).
- TheMealDB's free API has no pagination, so each category loads in one request.

## Credits

- Recipes: [TheMealDB](https://www.themealdb.com) · Auth: [DummyJSON](https://dummyjson.com) · Icons: [Feather](https://feathericons.com)
- See [AI_USAGE.md](AI_USAGE.md) for how AI tools were used.
