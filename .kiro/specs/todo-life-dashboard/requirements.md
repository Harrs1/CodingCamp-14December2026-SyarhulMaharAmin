# Requirements Document

## Introduction

The To-Do List Life Dashboard is a client-side, single-file web application built with HTML, CSS, and Vanilla JavaScript. It runs entirely in the browser using the Local Storage API for data persistence — no backend or build toolchain required. The dashboard combines a contextual greeting with the current time and date, a configurable Pomodoro focus timer, a full-featured to-do list, and a quick-links launcher. Additional quality-of-life features include light/dark mode toggling, adjustable Pomodoro duration, and sortable tasks. The project follows strict folder rules (one CSS file, one JS file) and is intended to be deployed via GitHub Pages.

---

## Glossary

| Term | Definition |
|---|---|
| **Dashboard** | The single-page web application described in this document |
| **Local Storage** | The browser's `localStorage` API used for all client-side data persistence |
| **Pomodoro Timer** | A countdown timer based on the Pomodoro Technique (default 25 minutes) |
| **Task** | A single to-do item that can be added, edited, completed, or deleted |
| **Quick Link** | A user-defined bookmark button that opens a saved URL in a new browser tab |
| **Light Mode** | A colour theme with a light background and dark text |
| **Dark Mode** | A colour theme with a dark background and light text |
| **Greeting** | A time-sensitive salutation displayed to the user (e.g. "Good morning") |
| **Sort Order** | The order in which tasks are displayed (e.g. by status or by creation time) |
| **MVP** | Minimum Viable Product — the required feature set for the initial release |

---

## Requirements

### Requirement 1: Greeting Widget

**User Story:** As a user, I want to see the current time, date, and a personalised greeting when I open the dashboard, so that I feel welcomed and stay oriented throughout my day.

#### Acceptance Criteria

1.1 THE Dashboard SHALL display the current time in HH:MM format, updating every second without a page reload.

1.2 THE Dashboard SHALL display the current date including the day of the week, the calendar date, the month, and the year.

1.3 WHEN the local time is between 05:00 and 11:59, THE Dashboard SHALL display the greeting "Good morning".

1.4 WHEN the local time is between 12:00 and 17:59, THE Dashboard SHALL display the greeting "Good afternoon".

1.5 WHEN the local time is between 18:00 and 20:59, THE Dashboard SHALL display the greeting "Good evening".

1.6 WHEN the local time is between 21:00 and 04:59, THE Dashboard SHALL display the greeting "Good night".

---

### Requirement 2: Focus (Pomodoro) Timer

**User Story:** As a user, I want a focus timer I can start, stop, and reset so that I can manage work sessions with the Pomodoro Technique.

#### Acceptance Criteria

2.1 THE Dashboard SHALL display a countdown timer initialised to the user-configured Pomodoro duration (default 25 minutes).

2.2 WHEN the user clicks the Start button, THE Dashboard SHALL begin counting down the timer in one-second intervals.

2.3 WHEN the user clicks the Stop button, THE Dashboard SHALL pause the countdown without resetting it.

2.4 WHEN the user clicks the Reset button, THE Dashboard SHALL reset the countdown to the currently configured duration.

2.5 WHEN the countdown reaches 00:00, THE Dashboard SHALL stop the timer automatically and notify the user (e.g. via an audio beep or a visible alert).

2.6 WHEN the user changes the Pomodoro duration setting, THE Dashboard SHALL save the new duration to Local Storage and apply it immediately to the timer display.

2.7 THE Dashboard SHALL persist the user-configured Pomodoro duration across page reloads using Local Storage.

---

### Requirement 3: To-Do List

**User Story:** As a user, I want to add, edit, complete, sort, and delete tasks in a persistent to-do list so that I can track what I need to do each day.

#### Acceptance Criteria

3.1 WHEN the user submits a non-empty task title via the add-task input, THE Dashboard SHALL append the new task to the task list and save it to Local Storage.

3.2 IF the user submits an empty or whitespace-only task title, THEN THE Dashboard SHALL NOT add a task and SHALL indicate the error to the user.

3.3 WHEN the user clicks the Edit button on a task, THE Dashboard SHALL allow the user to modify the task title inline and save the change to Local Storage on confirmation.

3.4 WHEN the user clicks the complete/checkbox control on a task, THE Dashboard SHALL toggle the task's completion status and persist the updated state to Local Storage.

3.5 WHEN the user clicks the Delete button on a task, THE Dashboard SHALL remove the task from the list and from Local Storage.

3.6 THE Dashboard SHALL load and render all saved tasks from Local Storage on page load.

3.7 WHEN the user selects the "Sort by status" option, THE Dashboard SHALL display incomplete tasks before completed tasks.

3.8 WHEN the user selects the "Sort by date added" option, THE Dashboard SHALL display tasks in chronological order of creation.

3.9 THE Dashboard SHALL persist the user's chosen sort order to Local Storage and restore it on page reload.

---

### Requirement 4: Quick Links

**User Story:** As a user, I want to save and launch my favourite websites from the dashboard with a single click so that I can navigate to them quickly.

#### Acceptance Criteria

4.1 WHEN the user provides a label and a valid URL and clicks the Save Link button, THE Dashboard SHALL add a new Quick Link button to the Quick Links section and persist the entry to Local Storage.

4.2 IF the user provides an empty label or an invalid URL, THEN THE Dashboard SHALL NOT save the link and SHALL indicate the error to the user.

4.3 WHEN the user clicks a Quick Link button, THE Dashboard SHALL open the saved URL in a new browser tab.

4.4 WHEN the user clicks the Delete button on a Quick Link, THE Dashboard SHALL remove it from the Quick Links section and from Local Storage.

4.5 THE Dashboard SHALL load and render all saved Quick Links from Local Storage on page load.

---

### Requirement 5: Light / Dark Mode

**User Story:** As a user, I want to toggle between a light and dark colour theme so that I can use the dashboard comfortably in different lighting conditions.

#### Acceptance Criteria

5.1 THE Dashboard SHALL provide a toggle control to switch between Light Mode and Dark Mode.

5.2 WHEN the user activates Dark Mode, THE Dashboard SHALL apply a dark-background, light-text colour scheme to all UI elements.

5.3 WHEN the user activates Light Mode, THE Dashboard SHALL apply a light-background, dark-text colour scheme to all UI elements.

5.4 THE Dashboard SHALL persist the user's selected theme to Local Storage and restore it on page reload.

5.5 WHEN no saved theme preference exists in Local Storage, THE Dashboard SHALL default to the user's operating-system colour-scheme preference detected via `prefers-color-scheme`.

---

### Requirement 6: Technical Constraints and Non-Functional Requirements

**User Story:** As a developer, I want the dashboard to meet defined technical and quality standards so that it is maintainable, performant, and deployable via GitHub Pages.

#### Acceptance Criteria

6.1 THE Dashboard SHALL be implemented using only HTML, CSS, and Vanilla JavaScript — no external frameworks, libraries, or build tools are permitted.

6.2 THE Dashboard SHALL store and retrieve all persistent data exclusively via the browser `localStorage` API; no backend server is required or used.

6.3 THE Dashboard SHALL function correctly in the latest stable releases of Chrome, Firefox, Edge, and Safari.

6.4 THE Dashboard SHALL be structured with exactly one CSS file located inside a `css/` directory and exactly one JavaScript file located inside a `js/` directory.

6.5 THE Dashboard SHALL load and become interactive in under 2 seconds on a standard broadband connection.

6.6 THE Dashboard SHALL update UI elements (timer tick, task toggle, theme switch) with no perceptible lag (target ≤ 100 ms response time for user interactions).

6.7 THE Dashboard SHALL present a clean, minimal interface with clear visual hierarchy and readable typography, suitable for deployment as a standalone web page or browser extension.

6.8 THE Dashboard SHALL be deployable as a static site via GitHub Pages with no server-side configuration required.
