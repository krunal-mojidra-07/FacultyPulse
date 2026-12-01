# Faculty Anonymous Feedback & Performance Analytics System

A no-backend React + Vite app. Students submit anonymous ratings for faculty,
and everyone can view live analytics computed from `localStorage`.

## 1. Folder structure

```
faculty-feedback-system/
├── index.html
├── package.json
├── vite.config.js
├── .gitignore
└── src/
    ├── main.jsx
    ├── App.jsx / App.css
    ├── index.css                  # design tokens + shared component styles
    ├── data/
    │   └── facultyData.js         # sample faculty/department/subject data
    ├── utils/
    │   ├── storage.js             # localStorage read/write + duplicate guard
    │   ├── analytics.js           # all statistics/ranking calculations
    │   ├── seedDemoData.js        # "Load demo data" button logic
    │   ├── avatar.js              # initials + colour helper for name badges
    │   └── useCountUp.js          # KPI number count-up animation hook
    ├── components/
    │   ├── Navbar.jsx             # tabs + dark mode toggle + demo/reset actions
    │   ├── common/
    │   │   ├── Card.jsx
    │   │   ├── EmptyState.jsx
    │   │   ├── RatingInput.jsx
    │   │   └── Avatar.jsx         # initials badge used across all tables
    │   ├── FeedbackForm/
    │   │   ├── FeedbackForm.jsx
    │   │   └── FeedbackForm.css
    │   ├── Dashboard/
    │   │   ├── Dashboard.jsx / Dashboard.css
    │   │   ├── KPICard.jsx
    │   │   ├── FacultyTable.jsx
    │   │   ├── ParameterTable.jsx
    │   │   └── ComparisonCharts.jsx   # Recharts bar charts + trend chart
    │   ├── Reports/
    │   │   ├── Reports.jsx / Reports.css
    │   └── SearchFilter/
    │       ├── SearchFilter.jsx / SearchFilter.css
    │       └── FacultyComparison.jsx
```

## 2. Installation

```bash
npm install
npm run dev
```

Open the printed local URL (defaults to `http://localhost:5173`).

To build for a demo laptop with no internet: `npm run build && npm run preview`.

## 3. Code

All files above are complete and copy-pasteable in the delivered project —
no placeholders or TODOs. Every feature listed in the brief is wired to
real `localStorage` data (no fake/static UI).

### Extra polish added for the demo

- **Dark mode** — toggle (☾ / ☀) in the navbar, persisted in `localStorage`, applied via a `data-theme` attribute so every existing CSS variable just works. Charts get theme-aware colours too.
- **Print / Save as PDF** — a button on the Reports page calls `window.print()` with a dedicated print stylesheet (hides nav/buttons, shows a clean report header). No extra dependency needed.
- **One deliberate animation** — KPI numbers count up on load/update, and each tab switch does a single subtle fade-in. Both respect `prefers-reduced-motion`.
- **12 faculty across 4 departments** (up from 8) with a bigger, more varied comment pool so the sentiment-analysis bonus feature has something real to chew on.
- **Initials avatars** (deterministic colour per faculty ID, no external images/network needed) on every faculty table for a more finished look.

## 4. Who works on what file

**Developer 1 — Feedback Form + data/storage**
- `src/data/facultyData.js`
- `src/utils/storage.js`
- `src/utils/seedDemoData.js`
- `src/components/FeedbackForm/*`
- `src/components/common/RatingInput.jsx`

**Developer 2 — Dashboard + analytics + charts**
- `src/utils/analytics.js`
- `src/components/Dashboard/*`
- `src/components/Reports/*` (reuses analytics.js)

**Developer 3 — Search/filter/comparison + UI/CSS**
- `src/components/SearchFilter/*`
- `src/index.css`, `src/App.css`, `src/App.jsx`
- `src/components/Navbar.jsx`
- `src/components/common/Card.jsx`, `EmptyState.jsx`

Shared, low-risk files (touch these last, coordinate in chat before editing):
`src/App.jsx` (wires tabs together) and `src/index.css` (shared tokens).

## 5. Git branch / merge strategy

1. `main` is always demo-ready. Nobody commits to `main` directly.
2. Each developer branches from `main`:
   - `feature/feedback-form` (Dev 1)
   - `feature/dashboard-analytics` (Dev 2)
   - `feature/search-filter-ui` (Dev 3)
3. Commit early/often with small commits (`feat: add rating input`, `feat: add faculty stats calc`).
4. Because each developer mostly owns a separate folder, merge conflicts should
   be rare. The only shared file is `App.jsx` — agree on the tab wiring
   (already scaffolded in this delivery) before editing it further.
5. Merge order for a 2-hour clock:
   - Dev 1 merges first (form + data model everyone depends on).
   - Dev 2 merges second (needs `analytics.js` + faculty data in place).
   - Dev 3 merges last (styles/search touch the most files, so resolving on
     top of the other two avoids re-doing work).
6. Use pull requests only if time allows; otherwise `git pull --rebase` before
   pushing to keep history clean.

## 6. Step-by-step implementation order (2-hour budget)

| Time | Task |
|------|------|
| 0:00–0:10 | Clone repo, `npm install`, confirm `npm run dev` runs for everyone |
| 0:10–0:40 | Dev 1: feedback form + storage; Dev 2: analytics.js skeleton; Dev 3: navbar + global CSS tokens |
| 0:40–1:10 | Dev 1: duplicate-prevention + validation polish; Dev 2: Dashboard KPIs + tables; Dev 3: Search/Filter UI |
| 1:10–1:30 | Dev 2: Recharts comparison charts; Dev 3: Faculty comparison view |
| 1:30–1:50 | Reports.jsx (rankings, dept/semester summaries, bonus sentiment + trend + CSV export) |
| 1:50–2:00 | Merge, `npm run build` sanity check, run through testing checklist, rehearse demo narrative |

## 7. Final testing checklist

- [ ] `npm install && npm run dev` starts with no console errors
- [ ] Selecting a faculty auto-fills department and narrows subjects
- [ ] Selecting a subject auto-fills semester
- [ ] Submitting with missing fields shows validation errors and blocks submit
- [ ] Successful submission shows a success message and clears the form
- [ ] Refreshing the page keeps previously submitted feedback (localStorage)
- [ ] Submitting the same faculty+subject twice (same browser) is blocked with a clear message
- [ ] No student-identifying field exists anywhere in the form or storage
- [ ] Dashboard shows an empty state before any feedback exists
- [ ] "Load demo data" populates KPIs, tables, and both charts
- [ ] Faculty Requiring Improvement / Top-Rated use the 3-response threshold and fall back gracefully with a "limited data" note
- [ ] Reports page: department summary, semester summary, ranking table, sentiment overview, trend chart, and CSV download all work
- [ ] Search/filter: text search, faculty/subject/department filters, and rating-range slider all narrow results correctly
- [ ] Faculty comparison shows correct parameter-by-parameter and overall numbers for two selected faculty
- [ ] Layout is usable at desktop, tablet (~768px), and mobile (~375px) widths
- [ ] "Reset" clears all local data (with confirmation) for a clean judge demo
- [ ] Dark mode toggle switches the whole app (including charts) and persists after refresh
- [ ] "Print / Save as PDF" on the Reports page produces a clean printable page with nav/buttons hidden
- [ ] KPI numbers animate smoothly when demo data loads or the tab is revisited
