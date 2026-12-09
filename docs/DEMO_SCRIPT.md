# Demo video outline (about 8–10 minutes)

## Part 1: App flow (about 4 min)

1. **Launch → Login.** Tap **Sign in** with an empty form to show the validation messages. Try a wrong password to show the server error. Then sign in with `emilys / emilyspass`.
2. **Register.** Open "Create an account", show the field validation (email, password rules, passwords don't match), submit, and show the redirect with the success banner.
3. **Home.** Show the greeting with your name, switch category chips, search "chicken", search nonsense to show the empty state. Turn on airplane mode and pull to refresh to show the error state, turn it off and tap **Retry**. Rotate the device or use a tablet emulator to show the grid adapting.
4. **Details.** Show the ingredients and method, then tap the heart in the header.
5. **Twist.** In "My note & photo": write a note, take a photo, then *deny* camera permission once (explanation + Try again). Choose a photo from the gallery. Edit the note, change the photo, remove the photo.
6. **Favourites tab.** Show the badge, the photo thumbnail and note preview. Remove a favourite that has a note to show the confirmation.
7. **Restart the app.** Still signed in; favourites, note and photo are all still there.
8. **Profile.** Toggle dark mode, restart, and show it's remembered. Log out.

## Part 2: Code walkthrough (about 5 min)

1. **Folder structure:** `src/features/*`, `components/ui`, `theme/tokens.ts`.
2. **Theme tokens and UI kit:** `theme/tokens.ts`, `IconButton` (48 dp touch targets), `StateView`.
3. **Navigation:** `navigation/types.ts` (typed params; Details gets only `mealId`), `RootNavigator` (auth vs app flow).
4. **Auth:** `auth/schemas.ts` (Zod), `LoginScreen` (react-hook-form `Controller`), `authThunks.ts` (sign in → Keychain → favourites → tabs; restore + refresh), `services/secureStorage.ts`.
5. **RTK Query:** `meals/api/mealsApi.ts`, `utils/mappers.ts`, and how `HomeScreen` uses `currentData` / `isError` / `refetch` for the states.
6. **Favourites persistence:** `favouritesSlice.ts`, `listeners.ts` (save on change), `persistence.ts` (versioned, validated).
7. **Twist:** `notes/services/permissionLogic.ts` + `permissions.ts`, `photoPicker.ts`, `photoFiles.ts` (copy to documents, store the file name), `notes/listeners.ts` (file cleanup), `PersonalNotesSection.tsx`.
8. **Dark mode:** `settingsSlice.ts`, `bootstrap.ts` (loaded before the splash ends), `useResolvedScheme`.
9. **Quality:** run `npm run check` (tsc + ESLint + 54 tests). Show a Maestro flow running, and the git history (`git log --oneline`).
