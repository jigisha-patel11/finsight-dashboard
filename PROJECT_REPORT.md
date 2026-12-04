# FinSight - Personal Finance Management Dashboard Report

## Project Overview

FinSight is a responsive personal finance management dashboard built using HTML, CSS, JavaScript, Node.js, and SQLite. The main purpose of this project is to help users manage their personal finances in a simple and visual way. Users can log in, create an account, add income and expense transactions, track budgets, monitor savings goals, view financial reports, and understand their spending through charts.

The project also includes a demo login for reviewers. The demo account contains sample data so that the dashboard does not look empty during evaluation and all features such as charts, budgets, reports, and insights can be viewed immediately. New users who sign up start with an empty dashboard, which makes the flow closer to a real-world finance application.

## Main Features

- Login, sign-up, and logout flow
- Demo account for quick project review
- User-specific transaction and goal storage in a SQLite database
- Dashboard cards for total balance, income, expenses, and savings rate
- Add and delete transactions
- Search and filter transactions
- Expense pie/donut chart
- Category-wise spending chart
- Monthly income vs expense chart
- Budget tracking with progress bars
- Savings goals with progress indicators
- Smart financial insights
- Dark and light mode
- CSV export for transactions
- Fully responsive layout for desktop, tablet, and mobile devices

## Technologies Used

- HTML5 for page structure
- CSS3 for styling, layout, responsiveness, hover effects, and dark mode
- JavaScript for calculations, charts, API calls, and interactivity
- Node.js for the backend REST API and authentication
- SQLite for the database
- Font Awesome for icons

## What I Learned

While building this project, I learned how to create a complete frontend application instead of only designing static pages. I understood how important it is to structure HTML properly using semantic tags like `header`, `nav`, `main`, `section`, `article`, `form`, and `footer`.

I also improved my CSS skills by using Flexbox, CSS Grid, media queries, custom properties, hover effects, and responsive design techniques. Making the dashboard work properly on both desktop and mobile helped me understand how real frontend projects need to adjust to different screen sizes.

In JavaScript, I learned how to handle form submissions, validate input, update the DOM dynamically, send data to a backend API, and calculate financial values such as total income, total expenses, balance, savings rate, budget usage, and category-wise spending. I also learned how to separate user data so that the demo account can have sample data while newly created accounts start empty.

## Challenges I Overcame

One challenge was making the dashboard feel realistic. At first, showing sample transactions for every user made the app look less real. I solved this by keeping sample data only for the demo account and making new sign-up accounts start with an empty dashboard.

Another challenge was making the charts without using a chart library. I used CSS and JavaScript to create the pie chart, category bars, and monthly income vs expense chart. This helped me understand how data can be transformed visually using frontend logic.

Responsive design was also an important challenge. The sidebar, cards, forms, tables, and charts had to look good on mobile screens as well as large desktop screens. I solved this using CSS Grid, Flexbox, and media queries.

Authentication was another learning point. The first version simulated login with localStorage, which is not safe. The backend now stores only salted password hashes and keeps users logged in with an HttpOnly cookie session.

## Data Storage and Calculation

Data is stored in a SQLite database with four tables: users, sessions, transactions, and goals. Every query for financial data is filtered by the logged-in user, so users cannot see or delete each other's records. The server validates all input. The theme preference is the only thing still kept in localStorage.

Financial calculations are done in the browser using JavaScript. The app filters transactions by type to calculate income and expenses, subtracts expenses from income to calculate balance, groups expenses by category for charts, and compares spending against budget limits for progress bars and alerts.

## Conclusion

FinSight helped me practice and combine many important frontend development concepts in one project. It includes structure, design, responsiveness, forms, navigation, icons, hover effects, a REST API, a database, JavaScript calculations, and dynamic UI updates. This project gave me a better understanding of how a real dashboard application is planned and built from a full-stack developer's perspective.

Overall, FinSight is not just a simple expense tracker. It is a complete personal finance dashboard designed to show practical full-stack skills in a clean, responsive, and user-friendly way.
