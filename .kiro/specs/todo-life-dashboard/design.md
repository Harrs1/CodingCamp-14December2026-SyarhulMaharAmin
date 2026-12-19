# Design Document

## Overview

The To-Do List Life Dashboard is a single-page application (SPA) delivered as a static site. It is built with plain HTML5, CSS3, and Vanilla JavaScript — no frameworks, no build tools, no backend. All persistence is handled by the browser `localStorage` API. The app is deployable as-is via GitHub Pages.

### Key Decisions

| Decision | Choice | Rationale |
|---|---|---|
| Language stack | HTML + CSS + JS only | Matches TC-1; no toolchain required |
| Persistence | `localStorage` | Matches TC-2; client-side only |
| File structure | `index.html`, `css/style.css`, `js/app.js` | Matches folder rules (1 CSS, 1 JS) |
| Theme | CSS custom properties + `data-theme` attribute on `<body>` | Instant, no-flash theming; respects OS preference |
| Timer | `setInterval` with drift correction | Accurate countdown; cancellable on stop/reset |
| Task IDs | `Date.now()` string at creation time | Unique, sortable, no dependency needed |

---

## Architecture

```mermaid
graph TD
    A[index.html] --> B[css/style.css]
    A --> C[js/app.js]
    C --> D[GreetingModule]
    C --> E[TimerModule]
    C --> F[TodoModule]
    C --> G[QuickLinksModule]
    C --> H[ThemeModule]
    C --> I[StorageService]
    D --> I
    E --> I
    F --> I
    G --> I
    H --> I
    I --> J[(localStorage)]
```

`js/app.js` is the single JS file. It is organised as a set of immediately-invoked module objects (plain JS objects with init functions) that share a thin `StorageService` wrapper around `localStorage`.

---

## Components and Interfaces

### StorageService

Thin wrapper — all keys are namespaced with `tld_` to avoid collisions.

```js
StorageService.get(key)         // JSON.parse(localStorage.getItem('tld_' + key))
StorageService.set(key, value)  // localStorage.setItem('tld_' + key, JSON.stringify(value))
StorageService.remove(key)      // localStorage.removeItem('tld_' + key)
```

Storage keys:

| Key | Type | Description |
|---|---|---|
| `tld_tasks` | `Task[]` | Persisted task array |
| `tld_sortOrder` | `string` | `"status"` or `"date"` |
| `tld_links` | `QuickLink[]` | Persisted quick-link array |
| `tld_pomoDuration` | `number` | Pomodoro minutes (default 25) |
| `tld_theme` | `string` | `"light"` or `"dark"` |

---

### GreetingModule

Responsibilities: render time, date, and contextual greeting; refresh every second.

```js
GreetingModule.init()   // starts setInterval(tick, 1000)
GreetingModule.tick()   // updates #greeting, #time, #date DOM nodes
```

Greeting logic:

| Hour range | Greeting |
|---|---|
| 05 – 11 | Good morning |
| 12 – 17 | Good afternoon |
| 18 – 20 | Good evening |
| 21 – 04 | Good night |

---

### TimerModule

Responsibilities: countdown display, start/stop/reset, configurable duration, end-of-session notification.

```js
TimerModule.init()          // reads pomoDuration from storage, renders display
TimerModule.start()         // begins setInterval tick
TimerModule.stop()          // clears interval, keeps remaining time
TimerModule.reset()         // clears interval, restores full duration
TimerModule.setDuration(m)  // validates, saves to storage, resets display
TimerModule.onComplete()    // plays beep + shows in-page notification
```

Drift correction: store `endTime = Date.now() + remainingMs` on start; each tick computes `remaining = endTime - Date.now()`.

---

### TodoModule

Data model:

```js
Task {
  id: string,         // Date.now().toString()
  title: string,
  done: boolean,
  createdAt: number   // Unix timestamp ms
}
```

```js
TodoModule.init()           // loads tasks, reads sortOrder, renders list
TodoModule.addTask(title)   // validates, creates Task, saves, re-renders
TodoModule.editTask(id)     // activates inline edit mode for task row
TodoModule.saveEdit(id)     // commits edited title to storage, re-renders
TodoModule.toggleDone(id)   // flips done flag, saves, re-renders
TodoModule.deleteTask(id)   // removes from array, saves, re-renders
TodoModule.setSortOrder(o)  // saves sortOrder, re-renders
TodoModule.render()         // sorts tasks per current order, builds DOM
```

---

### QuickLinksModule

Data model:

```js
QuickLink {
  id: string,    // Date.now().toString()
  label: string,
  url: string    // validated with new URL()
}
```

```js
QuickLinksModule.init()             // loads links, renders
QuickLinksModule.addLink(label, url) // validates, saves, renders
QuickLinksModule.deleteLink(id)     // removes, saves, renders
QuickLinksModule.render()           // builds link buttons DOM
```

URL validation: `new URL(input)` — catches malformed URLs; also requires `http://` or `https://` protocol.

---

### ThemeModule

```js
ThemeModule.init()       // reads saved theme or OS preference, applies
ThemeModule.toggle()     // flips theme, saves to storage, applies
ThemeModule.apply(t)     // sets document.body.dataset.theme = t
```

CSS custom properties are defined for both themes on `body[data-theme="light"]` and `body[data-theme="dark"]`.

---

## Data Models

```
localStorage
├── tld_tasks      → [ { id, title, done, createdAt }, … ]
├── tld_sortOrder  → "status" | "date"
├── tld_links      → [ { id, label, url }, … ]
├── tld_pomoDuration → 25
└── tld_theme      → "light" | "dark"
```

---

## Error Handling

| Scenario | Behaviour |
|---|---|
| Empty task input | Input shakes (CSS animation), error message shown below input |
| Empty/invalid quick-link input | Input shakes, error message shown |
| `localStorage` quota exceeded | `try/catch` around every `set` call; toast notification informs the user |
| Timer already running on start | Start button is disabled while timer is active |
| Invalid Pomodoro duration (< 1 or > 99) | Input reverts to current saved value |

---

## UI Layout

```
┌─────────────────────────────────────────────────────┐
│  ☀️/🌙  [Theme Toggle]              To-Do Dashboard │
├──────────────────────┬──────────────────────────────┤
│  Good morning        │  🔗 Quick Links               │
│  10:42 AM            │  [YouTube] [GitHub] [+Add]    │
│  Saturday, 19 Dec    │                               │
├──────────────────────┼──────────────────────────────┤
│  ⏱ Focus Timer       │  ✅ To-Do List                │
│  25:00               │  Sort: [Status▼]              │
│  [Start] [Stop] [Reset]│  ☐ Task one          ✏️ 🗑  │
│  Duration: [25] min  │  ☑ Task two (done)   ✏️ 🗑  │
│                      │  [+ Add task…]                │
└──────────────────────┴──────────────────────────────┘
```

The layout uses CSS Grid on desktop and stacks to a single column on mobile (≤ 600 px).

---

## File Structure

```
CodingCamp-14December2026-SyarhulMaharAmin/
├── index.html
├── css/
│   └── style.css
└── js/
    └── app.js
```

---

## Testing Strategy

No automated test framework is required (NFR-1). Testing is manual:

| Area | Test approach |
|---|---|
| Greeting | Open at different system times; verify correct message |
| Timer | Start → verify countdown; Stop → verify pause; Reset → verify restore; reach 00:00 → verify notification |
| To-Do CRUD | Add, edit, complete, delete tasks; reload page; verify persistence |
| Sort | Switch sort modes; verify order; reload; verify sort preference restored |
| Quick Links | Add valid and invalid URLs; click link; delete link; reload |
| Theme | Toggle; reload; verify persistence; test with OS dark mode |
| localStorage | Fill storage to capacity; verify error toast |
| Responsiveness | Resize to ≤ 600 px; verify single-column layout |
| Cross-browser | Open in Chrome, Firefox, Edge, Safari |

---

## Correctness Properties

Automated property-based testing is not the primary verification strategy for this project (client-side CRUD + DOM side-effects). The properties below are verified through the manual test strategy and example-based checks.

### Property 1: Task Persistence Round-Trip

Any task added to the list and saved to `localStorage` must be retrievable and render identically after a page reload.

**Validates: Requirements 3.1, 3.6**

### Property 2: Sort Order Stability

Applying a sort order and then reloading the page must produce the same visual order as applying the sort order on a freshly loaded list.

**Validates: Requirements 3.7, 3.8, 3.9**

### Property 3: Theme Persistence Round-Trip

The theme set by the user must be preserved across page reloads with no flash of the opposite theme.

**Validates: Requirements 5.4**

### Property 4: Pomodoro Duration Persistence

A custom Pomodoro duration saved by the user must be restored exactly after a page reload and reflected in the timer display.

**Validates: Requirements 2.6, 2.7**

### Property 5: Quick-Link Persistence Round-Trip

Any quick link saved with a valid label and URL must reappear correctly after a page reload, and clicking it must open the exact saved URL.

**Validates: Requirements 4.1, 4.5**
