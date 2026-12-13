# AI usage

## Tools used

- **Claude Code (Claude Opus)** in the terminal, used as a pair programmer throughout the project.

## What I used AI for

| Area | How AI helped | What I did |
| --- | --- | --- |
| Planning | Proposed the app idea, feature list, folder structure and commit plan from the brief | Chose the toolchain (React Native CLI), the bonus (dark mode) and the app name; decided to build feature by feature |
| Scaffolding | Created the RN CLI project and installed libraries | Created the GitHub repo and connected the remote myself |
| Feature code | Generated the first version of each feature (auth, navigation, home, details, favourites, notes/photo, dark mode) | Reviewed each feature commit, ran the app on the emulator, asked for changes |
| Visual redesign | Designed the logo and launch screen, refreshed the screens and added Reanimated animations | Tried it on the emulator and asked for changes, such as calmer animations |
| Tests | Wrote Jest tests and Maestro flows | Ran them and checked they test real behaviour |

## Cases where the AI's output was corrected or changed

1. **Notes are no longer deleted when you un-favourite a recipe.** The AI's first version stored the note and photos inside the favourite, so removing a recipe from favourites deleted them too. I fixed this manually by moving notes into their own slice (`src/features/notes/notesSlice.ts`), so any recipe can keep a note and photos whether or not it's a favourite.

2. **I removed the number badge on the Favourites tab.** The AI added a badge showing the number of favourites, but it didn't add anything useful and made the tab bar look cluttered. I removed it manually from `src/navigation/AppTabs.tsx`; the count is still shown on the Favourites and Profile screens.
