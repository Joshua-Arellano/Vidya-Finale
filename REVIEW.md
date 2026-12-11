# Review: Vidya Storage

A review of the retro game collection site before the fixes in this branch. Severity: **A** breaks the app or
loses data, **B** wrong or inaccessible behaviour, **C** polish and performance.

## A. Breaks the app or loses data

1. **Adding a game with a cover crashed.** `AddGame.jsx` called `toBase64()`, which was never defined. ESLint
   reported it as `no-undef`; the browser threw `ReferenceError` and the game was not added. Only adding without a
   cover worked.
2. **A cover could fill localStorage.** Cover files were stored as raw base64. Phone photos are several megabytes
   and the storage quota is about 5 MB, so `localStorage.setItem` threw and the collection was silently not saved.
   The throw also left React state and storage out of sync.
3. **Corrupt storage crashed the app.** `JSON.parse` and the following `.map` were unguarded. A foreign value such
   as `"foo"` or `{}` in the `games` key threw on load and every render failed.
4. **Validation holes.** A game with an empty platform produced a broken `cartridges/.png` image, and a
   non-numeric release year reached the card as `NaN` (localStorage turned it into `null` on write).
5. **Delete had no confirmation.** One click removed a game from storage permanently.

## B. Wrong or inaccessible behaviour

6. **Filter state went stale.** `saveGames` reset the visible list to every game on add, edit or delete, so an
   active filter was silently replaced by the full collection.
7. **Filters only ran on a button press.** Changing a select and expecting feedback did nothing. There was no way
   to clear filters.
8. **Years sorted as text.** The default `.sort()` compares strings, so `'2005' < '999'`. The old form took a
   free-text year, so a three-digit or mixed-width year was reachable. The seed years happened to come out in order,
   which hid the bug.
9. **Mismatched seed artwork.** A card titled "Super Mario World" used `super-metroid.jpg`; the art and the title
   disagreed. The entry was replaced with a Super Metroid record that matches the art.
10. **PSX had no cartridge art.** Every PSX card requested `cartridges/PSX.png`, which does not exist, so those
    cards made a failed request and left an empty image slot.
11. **Favicon 404.** `index.html` pointed at `/vite.svg`, which is not in `public/`. The absolute path also broke
    under the `/Vidya-Finale/` base on GitHub Pages.
12. **Form labels not associated.** "Search by Title" used `htmlFor` without a matching input id. Card edit inputs
    had no labels at all. The mobile menu button was an icon with no accessible name, and the edit toggle had no
    pressed state.
13. **Cover alt text.** Covers used `alt="missing_image"`; cartridge images had empty alts with no purpose.
14. **Bootstrap overrode the theme.** `App.css` was imported before `bootstrap.min.css`, so Bootstrap won the
    cascade for body font, labels and form colours. The white file-picker button showed this.
15. **Cover overlay drifted with card height.** Cover position was a percentage of the whole card, including the
    text list, so a two-line title moved the artwork. Cards also had different heights, so rows did not line up.
16. **Editing missed the cover.** The card edit form could change text fields but not the cover, while the add
    form supported covers.

## C. Polish and performance

17. **5.6 MB of artwork.** One cover was a 1.5 MB PNG; all eight were displayed at about 150 px wide. The deployed
    site carried several megabytes of images nobody looked at that size.
18. **Render-blocking font.** The Google Fonts stylesheet was loaded with `@import` inside CSS, with no
    preconnect.
19. **Seed ids recreated every render.** The seed array called `nanoid()` during render and was recreated on each
    pass, so ids changed and StrictMode wrote twice.
20. **Unused dependencies.** `express`, `steamgriddb` and `react-bootstrap` shipped in `package.json` but nothing
    imported them. Lodash was used for four lines that native `Set` and `sort` handle.
21. **No empty state.** A filter that matched nothing showed a blank area with no explanation.
22. **Mobile.** The search drawer opened over a white background in a dark theme, had no close control, no scrim
    and no Escape handling, and kept its hidden form in the tab order. The menu toggle rendered as a full-width
    blue Bootstrap bar.
23. **No custom focus styles.** The app relied on the browser default ring, which Bootstrap removes on its own
    buttons, so several controls had no visible focus indicator.
24. **README was the Vite template.**
25. **No tests and no CI.**

## Fixed in this branch

All of the above. Covers are downscaled to 500 px in the browser before they are stored, shown at 400 px webp and
the original files moved to `artwork/`, outside the deployed site. Saved collections that point at the old jpg/png
paths are migrated to the webp copies when they load.

Beyond the list:

- Filters apply live, stale filter values reset when their last game is deleted, and adding a game under a filter it
  does not match clears the filters so the new card is visible.
- The mobile drawer is a dialog with a scrim, closes on Escape or a tap, locks background scroll, makes the page
  behind it inert, leaves the tab order while closed and returns focus to the toggle. Card action buttons and the
  close button are 44 px.
- Card names are headings inside named lists, carry intrinsic image dimensions, cover 404s fall back to a "No
  cover" slot, the game count reads "8 games" (or "1 game"), and the panels use `h2` under the single `h1`.
- A GitHub Actions workflow runs lint, tests and the production build.

## Residual

- The app has no server and no accounts; clearing browser data clears the collection. A JSON export would be the
  next step if that matters.
- Bootstrap CSS is still loaded whole (about 230 KB before gzip) because the markup uses its grid and components.
- Card media heights still differ by platform (square PSX art, portrait NES cartridges). Cards stretch to equal
  row height, but the text blocks inside them do not start at the same y.
- `fileToCover` decodes the full picked photo before shrinking it, so a very large photo can use a lot of memory on
  a low-end phone.
- The drawer's background scroll lock uses `body:has(.search-sidebar.open)`, which iOS Safari does not always honour.
