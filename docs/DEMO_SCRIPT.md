# Demo video outline (3 minutes max)

The brief allows **at most 3 minutes**: about 1 minute of app flow, then about 2 minutes of narrated code walkthrough. Rehearse once with a timer. Before recording, close other apps on the emulator so Android doesn't kill the app for lack of memory.

## Part 1: App flow (about 1 min, in the order the brief asks for)

1. **Login (10 s).** Tap **Sign in** on the empty form to show the validation messages, then sign in with `emilys / emilyspass`. Point out the user's name on Home/Profile.
2. **List (10 s).** Home: switch a category chip, type a quick search.
3. **Details → add favourite (10 s).** Open a recipe and tap the heart in the header.
4. **Restart the app (10 s).** Swipe the app away from recent apps and reopen it. You're still signed in and the recipe is still in **Favourites**.
5. **Twist (20 s).** On Details, in "My note & photos": write a short note and save it. Add a photo: deny the camera permission once to show the explanation, then add one from the gallery. Show it in the Favourites tab → **Notes** list.
6. **Bonus (5 s, optional).** Profile: toggle dark mode.

## Part 2: Code walkthrough & technical explanation (about 2 min, narrated)

Say which library you used and open the file where it's used:

1. **Structure (10 s):** `src/features/*` (one folder per feature), `components/ui`, `theme/tokens.ts` (colours, spacing, typography in one place, Feather icons through `components/ui/Icon.tsx`).
2. **Navigation (15 s):** React Navigation. `navigation/types.ts` has typed params (Details only gets `mealId`). `RootNavigator.tsx` switches between the auth flow and the tabs.
3. **Auth (20 s):** react-hook-form + Zod in `auth/schemas.ts` and `LoginScreen.tsx`. DummyJSON login in `authApi.ts`. The token goes into the Keychain/Keystore in `services/secureStorage.ts` (react-native-keychain), never AsyncStorage.
4. **State & API (20 s):** Redux Toolkit + RTK Query. `meals/api/mealsApi.ts` (TheMealDB). `HomeScreen.tsx` uses `isLoading` / `isError` / `refetch` for the loading, error-with-retry and empty states.
5. **Persistence (15 s):** `favouritesSlice.ts`, plus the listener middleware in `favourites/listeners.ts` that saves to AsyncStorage on every change.
6. **Twist (30 s):**
   - `notes/notesSlice.ts`: separate from favourites, up to 5 photos.
   - `services/permissionLogic.ts` + `permissions.ts`: denied, blocked → Open Settings, no camera.
   - `services/photoFiles.ts`: copies the photo into the documents folder and stores only the file name.
   - `notes/listeners.ts`: saves notes and deletes removed photo files.
7. **Testing (10 s):** run `npm test` (71 Jest tests) and show `.maestro/login.yaml`.
