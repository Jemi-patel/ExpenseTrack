# ExpenseTrack – Web Frontend

A responsive React + Vite starter frontend for a personal expense and budget management application.

## Requirements
- Node.js 18+ (recommended)
- npm

## Run locally
```bash
npm install
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## Production build
```bash
npm run build
npm run preview
```

## Included pages
- Dashboard
- Transactions
- Budgets
- Categories
- Reports
- Savings Goals
- Settings

## Notes
- This first version uses sample data and browser-side state.
- Add/edit/delete transactions work in this demo session; data resets on refresh.
- Authentication, API integration and MySQL persistence will be added in the backend phase.

## Styles
Each page and component has a matching stylesheet in `src/styles` (for example, `Dashboard.jsx` imports `dashboard.css`). Shared visual rules are centralized in `common.css`, with global base styles in `global.css`.
