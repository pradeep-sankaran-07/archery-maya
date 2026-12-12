# Working in this repo

Games for Maya (8), made with her dad: Archery Maya (repo root), Football Blah-Blah, Math Quest, Architect Blah-Blah and Book Blah-Blah. Each game is its own Vite app in its own folder. `npm run build` builds all of them into `dist/`, and GitHub Pages deploys from `main` only, so nothing is playable until it is merged.

## Finish means merged and live

When the owner asks for something to be completed here (a new game, a fix, a change), take it all the way without asking again:

1. `npm run check:math` and `npm run build` pass.
2. Push the branch, open the pull request, merge it into `main`.
3. Check that the "Deploy to GitHub Pages" run for the merge commit succeeded.
4. Report the play URL.

Do not stop at "pushed to a branch" and ask whether to merge. The owner asked for this on 2026-12-06, after a finished game sat unmerged and its link returned 404. The same goes for any new game made for this family: build it, test it, merge it.

Still ask first for anything destructive (deleting a game, rewriting history, force-pushing `main`).

## Notes

- Play URLs: `https://pradeep-sankaran-07.github.io/archery-maya/<game-folder>/` (root for Archery Maya).
- Test on phone and tablet sizes with touch, upright and sideways, as well as a laptop: the family plays on an iPhone, a Galaxy phone, a Galaxy Tab and a MacBook.
- The cloud session's network may block `github.io`, so the live page cannot always be opened from there. The deploy run's result is the check in that case.
