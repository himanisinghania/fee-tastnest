# TaskNest — Project Notes & Syllabus Mapping

> **Course**: Front End Engineering-II (`25CSE0203`) — Chitkara University (3rd Semester / 2025 Batch)  
> **Project**: TaskNest — Kanban Task Management Workspace  
> **Tech Stack**: React 18, React Router v6, JavaScript (ES6+), HTML5, CSS3, Vite, LocalStorage, Vercel

---

## 1. Syllabus Alignment Matrix (`25CSE0203` Lectures 1–90)

| Lecture Block | Syllabus Topics | How Implemented in TaskNest |
| :--- | :--- | :--- |
| **Lectures 1–6** | HTML5 structure, semantic tags, accessibility basics, CSS3 Box Model, Flexbox, CSS Grid, responsive media queries | Semantic tags (`<header>`, `<aside>`, `<main>`, `<nav>`, `<section>`, `<article>`, `<footer>`, `<form>`), ARIA attributes (`aria-label`, `aria-expanded`, `aria-hidden`, `role`), CSS variables in `:root`, Flexbox/Grid layouts, and `@media` breakpoints (`1050px`, `760px`, `390px`) in `src/styles.css`. |
| **Lectures 7–12** | JS basics (variables, functions, arrays, objects, loops), DevTools, Git/GitHub | Variables (`let`/`const`), array methods (`.map()`, `.filter()`, `.find()`, `.reduce()`, `.splice()`), object state updates, and GitHub repository workflow. |
| **Lectures 13–18** | ES6+ features, Modules (`import`/`export`), DOM events, Browser Storage, JSON, Forms | ES6 arrow functions, destructuring, spread operator (`...`), template literals, ES modules, HTML5 Drag & Drop events, `localStorage` persistence with `JSON.stringify` / `JSON.parse`. |
| **Lectures 19–24** | Controlled components, event handling, React project setup with Vite | Controlled inputs (`value` + `onChange`) in Login, Register, Task Modal, and Settings; Vite setup (`package.json`, `vite.config.js`, `index.html`). |
| **Lectures 25–30** | JSX, components, props, state, rendering lists, conditional rendering | Functional components (`Login`, `Register`, `BoardPage`, `WorkspaceExplorer`, `BrandLogo`, `HelpPage`, `AboutPage`, `SettingsPage`), `.map()` list rendering with `key`, and `&&` / ternary conditional UI. |
| **Lectures 31–36** | Hooks (`useState`, `useEffect`, `useRef`, `useMemo`, `useContext`), reusable UI, custom hooks | `useState`, `useEffect`, `useRef` (outside-click close), `useMemo` (board stats & filtered columns), `useContext` + custom `useBoard()` hook in `src/context/BoardContext.jsx`. |
| **Lectures 37–42** | React Router basics, protected routes, fallback (`*`) routes | `<BrowserRouter>`, `<Routes>`, `<Route>`, `<Navigate>`, `<Link>`, `useNavigate()`, `ProtectedRoute` wrapper, and `<Route path='*'>` fallback in `src/App.jsx`. |
| **Lectures 43–48** | Navigation layout, multi-page SPA design | Topbar tab navigation (`Workspace`, `Help Me`, `About Us`, `Settings`), collapsible mobile sidebar, and auth routes (`/login`, `/register`, `/board`). |
| **Lectures 49–54** | Context API, global vs local state architecture | `BoardContext` & `BoardProvider` managing multi-workspace state (`spaces`, `boards`, `activeSpaceId`, `activity`, `toast`) globally, paired with local component state for modals/inputs. |
| **Lectures 55–60** | Form handling & validation strategies | Login & Register validation (required fields, trimmed email, password length >= 6, confirm-password match, error banner `.form-error`) and Task modal form submission. |
| **Lectures 61–66** | UI patterns: modals, tabs, dropdowns, toast notifications, search & filter | Task Create/Details modal (`.task-modal`), topbar tabs, column options & top-right profile dropdowns, auto-clearing toast (`.toast-message`), Activity slide-over drawer, and `filterCards()` search + label filter. |
| **Lectures 79–90** | Build & deployment workflow, production config, Vercel deployment | `npm run build` (`vite build` -> `dist/`), `vercel.json` SPA rewrite configuration, and production deployment on Vercel. |

---

## 2. Project Folder Structure

```text
fee-tastnest/
├── index.html                        # Root HTML entry loading /src/main.jsx and Google Fonts (Inter)
├── package.json                      # Dependencies (react, react-dom, react-router-dom, lucide-react) & scripts
├── vite.config.js                    # Vite + @vitejs/plugin-react configuration
├── vercel.json                       # Vercel Vite build config and SPA rewrite rule
└── src/
    ├── main.jsx                      # React 18 createRoot() mount wrapped in BoardProvider
    ├── App.jsx                       # BrowserRouter, ProtectedRoute, and route definitions
    ├── data.js                       # Starter columns, sample tasks, makeId(), createEmptyBoard()
    ├── boardUtils.js                 # Pure helpers: calculateProgress() and filterCards()
    ├── styles.css                    # Complete yellow-and-grey responsive stylesheet
    ├── context/
    │   └── BoardContext.jsx          # Global workspace, board, task, column, and activity state
    ├── components/
    │   ├── BrandLogo.jsx             # Custom SVG TaskNest logo component
    │   ├── WorkspaceExplorer.jsx     # Sidebar Active Space cards + Add/Delete workspace UI
    │   └── WorkspacePages.jsx        # HelpPage, AboutPage, and SettingsPage views
    └── pages/
        ├── Login.jsx                 # Sign-in page with localStorage account verification
        ├── Register.jsx              # Account registration page with validation
        └── BoardPage.jsx             # Main Kanban board, drag-and-drop, modals, and profile menu
```

---

## 3. HTML5 Tags & Attributes Used

### Semantic HTML5 Elements
- `<header>`: Top navigation bar (`.topbar`) with page tabs, date, activity bell, and profile avatar.
- `<aside>`: Left sidebar (`.sidebar`) for navigation and workspaces, plus the slide-over Activity drawer (`.activity-drawer`).
- `<main>`: Main workspace content area (`.page-content`).
- `<nav>`: Primary topbar navigation (`.topbar-nav`).
- `<section>`: Board summary strip, toolbar, columns container, auth split panels, and info pages.
- `<article>`: Individual Kanban task cards (`.task-card`) and Help/About info cards.
- `<footer>`: Board footer hint bar (`.board-footer`).
- `<form>`, `<label>`, `<input>`, `<textarea>`, `<select>`, `<button>`, `<svg>`: Interactive forms, controls, and custom vector logo.

### Key HTML Attributes
- `draggable`: Enables native HTML5 drag-and-drop on `.task-card` elements.
- `type`: Specifies input/button behavior (`text`, `email`, `password`, `date`, `submit`, `button`).
- `required`, `placeholder`, `autoFocus`, `disabled`, `rows`: Native form UX and validation attributes.
- `aria-label`, `aria-expanded`, `aria-hidden`, `role`: Accessibility attributes for screen readers and interactive menus.
- `viewBox`, `width`, `height`, `fill`, `rx`: SVG coordinate and shape attributes in `BrandLogo.jsx`.

---

## 4. CSS3 Features & Design Tokens (`src/styles.css`)

- **CSS Custom Properties (`:root`)**:
  - Greys: `--grey-950` (`#18181b`), `--grey-900` (`#27272a`), `--grey-800` (`#3f3f46`), `--grey-600` (`#71717a`), `--grey-300` (`#d4d4d8`), `--grey-200` (`#e4e4e7`), `--grey-100` (`#f4f4f5`)
  - Yellows: `--yellow-600` (`#ca8a04`), `--yellow-500` (`#eab308`), `--yellow-400` (`#facc15`), `--yellow-200` (`#fef08a`), `--yellow-100` (`#fef9c3`), `--yellow-50` (`#fefce8`)
- **Layouts**:
  - **Flexbox**: Sidebar, topbar, summary strip, board columns, card headers/footers, and inline forms.
  - **CSS Grid**: Split authentication layout (`.auth-page`), two-column modal fields (`.two-fields`), and Help/About/Settings grids (`.info-grid`).
- **Responsive Breakpoints**: `@media (max-width: 1050px)`, `@media (max-width: 760px)` (mobile slide-out sidebar + backdrop), and `@media (max-width: 390px)`.

---

## 5. React Hooks, Router & State Details

- **`useState`**: Manages local UI state (form fields, active tab, search/filter inputs, modal state, drag state, dropdowns).
- **`useEffect`**:
  - Syncs `tasknest-workspaces` and `tasknest-activity` to `localStorage`.
  - Auto-clears toast notifications with `setTimeout` + cleanup.
  - Listens for `mousedown` outside the top-right profile menu (`profileWrapRef`) and `storage` events in `App.jsx`.
- **`useRef`**: `profileWrapRef` detects outside clicks to close the top-right profile dropdown.
- **`useMemo`**: Computes board summary statistics (`total`, `inProgress`, `completed`, `progress`), filtered columns (`visibleColumns`), formatted date, and saved other accounts list.
- **`createContext` & `useContext` (`useBoard`)**: Shares workspaces, boards, active space, columns, activity log, and CRUD/drag-drop actions across components without prop drilling.
- **React Router (`react-router-dom`)**:
  - `/login` -> `Login`
  - `/register` -> `Register`
  - `/board` -> `ProtectedRoute` -> `BoardPage`
  - `/` and `*` -> `<Navigate>` redirects based on auth state.

---

## 6. LocalStorage Keys

| Key | Purpose |
| :--- | :--- |
| `tasknest-user` | Currently signed-in user (`{ name, email }`) |
| `tasknest-accounts` | Registered user accounts (`[{ name, email, password }]`) |
| `tasknest-workspaces` | All workspace spaces, `activeSpaceId`, and per-space Kanban `boards` |
| `tasknest-activity` | Recent board activity entries (`[{ id, text, time }]`) |
| `tasknest-settings` | Workspace appearance preference (`{ surface: 'grey' \| 'warm' \| 'white' }`) |
