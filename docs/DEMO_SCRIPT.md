# Demo video guide (3 minutes max)

The brief asks for a video of at most 3 minutes, in two parts:

1. App flow, about 1 minute (already recorded).
2. Code walkthrough and technical explanation with voice-over, about 2 minutes.

This guide follows your voice-over sentence by sentence. For each sentence it tells you what to say, which file and lines to show, and what to point at.


## Before you record

- Open VS Code on the CookAndKeep folder. Close every other tab and zoom in (Ctrl and +) so the code is readable in the video.
- To jump to a line, press Ctrl+G and type the line number. Select the lines you are talking about, so they are highlighted on screen.
- Open a terminal in the CookAndKeep folder, ready for npm test at the end.
- Expand src/features in the sidebar before you start.
- The speech is about 270 words, which is just under 2 minutes at a calm pace. Rehearse once with a timer. With the app flow, the whole video must stay under 3:00.
- Switch files while you finish the previous sentence, so there is no silence.

All paths below start from the CookAndKeep folder.


## Part 1: App flow (about 1 minute, done)

For reference, in the order the brief asks for:

1. Login: show the validation errors on the empty form, sign in with emilys / emilyspass, and point out the user's name.
2. List: pick a category chip and do a quick search.
3. Details, then favourite: tap the heart in the header.
4. Restart: swipe the app away, reopen it. You are still signed in and the favourite is still there.
5. Twist: save a note, deny the camera once to show the explanation, add a photo from the gallery, then show it in Favourites > Notes.
6. Bonus: toggle dark mode in Profile.


## Part 2: Code walkthrough (about 2 minutes)

Each cue has three lines:
- Say: the sentence to read.
- Show: the file and line numbers to have on screen.
- Point at: what to select or hover over while you say it.


### Section 1: Project structure (about 15 seconds)

1.1
Say: "The app is written in TypeScript and organised by feature."
Show: the sidebar, with src/features expanded.
Point at: the five folders auth, meals, favourites, notes and settings, and the .ts / .tsx file endings.

1.2
Say: "Authentication, meals, favourites, notes and settings each have their own screens and state."
Show: the sidebar, with src/features/favourites expanded.
Point at: the screens folder and favouritesSlice.ts inside it. Then do the same quickly with src/features/notes (components, hooks, services, notesSlice.ts).

1.3
Say: "Shared colours, spacing and typography live in theme/tokens.ts, ..."
Show: src/theme/tokens.ts
Point at:
- lines 53-99 (the light and dark colour palettes)
- line 102 (spacing)
- line 140 (typography)

1.4
Say: "... and the shared Icon component uses Feather icons."
Show: src/components/ui/Icon.tsx
Point at: line 2 (the Feather import) and lines 15-19 (the one Icon component that wraps Feather).


### Section 2: Navigation (about 15 seconds)

2.1
Say: "Navigation uses React Navigation with typed routes in navigation/types.ts."
Show: src/navigation/types.ts
Point at: lines 11-35, the param lists for the auth stack, the Home and Favourites stacks, the tabs and the root.

2.2
Say: "The recipe details screen receives a meal ID and loads the recipe itself."
Show: src/navigation/types.ts lines 8-9, then src/features/meals/screens/DetailsScreen.tsx
Point at:
- types.ts lines 8-9: DetailsParams = { mealId: string }
- DetailsScreen.tsx line 47: it reads mealId from the route
- DetailsScreen.tsx lines 52-58: it loads the recipe with useGetMealByIdQuery(mealId)

2.3
Say: "In RootNavigator.tsx, Redux decides whether to show the sign-in flow or the main app tabs."
Show: src/navigation/RootNavigator.tsx
Point at: line 67 (the auth status read from Redux) and lines 82-86 (signedIn shows App, otherwise Auth).


### Section 3: Authentication (about 25 seconds)

3.1
Say: "The login and registration forms use react-hook-form with Zod validation, in the authentication screens and schemas.ts."
Show: src/features/auth/screens/LoginScreen.tsx, then RegisterScreen.tsx, then src/features/auth/schemas.ts
Point at:
- LoginScreen.tsx lines 24-28: useForm with zodResolver(loginSchema)
- RegisterScreen.tsx lines 62-63: useForm with zodResolver(registerSchema)
- schemas.ts lines 25-31: login rules
- schemas.ts lines 33-54: register rules. The password needs a letter and a number, and the refine at line 51 checks that the confirm password matches.

3.2
Say: "Login sends the credentials to DummyJSON."
Show: src/features/auth/api/authApi.ts
Point at: line 9 (the DummyJSON address) and lines 40-51 (the login endpoint, POST /auth/login).

3.3
Say: "The authentication thunk saves the returned session with react-native-keychain, which uses the device's secure storage."
Show: src/features/auth/authThunks.ts, then src/services/secureStorage.ts
Point at:
- authThunks.ts lines 40-57: the signIn thunk
- authThunks.ts line 55: saveSession(session)
- secureStorage.ts line 1: the react-native-keychain import
- secureStorage.ts lines 11-16: setGenericPassword, which stores the session in the Android Keystore or iOS Keychain

3.4
Say: "The token isn't stored in AsyncStorage."
Show: src/services/secureStorage.ts
Point at: lines 4-6, the comment "The auth tokens are NEVER written to AsyncStorage". Optionally lines 39-41: logout clears the Keychain entry.


### Section 4: API layer and state (about 25 seconds)

4.1
Say: "Recipe requests go through RTK Query in features/meals/api/mealsApi.ts."
Show: src/features/meals/api/mealsApi.ts
Point at: lines 20-48, the four endpoints: getCategories, getMealsByCategory, searchMeals and getMealById.

4.2
Say: "It caches results and provides loading, error and retry states used by the Discover and recipe screens."
Show: src/features/meals/api/mealsApi.ts lines 16-19, then src/features/meals/screens/HomeScreen.tsx, then DetailsScreen.tsx
Point at:
- mealsApi.ts lines 16-19: the comment about caching
- HomeScreen.tsx lines 289-299: the error state with onRetry={meals.refetch}
- HomeScreen.tsx lines 301-320: the loading skeleton
- HomeScreen.tsx lines 321-335: the empty state
- DetailsScreen.tsx line 70 (isLoading) and lines 93-106 (the error state with refetch)

4.3
Say: "Redux Toolkit holds app state, ..."
Show: src/app/store.ts
Point at: lines 13-20 (the reducers: auth, favourites, notes, settings and the two APIs) and lines 25-33 (configureStore).

4.4
Say: "... while listener middleware saves favourites, notes and settings to AsyncStorage for the signed-in user."
Show: src/app/store.ts lines 36-38, then src/features/favourites/listeners.ts
Point at:
- store.ts lines 36-38: the three listeners are registered
- favourites/listeners.ts lines 13-27: after every add or remove, saveFavourites(auth.user.id, ...) writes to AsyncStorage under that user's ID
- If time allows: src/features/notes/listeners.ts lines 25-38 (same pattern for notes) and src/features/settings/listeners.ts lines 5-16 (the theme choice)

Accuracy note: favourites and notes are saved per user, because the storage key contains the user ID. Settings (dark mode) are saved once for the device, not per user. If you want to be exact, say: "...saves favourites and notes for the signed-in user, and settings for the device."


### Section 5: Twist, personal notes and photos (about 30 seconds)

5.1
Say: "The twist is personal notes and photos."
Show: the sidebar, with src/features/notes expanded.
Point at: components, hooks, services, notesSlice.ts and listeners.ts.

5.2
Say: "Notes are separate from favourites, so they can be added to any recipe."
Show: src/features/notes/notesSlice.ts, then src/features/notes/components/PersonalNotesSection.tsx
Point at:
- notesSlice.ts lines 6-11: a separate notes state, keyed by meal ID
- PersonalNotesSection.tsx lines 42-45: the comment "Works for any recipe; saving it as a favourite is a separate choice"

5.3
Say: "Each recipe can have a note and up to five photos."
Show: src/features/notes/types.ts, then src/features/notes/notesSlice.ts
Point at:
- types.ts line 2: MAX_PHOTOS = 5
- notesSlice.ts lines 51-67: noteSaved
- notesSlice.ts lines 75-91: photoAdded, with the limit check at lines 86-89

5.4
Say: "The photo actions handle permission results, ..."
Show: src/features/notes/hooks/usePhotoActions.ts
Point at lines 35-79, the switch on the result:
- denied (line 44): an explanation with "Try again"
- blocked (line 56): "Open Settings"
- unavailable (line 68): no camera
- error (line 74)
- cancelled (line 77)

Optional, if you have a second: src/features/notes/services/permissionLogic.ts lines 30-39. It checks first and only shows the system prompt if it can still ask.

5.5
Say: "... and photos are copied into the app's documents folder."
Show: src/features/notes/services/photoFiles.ts
Point at:
- lines 10-15: the comment and PHOTO_DIR, the documents folder
- lines 20-31: persistPhoto copies the picked image with copyFile

5.6
Say: "The app stores each photo's filename, then rebuilds its local path when needed."
Show: src/features/notes/services/photoFiles.ts, then src/features/notes/components/PersonalNotesSection.tsx
Point at:
- photoFiles.ts line 30: return fileName (only the name is stored)
- photoFiles.ts lines 17-18: photoUri builds the full path from the name
- PersonalNotesSection.tsx line 189: photoUri(file) is used to show the image

5.7
Say: "Listener middleware removes the file when a photo is deleted."
Show: src/features/notes/listeners.ts
Point at: lines 40-60, especially lines 48-50: when photoRemoved happens, deletePhotoFile deletes the file.


### Section 6: Testing (about 15 seconds)

6.1
Say: "Finally, Jest tests cover validation, state, persistence, permissions and photo paths."
Show: the sidebar, with src/features/auth/__tests__ and src/features/notes/__tests__ expanded.
Point at: schemas.test.ts, notesSlice.test.ts, notesPersistence.test.ts, permissionLogic.test.ts and photoPaths.test.ts.

6.2
Say: "Maestro flows cover key user journeys."
Show: .maestro/login.yaml (in the CookAndKeep folder, not in src)
Point at: the steps that type the username and password and wait for home-title. Mention favourite-note.yaml next to it.

6.3
Say: "The project includes 71 Jest tests, and npm run check runs the type check, lint and tests."
Show: the terminal, then package.json
Point at:
- the terminal: run npm test and show the last lines, "Test Suites: 12 passed" and "Tests: 71 passed"
- package.json line 14: "check": "npm run typecheck && npm run lint && npm test"

Tip: npm test takes about 10 seconds. Start it at the beginning of 6.1 so the result is on screen by 6.3.


## Full speech (read straight through)

The app is written in TypeScript and organised by feature. Authentication, meals, favourites, notes and settings each have their own screens and state. Shared colours, spacing and typography live in theme/tokens.ts, and the shared Icon component uses Feather icons.

Navigation uses React Navigation with typed routes in navigation/types.ts. The recipe details screen receives a meal ID and loads the recipe itself. In RootNavigator.tsx, Redux decides whether to show the sign-in flow or the main app tabs.

The login and registration forms use react-hook-form with Zod validation, in the authentication screens and schemas.ts. Login sends the credentials to DummyJSON. The authentication thunk saves the returned session with react-native-keychain, which uses the device's secure storage. The token isn't stored in AsyncStorage.

Recipe requests go through RTK Query in features/meals/api/mealsApi.ts. It caches results and provides loading, error and retry states used by the Discover and recipe screens. Redux Toolkit holds app state, while listener middleware saves favourites, notes and settings to AsyncStorage for the signed-in user.

The twist is personal notes and photos. Notes are separate from favourites, so they can be added to any recipe. Each recipe can have a note and up to five photos. The photo actions handle permission results, and photos are copied into the app's documents folder. The app stores each photo's filename, then rebuilds its local path when needed. Listener middleware removes the file when a photo is deleted.

Finally, Jest tests cover validation, state, persistence, permissions and photo paths. Maestro flows cover key user journeys. The project includes 71 Jest tests, and npm run check runs the type check, lint and tests.


## Key concepts, in case you are asked

- Why RTK Query: caching, loading and error flags, and refetch come built in, so they don't have to be written by hand. Thunks are used only for the sign-in steps. (src/features/meals/api/mealsApi.ts, src/features/auth/authThunks.ts)
- Why the Keychain for the token: AsyncStorage is plain, unencrypted storage. The Keychain/Keystore is encrypted by the operating system, and the brief does not allow AsyncStorage for tokens. (src/services/secureStorage.ts)
- Why listener middleware: reducers must stay pure, so saving to storage and deleting files happen in listeners, after the state has changed. (src/app/listenerMiddleware.ts)
- Why prepare callbacks: Date.now() is not pure, so the timestamp is created in prepare, not inside the reducer. (src/features/favourites/favouritesSlice.ts lines 21-38)
- Why pass only the meal ID: the recipe isn't copied into navigation params, Details always shows fresh data, and the RTK Query cache makes it instant. (src/navigation/types.ts line 9)
- Why mount only Auth or App: after logout there is no screen to go back to. (src/navigation/RootNavigator.tsx lines 82-86)
- Why check the permission before asking: no system prompt is shown when the answer is already known, and "blocked" can only be fixed in Settings. (src/features/notes/services/permissionLogic.ts lines 30-39)
- Why store the file name and not the full path: the picker's copy sits in a cache the system may clear, and the app folder path can change, so the path is rebuilt from the name each time. (src/features/notes/services/photoFiles.ts)
- Why debounce the search: the API is called only after typing stops for 400 ms, not on every key press. (src/hooks/useDebouncedValue.ts, src/features/meals/screens/HomeScreen.tsx line 66)
