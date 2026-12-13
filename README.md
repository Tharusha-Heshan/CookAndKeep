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
| **Favourites** | Toggle from cards and Details, Favourites tab with remove, persisted per user in AsyncStorage. |
| **Twist: note & photos** | Validated note (max 280 chars) and up to 5 photos from camera or gallery on any recipe, favourites included. Shown on Details and in the Favourites tab's Notes list. Edit/remove both. Permission denial, "don't ask again" and missing camera are all handled. |
| **Bonus: dark mode** | Dark mode / "match device" switches on Profile, remembered after restart. |
| **Quality** | TypeScript throughout, feature-based folders, ESLint with 0 errors, 71 Jest tests, 2 Maestro E2E flows. |

## Screenshots

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/login.png" width="220" alt="Login screen"><br><b>Login</b></td>
    <td align="center"><img src="docs/screenshots/home.png" width="220" alt="Home screen with recipe cards"><br><b>Home</b></td>
    <td align="center"><img src="docs/screenshots/details.png" width="220" alt="Recipe details screen"><br><b>Details</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/favourites.png" width="220" alt="Favourites tab"><br><b>Favourites</b></td>
    <td align="center"><img src="docs/screenshots/twist-note-photo.png" width="220" alt="Personal note and photos on Details"><br><b>Twist: note &amp; photos</b></td>
    <td align="center"><img src="docs/screenshots/twist-notes-list.png" width="220" alt="Notes list in the Favourites tab"><br><b>Twist: Notes list</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/dark-mode.png" width="220" alt="Profile in dark mode"><br><b>Bonus: dark mode</b></td>
    <td></td>
    <td></td>
  </tr>
</table>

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

### 1. I used RTK Query for API calls and plain slices for app state
All the TheMealDB and DummyJSON requests go through RTK Query. I chose it because every query already gives me `isLoading`, `isError`, `currentData` and `refetch`, and those are exactly what I need for the loading, error-with-retry and empty states. It also caches results, so going back to a category or reopening a recipe doesn't send the request again. With thunks I would have had to write the `pending/fulfilled/rejected` handling myself for every call.

I still use thunks where things have to happen in a fixed order, like login: sign in, save the token to the Keychain, load the user's favourites and notes, then show the tabs. Saving to storage happens in the listener middleware. One listener watches for favourite or note changes and saves them, so no screen has to remember to save.

### 2. The token only goes in the Keychain
The brief says AsyncStorage isn't safe for tokens, so the session is saved with `react-native-keychain` (Keychain on iOS, Keystore on Android). AsyncStorage only holds things that aren't secret: favourites, notes and the theme.

When the app starts, it reads the session from the Keychain and opens straight away with the saved profile. Then it checks the token with `/auth/me` in the background. If the token has expired, it tries the refresh token once, and if that fails too, it logs the user out. If there's no internet it just carries on, so the app still opens offline.

### 3. Folders are grouped by feature
I put the code in `features/` folders (`auth`, `meals`, `favourites`, `notes`, `settings`) instead of one folder for all screens and another for all reducers. When I want to change favourites, everything for it (API, slice, components, screens, tests) is in one place. Things that every feature shares, like the UI components, theme tokens and storage helpers, are outside `features/`. I also kept pure logic (mappers, Zod schemas, storage parsing, the permission decision) in files without native imports, so I could unit test them easily.

### 4. How my twist (notes & photos) works
- **Notes have their own slice.** At first notes were stored inside the favourite, so un-favouriting a recipe deleted the note and photos. I didn't want that, so I moved them to `features/notes/notesSlice.ts`. They're saved per user under `cookandkeep:notes:<userId>`. Any recipe can have a note now, and removing a favourite keeps it. Each note keeps a small copy of the meal's name and image, so the Notes list works without internet. Notes saved by the old version are moved across once, the first time they load.
- **Photos are copied.** The image picker gives back a file in a temporary cache, and the OS can delete that, so I copy the photo into the app's documents folder.
- **Only the file name is saved.** On iOS the app's folder path can change after an update or reinstall, so a saved full path could break. I store just the file name and build the full path when showing the photo.
- **Old files get cleaned up.** When a photo is removed, a listener deletes its file. It also deletes the new file if the note already has the maximum of 5 photos, so no unused files are left behind.
- **Permissions:** the app checks the permission first and only asks if it's still allowed to ask.
  - If the user says no, it explains why it needs the permission and shows "Try again".
  - If the user chose "don't ask again" (or denied on iOS), it shows an **Open Settings** button.
  - If there's no camera, it suggests using the gallery.
  - On Android 13+ the gallery uses the system Photo Picker, which doesn't need a permission. On Android 12 and below it asks for `READ_EXTERNAL_STORAGE`.

### 5. Favourites belong to each user
Favourites are saved under `cookandkeep:favourites:<userId>` and loaded when the user logs in, before the tabs show. On logout I clear them from memory but keep them on the device. That way, if a different account logs in on the same phone, it never sees the first user's favourites, notes or photos.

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
