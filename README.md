# FinSight - Personal Finance Management Dashboard

FinSight is a frontend mini-project built for internship/training submission. It uses semantic HTML, responsive CSS, and JavaScript to help users track income, expenses, budgets, savings goals, and financial insights.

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
- LocalStorage data persistence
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
  index.html
  css/
    style.css
  js/
    script.js
  dev-server.js
  README.md
```

## Evaluation Criteria Mapping

- Proper HTML structure: uses `header`, `nav`, `main`, `section`, `article`, `form`, `table`, and `footer`.
- Clean responsive design: uses CSS Grid, Flexbox, custom properties, and media queries.
- Accessible navigation: includes `aria-label`, visible focus states, active links, and semantic links.
- Forms, icons, hover effects: includes transaction and goal forms, Font Awesome icons, card/button/nav hover states.
- Authentication: includes sign-in, sign-up, session storage, and logout using frontend JavaScript.
- Well-commented code: comments explain the purpose of major sections and important JavaScript behavior.
- Deployment ready: static files can be deployed on GitHub Pages, Netlify, or Vercel.

## Deployment

## Local Preview

If Node.js is installed, run:

```bash
node dev-server.js
```

Then open:

```txt
http://127.0.0.1:5500
```

### GitHub Pages

1. Create a GitHub repository.
2. Upload all files.
3. Go to repository settings.
4. Open Pages.
5. Select the main branch and root folder.
6. Save and open the generated URL.

### Netlify

1. Go to Netlify.
2. Drag and drop this project folder.
3. Open the generated live link.

## Presentation Description

FinSight is a personal finance management dashboard built with HTML, CSS, and JavaScript. It allows users to add transactions, view live financial summaries, track category budgets, manage savings goals, search records, export CSV data, and switch between light and dark themes. The project focuses on responsive layout, accessible navigation, clean UI design, form handling, JavaScript DOM updates, and localStorage persistence.
