# Implementation Plan: To-Do List Life Dashboard

## Overview

Build the complete To-Do List Life Dashboard as a static site using HTML, CSS, and Vanilla JavaScript. All persistence uses `localStorage`. The plan is organised in nine groups, executed in dependency order across four waves.

## Tasks

- [ ] 1. Set up project file structure
  - [ ] 1.1. Create `index.html` at the workspace root with standard HTML5 boilerplate, viewport meta tag, link to `css/style.css`, and script tag for `js/app.js`
    _Requirements: 6.4, 6.8_
  - [ ] 1.2. Create `css/style.css` as the single stylesheet (empty placeholder)
    _Requirements: 6.4_
  - [ ] 1.3. Create `js/app.js` as the single JavaScript file (empty placeholder)
    _Requirements: 6.4_

- [ ] 2. Implement StorageService
  - [ ] 2.1. Add `StorageService` object with `get`, `set`, and `remove` methods; namespace all keys with `tld_`; wrap `set` in `try/catch` for quota errors
    _Requirements: 6.2_

- [ ] 3. Implement ThemeModule
  - [ ] 3.1. Add `ThemeModule.init()` — read saved theme from storage; fall back to `prefers-color-scheme`; call `apply()`
    _Requirements: 5.4, 5.5_
  - [ ] 3.2. Add `ThemeModule.toggle()` — flip theme, save to storage, call `apply()`
    _Requirements: 5.1, 5.2, 5.3_
  - [ ] 3.3. Add `ThemeModule.apply(theme)` — set `document.body.dataset.theme`
    _Requirements: 5.2, 5.3_
  - [ ] 3.4. Add CSS custom properties for light and dark palettes on `body[data-theme]` selectors covering all UI sections
    _Requirements: 5.2, 5.3, 6.7_
  - [ ] 3.5. Wire theme-toggle button in HTML; attach click handler to `ThemeModule.toggle()`
    _Requirements: 5.1_

- [ ] 4. Implement GreetingModule
  - [ ] 4.1. Add greeting, time, and date elements to `index.html`
    _Requirements: 1.1, 1.2_
  - [ ] 4.2. Add `GreetingModule.tick()` — compute current hour; update `#greeting`, `#time`, `#date` DOM nodes
    _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_
  - [ ] 4.3. Add `GreetingModule.init()` — call `tick()` immediately; start `setInterval(tick, 1000)`
    _Requirements: 1.1_

- [ ] 5. Implement TimerModule
  - [ ] 5.1. Add timer display, Start / Stop / Reset buttons, and duration input to `index.html`
    _Requirements: 2.1, 2.2, 2.3, 2.4, 2.6_
  - [ ] 5.2. Add `TimerModule.init()` — read `pomoDuration` from storage (default 25); render display; bind button handlers
    _Requirements: 2.1, 2.7_
  - [ ] 5.3. Add `TimerModule.start()` — compute `endTime`; start drift-corrected `setInterval`; manage button states
    _Requirements: 2.2_
  - [ ] 5.4. Add `TimerModule.stop()` — clear interval; store remaining time; re-enable Start
    _Requirements: 2.3_
  - [ ] 5.5. Add `TimerModule.reset()` — clear interval; restore full duration; update display
    _Requirements: 2.4_
  - [ ] 5.6. Add `TimerModule.onComplete()` — play beep via Web Audio API and show in-page notification
    _Requirements: 2.5_
  - [ ] 5.7. Add `TimerModule.setDuration(m)` — validate 1–99; save to storage; call reset
    _Requirements: 2.6, 2.7_

- [ ] 6. Implement TodoModule
  - [ ] 6.1. Add task-list HTML section: add-task input, add button, sort dropdown, and `#task-list` container
    _Requirements: 3.1, 3.7, 3.8_
  - [ ] 6.2. Add `TodoModule.init()` — load tasks and sortOrder from storage; call `render()`
    _Requirements: 3.6, 3.9_
  - [ ] 6.3. Add `TodoModule.addTask(title)` — trim; validate; create `Task` with `id`, `title`, `done`, `createdAt`; save; re-render; show error on empty input
    _Requirements: 3.1, 3.2_
  - [ ] 6.4. Add `TodoModule.toggleDone(id)` — flip `done`; save; re-render
    _Requirements: 3.4_
  - [ ] 6.5. Add `TodoModule.editTask(id)` and `TodoModule.saveEdit(id)` — inline edit with commit on Enter/blur
    _Requirements: 3.3_
  - [ ] 6.6. Add `TodoModule.deleteTask(id)` — filter array; save; re-render
    _Requirements: 3.5_
  - [ ] 6.7. Add `TodoModule.setSortOrder(order)` — save to storage; re-render
    _Requirements: 3.7, 3.8, 3.9_
  - [ ] 6.8. Add `TodoModule.render()` — sort per `sortOrder`; build task-row DOM nodes with checkbox, title, Edit and Delete buttons
    _Requirements: 3.1, 3.4, 3.6, 3.7, 3.8_
  - [ ] 6.9. Add CSS for completed tasks (strikethrough) and input shake animation for validation error
    _Requirements: 3.2, 3.4, 6.7_

- [ ] 7. Implement QuickLinksModule
  - [ ] 7.1. Add quick-links HTML section: label input, URL input, Save Link button, and `#links-list` container
    _Requirements: 4.1, 4.2_
  - [ ] 7.2. Add `QuickLinksModule.init()` — load links from storage; call `render()`
    _Requirements: 4.5_
  - [ ] 7.3. Add `QuickLinksModule.addLink(label, url)` — validate; create `QuickLink`; save; re-render; show error on failure
    _Requirements: 4.1, 4.2_
  - [ ] 7.4. Add `QuickLinksModule.deleteLink(id)` — filter array; save; re-render
    _Requirements: 4.4_
  - [ ] 7.5. Add `QuickLinksModule.render()` — build anchor buttons with `target="_blank"` and Delete buttons
    _Requirements: 4.3, 4.5_

- [ ] 8. CSS layout and visual polish
  - [ ] 8.1. Implement two-column CSS Grid for desktop and single-column stack for mobile (≤ 600 px)
    _Requirements: 6.5, 6.7_
  - [ ] 8.2. Set base typography: readable font stack, sizes, line height, and colour tokens from theme variables
    _Requirements: 6.7_
  - [ ] 8.3. Style all interactive controls (buttons, inputs, select) consistently across light and dark themes
    _Requirements: 5.2, 5.3, 6.7_
  - [ ] 8.4. Add focus-visible outlines for keyboard accessibility and CSS transition for theme switch
    _Requirements: 6.7, 5.2, 5.3_

- [ ] 9. Final integration and verification
  - [ ] 9.1. Add `DOMContentLoaded` listener calling all module `init()` functions in order
    _Requirements: 1.1, 2.1, 3.6, 4.5, 5.4_
  - [ ] 9.2. Add `localStorage` quota error toast triggered from `StorageService.set` catch block
    _Requirements: 6.2_
  - [ ] 9.3. Manually verify page loads with zero console errors and all features work correctly
    _Requirements: 6.3, 6.5, 6.6_

## Notes

- No automated test framework is used (NFR-1). All verification is manual.
- The `tld_` prefix on all localStorage keys prevents collision with other apps on the same origin.
- Timer drift is corrected by storing `endTime = Date.now() + remainingMs` and recomputing on each tick.
- URL validation uses `new URL(input)` — invalid URLs throw and are caught to show the error message.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1"] },
    { "id": 2, "tasks": ["3.1", "3.2", "3.3", "3.4", "3.5", "4.1", "4.2", "4.3", "5.1", "5.2", "5.3", "5.4", "5.5", "5.6", "5.7", "6.1", "6.2", "6.3", "6.4", "6.5", "6.6", "6.7", "6.8", "6.9", "7.1", "7.2", "7.3", "7.4", "7.5", "8.1", "8.2", "8.3", "8.4"] },
    { "id": 3, "tasks": ["9.1", "9.2", "9.3"] }
  ]
}
```
