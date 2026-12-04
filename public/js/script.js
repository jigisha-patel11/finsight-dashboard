const THEME_KEY = "finsight-theme";

const budgets = [
  { category: "Food", limit: 12000, icon: "fa-utensils" },
  { category: "Travel", limit: 8000, icon: "fa-bus" },
  { category: "Shopping", limit: 10000, icon: "fa-bag-shopping" },
  { category: "Rent", limit: 25000, icon: "fa-house" }
];

const chartColors = {
  Food: "#1267d8",
  Travel: "#26b6d9",
  Shopping: "#5b5ce2",
  Rent: "#14865c",
  Salary: "#b7791f",
  Other: "#c2413f"
};

let currentUser = null;
let transactions = [];
let goals = [];

// All communication with the backend goes through this one function.
async function api(path, method = "GET", body) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body ? JSON.stringify(body) : undefined
  }).catch(() => {
    throw new Error("Cannot reach the server.");
  });
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 401 && currentUser) clearSession();
    throw new Error(data.error || "Something went wrong.");
  }

  return data;
}

// User text must be escaped before it is placed inside innerHTML.
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]
  ));
}

// Today's date as YYYY-MM-DD in the user's own timezone.
function today() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

const elements = {
  authScreen: document.querySelector("#authScreen"),
  appShell: document.querySelector("#appShell"),
  showLogin: document.querySelector("#showLogin"),
  showSignup: document.querySelector("#showSignup"),
  loginForm: document.querySelector("#loginForm"),
  signupForm: document.querySelector("#signupForm"),
  authMessage: document.querySelector("#authMessage"),
  sidebar: document.querySelector("#sidebar"),
  menuToggle: document.querySelector("#menuToggle"),
  themeToggle: document.querySelector("#themeToggle"),
  navLinks: document.querySelectorAll(".nav-link"),
  userChip: document.querySelector("#userChip"),
  logoutButton: document.querySelector("#logoutButton"),
  accountLogout: document.querySelector("#accountLogout"),
  accountName: document.querySelector("#accountName"),
  accountEmail: document.querySelector("#accountEmail"),
  balanceAmount: document.querySelector("#balanceAmount"),
  incomeAmount: document.querySelector("#incomeAmount"),
  expenseAmount: document.querySelector("#expenseAmount"),
  savingsRate: document.querySelector("#savingsRate"),
  cardBalance: document.querySelector("#cardBalance"),
  categoryChart: document.querySelector("#categoryChart"),
  expensePie: document.querySelector("#expensePie"),
  expensePieTotal: document.querySelector("#expensePieTotal"),
  pieLegend: document.querySelector("#pieLegend"),
  monthlyBars: document.querySelector("#monthlyBars"),
  insightList: document.querySelector("#insightList"),
  transactionForm: document.querySelector("#transactionForm"),
  transactionTable: document.querySelector("#transactionTable"),
  searchTransactions: document.querySelector("#searchTransactions"),
  typeFilter: document.querySelector("#typeFilter"),
  formMessage: document.querySelector("#formMessage"),
  budgetGrid: document.querySelector("#budgetGrid"),
  goalForm: document.querySelector("#goalForm"),
  goalList: document.querySelector("#goalList"),
  reportList: document.querySelector("#reportList"),
  exportCsv: document.querySelector("#exportCsv"),
  toast: document.querySelector("#toast")
};

document.querySelector("#date").value = today();
applySavedTheme();
restoreSession();

elements.showLogin.addEventListener("click", () => switchAuthTab("login"));
elements.showSignup.addEventListener("click", () => switchAuthTab("signup"));

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const { user } = await api("/login", "POST", {
      email: document.querySelector("#loginEmail").value,
      password: document.querySelector("#loginPassword").value
    });
    await signInUser(user);
  } catch (error) {
    setAuthMessage(error.message);
  }
});

elements.signupForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  try {
    const { user } = await api("/signup", "POST", {
      name: document.querySelector("#signupName").value,
      email: document.querySelector("#signupEmail").value,
      password: document.querySelector("#signupPassword").value
    });
    await signInUser(user);
  } catch (error) {
    setAuthMessage(error.message);
  }
});

elements.menuToggle.addEventListener("click", () => {
  elements.sidebar.classList.toggle("open");
});

elements.navLinks.forEach((link) => {
  link.addEventListener("click", () => {
    elements.navLinks.forEach((item) => item.classList.remove("active"));
    link.classList.add("active");
    elements.sidebar.classList.remove("open");
  });
});

elements.themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("dark");
  const isDark = document.body.classList.contains("dark");
  localStorage.setItem(THEME_KEY, isDark ? "dark" : "light");
  elements.themeToggle.innerHTML = isDark
    ? '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light Mode</span>'
    : '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Dark Mode</span>';
});

elements.transactionForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const formData = new FormData(elements.transactionForm);
  const submitButton = elements.transactionForm.querySelector('[type="submit"]');
  submitButton.disabled = true;
  elements.formMessage.textContent = "";

  try {
    const transaction = await api("/transactions", "POST", {
      title: formData.get("title"),
      amount: Number(formData.get("amount")),
      type: formData.get("type"),
      category: formData.get("category"),
      date: formData.get("date")
    });

    transactions.unshift(transaction);
    elements.transactionForm.reset();
    document.querySelector("#date").value = today();
    elements.formMessage.textContent = "Transaction added successfully.";
    showToast("Transaction added");
    renderApp();
  } catch (error) {
    showToast(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

elements.searchTransactions.addEventListener("input", renderTransactions);
elements.typeFilter.addEventListener("change", renderTransactions);
elements.logoutButton.addEventListener("click", logoutUser);
elements.accountLogout.addEventListener("click", logoutUser);

elements.goalForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  const submitButton = elements.goalForm.querySelector('[type="submit"]');
  submitButton.disabled = true;

  try {
    const goal = await api("/goals", "POST", {
      name: document.querySelector("#goalName").value,
      target: Number(document.querySelector("#goalTarget").value),
      saved: Number(document.querySelector("#goalSaved").value)
    });

    goals.unshift(goal);
    elements.goalForm.reset();
    showToast("Savings goal added");
    renderGoals();
  } catch (error) {
    showToast(error.message);
  } finally {
    submitButton.disabled = false;
  }
});

elements.exportCsv.addEventListener("click", exportTransactions);

elements.transactionTable.addEventListener("click", async (event) => {
  const deleteButton = event.target.closest("[data-delete-id]");
  if (!deleteButton) return;

  const id = Number(deleteButton.dataset.deleteId);
  deleteButton.disabled = true;

  try {
    await api(`/transactions/${id}`, "DELETE");
    transactions = transactions.filter((transaction) => transaction.id !== id);
    showToast("Transaction deleted");
    renderApp();
  } catch (error) {
    deleteButton.disabled = false;
    showToast(error.message);
  }
});

function renderApp() {
  renderSummary();
  renderCategoryChart();
  renderInsights();
  renderTransactions();
  renderBudgets();
  renderGoals();
  renderReports();
}

function renderSummary() {
  const income = getTotalByType("income");
  const expenses = getTotalByType("expense");
  const balance = income - expenses;
  const savingsRate = income > 0 ? Math.max(0, Math.round((balance / income) * 100)) : 0;

  elements.balanceAmount.textContent = formatCurrency(balance);
  elements.incomeAmount.textContent = formatCurrency(income);
  elements.expenseAmount.textContent = formatCurrency(expenses);
  elements.savingsRate.textContent = `${savingsRate}%`;
  elements.cardBalance.textContent = formatCurrency(balance);
}

function renderCategoryChart() {
  const expenseTotals = getExpenseTotalsByCategory();
  const highestAmount = Math.max(...Object.values(expenseTotals), 1);

  elements.categoryChart.innerHTML = budgets.map((budget) => {
    const amount = expenseTotals[budget.category] || 0;
    const width = Math.min((amount / highestAmount) * 100, 100);

    return `
      <div class="chart-row">
        <strong>${budget.category}</strong>
        <div class="chart-track" aria-hidden="true">
          <div class="chart-fill" style="width: ${width}%"></div>
        </div>
        <span>${formatCurrency(amount)}</span>
      </div>
    `;
  }).join("");

  renderExpensePie(expenseTotals);
  renderMonthlyBars();
}

function renderExpensePie(expenseTotals) {
  const entries = Object.entries(expenseTotals).filter((entry) => entry[1] > 0);
  const total = entries.reduce((sum, entry) => sum + entry[1], 0);

  elements.expensePieTotal.textContent = formatCurrency(total);

  if (total === 0) {
    elements.expensePie.style.background = "conic-gradient(var(--surface-soft) 0deg 360deg)";
    elements.pieLegend.innerHTML = '<p class="section-note">Add expenses to generate the pie chart.</p>';
    return;
  }

  let start = 0;
  const slices = entries.map(([category, amount]) => {
    const degrees = (amount / total) * 360;
    const end = start + degrees;
    const color = chartColors[category] || chartColors.Other;
    const slice = `${color} ${start}deg ${end}deg`;
    start = end;
    return slice;
  });

  elements.expensePie.style.background = `conic-gradient(${slices.join(", ")})`;
  elements.pieLegend.innerHTML = entries.map(([category, amount]) => {
    const percent = Math.round((amount / total) * 100);

    return `
      <div class="legend-item">
        <span class="legend-swatch" style="background: ${chartColors[category] || chartColors.Other}"></span>
        <strong>${escapeHtml(category)}</strong>
        <span>${percent}%</span>
      </div>
    `;
  }).join("");
}

function renderMonthlyBars() {
  // The last six months, ending with the current month.
  const now = new Date();
  const monthlyData = [5, 4, 3, 2, 1, 0].map((monthsAgo) => {
    const month = new Date(now.getFullYear(), now.getMonth() - monthsAgo, 1);
    const key = `${month.getFullYear()}-${String(month.getMonth() + 1).padStart(2, "0")}`;
    const monthTransactions = transactions.filter((transaction) => transaction.date.startsWith(key));

    return {
      label: month.toLocaleString("en-IN", { month: "short" }),
      income: getTotalForTransactions(monthTransactions, "income"),
      expense: getTotalForTransactions(monthTransactions, "expense")
    };
  });

  const maxAmount = Math.max(...monthlyData.flatMap((month) => [month.income, month.expense]), 1);

  elements.monthlyBars.innerHTML = monthlyData.map((month) => {
    const incomeHeight = Math.max((month.income / maxAmount) * 100, month.income ? 8 : 0);
    const expenseHeight = Math.max((month.expense / maxAmount) * 100, month.expense ? 8 : 0);

    return `
      <div class="month-group">
        <div class="month-columns" title="${month.label}: Income ${formatCurrency(month.income)}, Expense ${formatCurrency(month.expense)}">
          <span class="month-bar income-bar" style="height: ${incomeHeight}%"></span>
          <span class="month-bar expense-bar" style="height: ${expenseHeight}%"></span>
        </div>
        <span class="month-label">${month.label}</span>
      </div>
    `;
  }).join("");
}

function renderInsights() {
  const income = getTotalByType("income");
  const expenses = getTotalByType("expense");
  const expenseTotals = getExpenseTotalsByCategory();
  const highBudget = budgets.find((budget) => (expenseTotals[budget.category] || 0) / budget.limit >= 0.8);
  const biggestCategory = Object.entries(expenseTotals).sort((a, b) => b[1] - a[1])[0];

  const insights = [
    income > expenses
      ? `You are saving ${formatCurrency(income - expenses)} this month.`
      : "Expenses are higher than income. Reduce non-essential spending.",
    highBudget
      ? `${highBudget.category} spending crossed 80% of its budget.`
      : "All tracked budgets are currently under control.",
    biggestCategory
      ? `${biggestCategory[0]} is your highest expense category.`
      : "Add expenses to see category insights."
  ];

  elements.insightList.innerHTML = insights.map((text) => `
    <div class="insight">
      <i class="fa-solid fa-lightbulb" aria-hidden="true"></i>
      <p>${escapeHtml(text)}</p>
    </div>
  `).join("");
}

function renderTransactions() {
  const searchValue = elements.searchTransactions.value.toLowerCase();
  const typeValue = elements.typeFilter.value;
  const visibleTransactions = transactions.filter((transaction) => {
    const matchesSearch = transaction.title.toLowerCase().includes(searchValue)
      || transaction.category.toLowerCase().includes(searchValue)
      || transaction.type.toLowerCase().includes(searchValue);
    const matchesType = typeValue === "all" || transaction.type === typeValue;

    return matchesSearch && matchesType;
  });

  if (visibleTransactions.length === 0) {
    elements.transactionTable.innerHTML = `
      <tr>
        <td colspan="5">No transactions found.</td>
      </tr>
    `;
    return;
  }

  elements.transactionTable.innerHTML = visibleTransactions.map((transaction) => `
    <tr>
      <td><strong>${escapeHtml(transaction.title)}</strong></td>
      <td>${escapeHtml(transaction.category)}</td>
      <td>${formatDate(transaction.date)}</td>
      <td class="${transaction.type === "income" ? "amount-income" : "amount-expense"}">
        ${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}
      </td>
      <td>
        <button class="delete-button" type="button" data-delete-id="${transaction.id}" aria-label="Delete ${escapeHtml(transaction.title)}">
          <i class="fa-solid fa-trash" aria-hidden="true"></i>
        </button>
      </td>
    </tr>
  `).join("");
}

function renderBudgets() {
  const expenseTotals = getExpenseTotalsByCategory();

  elements.budgetGrid.innerHTML = budgets.map((budget) => {
    const used = expenseTotals[budget.category] || 0;
    const percent = Math.min(Math.round((used / budget.limit) * 100), 100);
    const status = percent >= 90 ? "danger" : percent >= 80 ? "warning" : "";
    const statusText = percent >= 90 ? "Critical" : percent >= 80 ? "Warning" : "Healthy";

    return `
      <article class="panel budget-card">
        <header>
          <h3><i class="fa-solid ${budget.icon}" aria-hidden="true"></i> ${budget.category}</h3>
          <span class="status-pill ${status}">${statusText}</span>
        </header>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width: ${percent}%"></div>
        </div>
        <p>${formatCurrency(used)} used of ${formatCurrency(budget.limit)} (${percent}%)</p>
      </article>
    `;
  }).join("");
}

function renderGoals() {
  if (goals.length === 0) {
    elements.goalList.innerHTML = `
      <article class="goal-card">
        <header>
          <h3>No savings goals yet</h3>
          <span class="status-pill">0%</span>
        </header>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width: 0%"></div>
        </div>
        <p>Add your first savings goal to track progress.</p>
      </article>
    `;
    return;
  }

  elements.goalList.innerHTML = goals.map((goal) => {
    const percent = Math.min(Math.round((goal.saved / goal.target) * 100), 100);

    return `
      <article class="goal-card">
        <header>
          <h3>${escapeHtml(goal.name)}</h3>
          <span class="status-pill">${percent}%</span>
        </header>
        <div class="progress-track" aria-hidden="true">
          <div class="progress-fill" style="width: ${percent}%"></div>
        </div>
        <p>${formatCurrency(goal.saved)} saved of ${formatCurrency(goal.target)}</p>
      </article>
    `;
  }).join("");
}

function renderReports() {
  const income = getTotalByType("income");
  const expenses = getTotalByType("expense");
  const transactionCount = transactions.length;
  const averageExpense = transactionCount ? expenses / Math.max(transactions.filter((item) => item.type === "expense").length, 1) : 0;

  const reports = [
    `Total income recorded: ${formatCurrency(income)}`,
    `Total expenses recorded: ${formatCurrency(expenses)}`,
    `Average expense entry: ${formatCurrency(averageExpense)}`,
    `Transactions tracked: ${transactionCount}`
  ];

  elements.reportList.innerHTML = reports.map((report) => `<li>${report}</li>`).join("");
}

function getTotalByType(type) {
  return transactions
    .filter((transaction) => transaction.type === type)
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
}

function getTotalForTransactions(items, type) {
  return items
    .filter((transaction) => transaction.type === type)
    .reduce((total, transaction) => total + Number(transaction.amount), 0);
}

function getExpenseTotalsByCategory() {
  return transactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((totals, transaction) => {
      totals[transaction.category] = (totals[transaction.category] || 0) + Number(transaction.amount);
      return totals;
    }, {});
}

function switchAuthTab(tabName) {
  const isLogin = tabName === "login";
  elements.showLogin.classList.toggle("active", isLogin);
  elements.showSignup.classList.toggle("active", !isLogin);
  elements.loginForm.classList.toggle("active", isLogin);
  elements.signupForm.classList.toggle("active", !isLogin);
  setAuthMessage("");
}

async function signInUser(user) {
  currentUser = user;
  await loadUserFinanceData();
  elements.loginForm.reset();
  elements.signupForm.reset();
  setAuthMessage("");
  syncAuthView();
  renderApp();
  showToast(`Welcome, ${currentUser.name}`);
}

// On page load, ask the server whether the login cookie is still valid.
async function restoreSession() {
  try {
    const { user } = await api("/me");
    currentUser = user;
    await loadUserFinanceData();
  } catch (error) {
    currentUser = null;
    if (error.message !== "Please log in.") setAuthMessage(error.message);
  }
  syncAuthView();
  renderApp();
}

function clearSession() {
  currentUser = null;
  transactions = [];
  goals = [];
  syncAuthView();
  renderApp();
}

async function logoutUser() {
  try {
    await api("/logout", "POST");
    clearSession();
    showToast("Logged out successfully");
  } catch (error) {
    showToast(error.message);
  }
}

function syncAuthView() {
  const isSignedIn = Boolean(currentUser);
  elements.authScreen.classList.toggle("is-hidden", isSignedIn);
  elements.appShell.classList.toggle("is-hidden", !isSignedIn);
  document.body.classList.toggle("auth-active", !isSignedIn);

  if (!isSignedIn) return;

  elements.userChip.querySelector("span").textContent = currentUser.name;
  elements.accountName.textContent = currentUser.name;
  elements.accountEmail.textContent = currentUser.email;
}

function setAuthMessage(message) {
  elements.authMessage.textContent = message;
}

async function loadUserFinanceData() {
  [transactions, goals] = await Promise.all([api("/transactions"), api("/goals")]);
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    document.body.classList.add("dark");
    elements.themeToggle.innerHTML = '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light Mode</span>';
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0
  }).format(amount);
}

function formatDate(dateValue) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  }).format(new Date(dateValue));
}

function exportTransactions() {
  if (transactions.length === 0) {
    showToast("No transactions to export");
    return;
  }

  const header = "Title,Category,Type,Date,Amount";
  const rows = transactions.map((transaction) => {
    return [
      transaction.title,
      transaction.category,
      transaction.type,
      transaction.date,
      transaction.amount
    ].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(",");
  });

  const csvContent = [header, ...rows].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "finsight-transactions.csv";
  link.click();
  URL.revokeObjectURL(url);
  showToast("CSV exported");
}

// The toast gives quick feedback without interrupting the user's workflow.
function showToast(message) {
  elements.toast.textContent = message;
  elements.toast.classList.add("show");

  window.setTimeout(() => {
    elements.toast.classList.remove("show");
  }, 2200);
}
