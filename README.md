# FinSight - Personal Finance Management Dashboard

FinSight is a full-stack mini-project built for internship/training submission. It uses HTML, CSS, JavaScript, Node.js and SQLite to help users track income, expenses, budgets, savings goals, and financial insights.

## Features

- Responsive dashboard layout
- Login, sign-up, and logout flow
- Demo account: `demo@finsight.com` / `demo123`
- Accessible sidebar navigation
- Summary cards for balance, income, expenses, and savings rate
- Expense pie/donut chart
- Income vs expense monthly bar overview
- Finance card preview with current balance
- Transaction form with validation
- Searchable transaction table
- Income/expense transaction filter
- Budget progress cards with warning states
- Savings goal form and progress cards
- Smart financial insights
- Dark/light mode
- CSV export
- SQLite database storage
- REST API with hashed passwords and cookie sessions
- Hover and focus effects

## Demo Login

Use this account to explore the completed dashboard:

```txt
Email: demo@finsight.com
Password: demo123
```

The demo account includes sample transactions, goals, charts, budgets, reports, and insights so evaluators can review the full dashboard quickly. Newly created sign-up accounts start empty, which matches a more realistic finance app flow.

## Folder Structure

```txt
finsight-dashboard/
  server.js        API routes and static file server
  auth.js          password hashing and sessions
  db.js            database tables
  seed.js          demo account data
  package.json
  public/
    index.html
    css/style.css
    js/script.js
  data/            created on first run (finsight.db)
```

## API

| Method | Route | Purpose | Login needed |
| --- | --- | --- | --- |
| POST | /api/signup | Create account | No |
| POST | /api/login | Log in | No |
| POST | /api/logout | Log out | No |
| GET | /api/me | Current user | Yes |
| GET | /api/transactions | List transactions | Yes |
| POST | /api/transactions | Add transaction | Yes |
| DELETE | /api/transactions/:id | Delete transaction | Yes |
| GET | /api/goals | List goals | Yes |
| POST | /api/goals | Add goal | Yes |

## Evaluation Criteria Mapping

- Proper HTML structure: uses `header`, `nav`, `main`, `section`, `article`, `form`, `table`, and `footer`.
- Clean responsive design: uses CSS Grid, Flexbox, custom properties, and media queries.
- Accessible navigation: includes `aria-label`, visible focus states, active links, and semantic links.
- Forms, icons, hover effects: includes transaction and goal forms, Font Awesome icons, card/button/nav hover states.
- Authentication: sign-in, sign-up and logout handled by the backend, with scrypt password hashes and HttpOnly cookie sessions.
- Well-commented code: comments explain the purpose of major sections and important JavaScript behavior.
- Backend and database: Node.js REST API with a SQLite database.

## Run Locally

Needs Node.js 22.13 or newer. No packages to install.

```bash
npm start
```

Open http://127.0.0.1:5500. Do not open index.html directly or use Live Server, because the API will not be available.

## Deployment

GitHub Pages and Netlify drag-and-drop serve static files only, so they cannot run this backend. Use a host that runs Node.js (for example Render or Railway) with:

- Start command: `npm start`
- Environment variables: `HOST=0.0.0.0`, `NODE_ENV=production`
- A persistent disk, with `DB_FILE` pointing to a file on it. Without one, the database can be erased on restart or redeploy.

Before real public use, add rate limiting on login and signup.

## Presentation Description

FinSight is a personal finance management dashboard built with HTML, CSS, and JavaScript. It allows users to add transactions, view live financial summaries, track category budgets, manage savings goals, search records, export CSV data, and switch between light and dark themes. The project covers responsive layout, accessible navigation, form handling, JavaScript DOM updates, a REST API, authentication, and a SQL database.
