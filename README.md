<p align="center"><img src="docs/logo.png" width="360" alt="Cook &amp; Keep logo"></p>

# Cook & Keep

**Discover recipes, save your favourites and keep your own notes and photos of how they turned out.**

Cook & Keep is a React Native (CLI) discovery app built for IN3210 Assignment 2.
Users sign in, browse recipes from [TheMealDB](https://www.themealdb.com/api.php) by category or name, open full recipe details and save favourites. The **twist feature** lets them attach a short personal note and up to 5 photos (camera or gallery) to any recipe, whether or not it's a favourite. Both persist across restarts, are shown on Details and can be edited or removed.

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
| **Motion** | Smooth, eased Reanimated animations: the favourite heart, tab bar, list changes, toasts and the Details header. They follow the device's reduce-motion setting. |
| **Quality** | TypeScript throughout, feature-based folders, ESLint with 0 errors, 71 Jest tests, 2 Maestro E2E flows. |

## Screenshots

Taken on an Android emulator (API 37) with the demo account.

**Launch and sign-in**

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/splash.png" width="200" alt="Brand-red launch screen with the pot-bookmark mark"><br><b>Launch screen</b></td>
    <td align="center"><img src="docs/screenshots/login.png" width="200" alt="Login screen with the red brand band"><br><b>Login</b></td>
    <td align="center"><img src="docs/screenshots/login-errors.png" width="200" alt="Login form showing required-field errors"><br><b>Login: validation</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/register.png" width="200" alt="Create account screen with grouped fields"><br><b>Register</b></td>
    <td></td>
    <td></td>
  </tr>
</table>

**Discover**

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/home.png" width="200" alt="Home screen with greeting, search and recipe cards"><br><b>Home</b></td>
    <td align="center"><img src="docs/screenshots/search.png" width="200" alt="Focused search showing suggestions and categories"><br><b>Search suggestions</b></td>
    <td align="center"><img src="docs/screenshots/details.png" width="200" alt="Recipe details with photo hero and bottom actions"><br><b>Details</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/details-scrolled.png" width="200" alt="Details scrolled, title moved into the top bar"><br><b>Details: ingredients</b></td>
    <td></td>
    <td></td>
  </tr>
</table>

**Twist: your note and photos**

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/twist-note-photo.png" width="200" alt="Personal note and photos card on Details"><br><b>Note &amp; photos</b></td>
    <td align="center"><img src="docs/screenshots/note-editor.png" width="200" alt="Editing a personal note with character counter"><br><b>Editing a note</b></td>
    <td align="center"><img src="docs/screenshots/twist-notes-list.png" width="200" alt="Notes list in the cookbook tab"><br><b>Notes list</b></td>
  </tr>
</table>

**Favourites and profile**

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/favourites.png" width="200" alt="Saved recipes in My cookbook"><br><b>My cookbook</b></td>
    <td align="center"><img src="docs/screenshots/undo-toast.png" width="200" alt="Removed recipe toast with Undo"><br><b>Remove with Undo</b></td>
    <td align="center"><img src="docs/screenshots/profile.png" width="200" alt="Profile with initials avatar, stats and appearance settings"><br><b>Profile</b></td>
  </tr>
</table>

**Bonus: dark mode**

<table>
  <tr>
    <td align="center"><img src="docs/screenshots/dark-home.png" width="200" alt="Home screen in dark mode"><br><b>Home</b></td>
    <td align="center"><img src="docs/screenshots/dark-favourites.png" width="200" alt="My cookbook in dark mode"><br><b>My cookbook</b></td>
    <td align="center"><img src="docs/screenshots/dark-notes.png" width="200" alt="Note and photos card in dark mode"><br><b>Note &amp; photos</b></td>
  </tr>
  <tr>
    <td align="center"><img src="docs/screenshots/dark-mode.png" width="200" alt="Profile in dark mode"><br><b>Profile</b></td>
    <td></td>
    <td></td>
  </tr>
</table>

---

## Demo video

[Watch the demo video on Google Drive](https://drive.google.com/file/d/1ysRTs7JPoWzsJLga11y3bpayrXdbpg_q/view?usp=sharing) (under 3 minutes). It has two parts: the app flow, then a narrated code walkthrough.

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

## Architecture overview

### Project structure

```
src/
  app/            store, typed hooks, listener middleware, bootstrap thunk
  components/ui/  shared UI kit: AppText, Avatar, Banner, Button, Icon, IconButton, Logo, PageHeader, PressableScale,
                  Screen, SegmentedControl, Skeleton, StateView, TextField, Toast
  hooks/          shared hooks (debounce, responsive grid columns)
  navigation/     navigators, custom TabBar, typed param lists, navigation theme
  services/       infrastructure: secure storage (Keychain), AsyncStorage wrapper, HTTP error helpers
  theme/          design tokens (colours, spacing, typography, radius), motion presets, ThemeProvider
  features/
    auth/         authApi (RTK Query), authSlice, thunks, Zod schemas, AuthLayout, Login/Register screens
    meals/        mealsApi (RTK Query), mappers, MealCard/CategoryChips/SearchBar, Home/Details screens
    favourites/   favouritesSlice, persistence, listeners, FavouriteButton, CookbookRow, Favourites screen
    notes/        twist: notesSlice + storage, permissions, photo picker & files, note editor, PersonalNotesSection
    settings/     settingsSlice (theme), persistence, Profile screen
```

Each feature owns its API, state, components and screens. Pure logic (mappers, schemas, persistence parsing, permission flow) lives in separate files with no native imports, so it can be unit tested directly.

### How data flows

```mermaid
flowchart LR
    UI["Screens and components<br/>(React Native)"]

    subgraph Redux["Redux Toolkit store"]
        direction TB
        RTKQ["RTK Query<br/>mealsApi, authApi"]
        Thunks["Thunks<br/>sign in, restore session"]
        Slices["Slices<br/>auth, favourites, notes, settings"]
        Listeners["Listener middleware"]
    end

    subgraph Remote["Public APIs"]
        direction TB
        MealDB[("TheMealDB<br/>recipes")]
        Dummy[("DummyJSON<br/>login, register")]
    end

    subgraph Device["On the device"]
        direction TB
        Keychain[("Keychain / Keystore<br/>auth token")]
        Async[("AsyncStorage<br/>favourites, notes, theme")]
        Files[("Documents folder<br/>note photos")]
    end

    UI -- "dispatch / hooks" --> RTKQ
    UI -- "dispatch" --> Thunks
    RTKQ -- "HTTP" --> MealDB
    RTKQ -- "HTTP" --> Dummy
    Thunks --> Keychain
    Thunks --> Slices
    Slices -- "useAppSelector" --> UI
    RTKQ -- "data, loading, error" --> UI
    Slices -- "on change" --> Listeners
    Listeners --> Async
    Listeners --> Files
```

- **Server data** (recipes, user profile) goes through **RTK Query**, which handles caching, loading/error flags and refetching.
- **Client state** (session, favourites, notes, theme) lives in **slices**.
- **Side effects** (saving to storage, deleting photo files) are handled by the **listener middleware**, so reducers stay pure.

### State management

The app uses **Redux Toolkit with RTK Query**:
- RTK Query handles all API calls (TheMealDB, DummyJSON).
- Slices hold app state: auth, favourites, notes and settings.
- Thunks are used only where steps must run in order, such as sign-in.

Why I chose this is explained in [Key decision 1](#1-i-used-rtk-query-for-api-calls-and-plain-slices-for-app-state).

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

- **Jest (71 tests)**: Zod validation rules, API error messages, TheMealDB mappers, favourites reducer/selectors, notes reducer (note text, photo limit), persistence parsing, permission flow, photo file naming, note validation, theme settings, and an **integration test** of the real store and listeners with mocked storage.
- **Maestro**: `.maestro/login.yaml` (validation → wrong password → login → restart keeps session → logout) and `.maestro/favourite-note.yaml` (open a recipe → add a note without saving it as a favourite → restart → note still there).

```bash
npm run check
```

## Known limitations

- DummyJSON does not store new users, so after registering you must sign in with a demo account. After sign-up the app returns to Login with a confirmation banner.
- Favourites, notes and photos are stored on the device only (there is no backend sync).
- TheMealDB's free API has no pagination, so each category loads in one request.

## Credits

- Recipes: [TheMealDB](https://www.themealdb.com) · Auth: [DummyJSON](https://dummyjson.com) · Icons: [Feather](https://feathericons.com)
- Display font: [Fraunces](https://github.com/undercasetype/Fraunces) by The Fraunces Project Authors, under the SIL Open Font License 1.1 (`assets/fonts/OFL.txt`)
- See [AI_USAGE.md](AI_USAGE.md) for how AI tools were used.
