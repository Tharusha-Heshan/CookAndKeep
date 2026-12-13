# AI usage

## Tools used

- **Claude Code (Claude Opus)** in the terminal, used as a pair programmer throughout the project.

## What I used AI for

| Area | How AI helped | What I did |
| --- | --- | --- |
| Planning | Proposed the app idea, feature list, folder structure and commit plan from the brief | Chose the toolchain (React Native CLI), the bonus (dark mode) and the app name; decided to build feature by feature |
| Scaffolding | Created the RN CLI project and installed libraries | Created the GitHub repo and connected the remote myself |
| Feature code | Generated the first version of each feature (auth, navigation, home, details, favourites, notes/photo, dark mode) | Reviewed each feature commit, ran the app on the emulator, asked for changes |
| Visual redesign | Designed the logo and launch screen, refreshed the screens and added Reanimated animations | Tried it on the emulator and asked for changes, such as calmer animations (case 7 below) |
| Tests | Wrote Jest tests and Maestro flows | Ran them and checked they test real behaviour |
| Docs and demo | Drafted the README, this file, the screenshots and a demo-video guide | Reviewed and edited them; wrote my own voice-over for the code walkthrough and recorded the video myself |

## Cases where the AI's output was corrected or changed

1. **App name.** The AI suggested "Rasa". I wanted an English name that describes the app, so I asked for alternatives and chose **Cook & Keep**: *cook* the recipe, *keep* your notes and photos.

2. **Bonus feature.** The AI recommended a Reanimated heart animation as the bonus. I chose a **persisted dark mode toggle** instead, because it fits the theme-token system and is useful to users. Dark mode is the bonus I'm submitting. Reanimated animations were added later, during the redesign, only as polish.

3. **Git setup.** Instead of letting the AI configure git, I created the GitHub repository and set the upstream myself, so the history is on my account.

4. **Fixes found while checking the AI's code** (each caught by `tsc`, ESLint or Jest and then fixed):
   - It first used `baseUrl` in `tsconfig.json`. TypeScript 6 deprecates this, so it was changed to a `paths`-only alias.
   - It wrapped `TextField` in `forwardRef`, which no longer type-checks with React 19. It now takes `ref` as a normal prop.
   - A validation test helper kept the **last** Zod error per field, but react-hook-form shows the **first**. The helper was fixed so the tests check what users actually see.
   - Jest could not parse Immer's ES-module build used by Redux Toolkit. `transformIgnorePatterns` was extended.
   - The photo feature originally stored the full file path. It now stores only the **file name**, because on iOS the app's documents path changes between installs.

5. **Notes are no longer deleted when you un-favourite a recipe.** In the AI's first version, the note and photos were stored inside the favourite. So if I removed a recipe from favourites, my note and photos were deleted with it. When I tested this, it felt wrong: a note like "less chilli next time" is about the recipe, not about whether it's in my favourites right now. I asked for notes to be moved into their own slice (`features/notes/notesSlice.ts`). Now any recipe can have a note and up to 5 photos, removing a favourite keeps them, and notes saved by the old version are moved across automatically.

6. **I removed the number badge on the Favourites tab.** The AI added a badge showing how many favourites I had. Using the app, it didn't tell me anything useful and made the tab bar look cluttered, so I had it removed from `src/navigation/AppTabs.tsx`. The count is still shown inside the Favourites screen and on Profile.

7. **I asked for calmer animations.** After the redesign, some animations used spring physics, so switching tabs, adding a note or adding a photo made things bounce back and forth before settling. It felt like too much for a recipe app, so I asked for it to be removed. The springs were replaced with eased timing animations that don't overshoot (`src/theme/motion.ts`), in the tab bar, the notes section, the Favourites list, toasts and the favourite heart.

8. **Bugs found while testing the redesign** (fixed after checking on the emulator):
   - On Home, the first tap on a search result only closed the keyboard, so you had to tap twice. The list now passes taps through while the keyboard is open (`keyboardShouldPersistTaps`).
   - The button on Details still said "Add note" when the recipe already had a note. It now says "Edit note".

## How I made sure I understand the code

- I reviewed each feature commit before moving on.
- I can explain the data flow (screen → RTK Query/thunk → store → listener → storage), how the token is stored in the Keychain, and how the note/photo feature persists files. The demo video includes a narrated code walkthrough.
