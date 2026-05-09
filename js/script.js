const STORAGE_KEYS = {
  transactions: "finsight-transactions",
  goals: "finsight-goals",
  theme: "finsight-theme",
  users: "finsight-users",
  currentUser: "finsight-current-user"
};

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

const sampleTransactions = [
  { id: createId(), title: "Monthly salary", amount: 65000, type: "income", category: "Salary", date: "2026-05-01" },
  { id: createId(), title: "Apartment rent", amount: 22000, type: "expense", category: "Rent", date: "2026-05-03" },
  { id: createId(), title: "Groceries", amount: 4300, type: "expense", category: "Food", date: "2026-05-05" },
  { id: createId(), title: "Metro card recharge", amount: 1500, type: "expense", category: "Travel", date: "2026-05-06" },
  { id: createId(), title: "New shirt", amount: 1800, type: "expense", category: "Shopping", date: "2026-05-07" }
];

const sampleGoals = [
  { id: createId(), name: "Emergency Fund", target: 100000, saved: 42000 },
  { id: createId(), name: "New Laptop", target: 75000, saved: 21000 }
];

let users = loadFromStorage(STORAGE_KEYS.users, [
  { name: "Demo User", email: "demo@finsight.com", password: "demo123" }
]);
let currentUser = loadFromStorage(STORAGE_KEYS.currentUser, null);
let transactions = [];
let goals = [];

if (!users.some((user) => user.email === "demo@finsight.com")) {
  users.push({ name: "Demo User", email: "demo@finsight.com", password: "demo123" });
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
}

if (currentUser) {
  loadUserFinanceData();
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

document.querySelector("#date").valueAsDate = new Date();
applySavedTheme();
syncAuthView();
renderApp();

elements.showLogin.addEventListener("click", () => switchAuthTab("login"));
elements.showSignup.addEventListener("click", () => switchAuthTab("signup"));

elements.loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document.querySelector("#loginEmail").value.trim().toLowerCase();
  const password = document.querySelector("#loginPassword").value;
  const user = users.find((item) => item.email === email && item.password === password);

  if (!user) {
    setAuthMessage("Invalid email or password.");
    return;
  }

  signInUser(user);
});

elements.signupForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#signupName").value.trim();
  const email = document.querySelector("#signupEmail").value.trim().toLowerCase();
  const password = document.querySelector("#signupPassword").value;

  if (!name || !email || password.length < 6) {
    setAuthMessage("Please complete all fields correctly.");
    return;
  }

  if (users.some((user) => user.email === email)) {
    setAuthMessage("An account with this email already exists.");
    return;
  }

  const user = { name, email, password };
  users.push(user);
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));
  saveUserFinanceData(user.email, [], []);
  signInUser(user);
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
  localStorage.setItem(STORAGE_KEYS.theme, isDark ? "dark" : "light");
  elements.themeToggle.innerHTML = isDark
    ? '<i class="fa-solid fa-sun" aria-hidden="true"></i><span>Light Mode</span>'
    : '<i class="fa-solid fa-moon" aria-hidden="true"></i><span>Dark Mode</span>';
});

elements.transactionForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(elements.transactionForm);
  const amount = Number(formData.get("amount"));
  const title = formData.get("title").trim();

  if (!title || amount <= 0) {
    showToast("Please enter a valid title and amount.");
    return;
  }

  transactions.unshift({
    id: createId(),
    title,
    amount,
    type: formData.get("type"),
    category: formData.get("category"),
    date: formData.get("date")
  });

  saveTransactions();
  elements.transactionForm.reset();
  document.querySelector("#date").valueAsDate = new Date();
  elements.formMessage.textContent = "Transaction added successfully.";
  showToast("Transaction added");
  renderApp();
});

elements.searchTransactions.addEventListener("input", renderTransactions);
elements.typeFilter.addEventListener("change", renderTransactions);
elements.logoutButton.addEventListener("click", logoutUser);
elements.accountLogout.addEventListener("click", logoutUser);

elements.goalForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.querySelector("#goalName").value.trim();
  const target = Number(document.querySelector("#goalTarget").value);
  const saved = Number(document.querySelector("#goalSaved").value);

  if (!name || target <= 0 || saved < 0) {
    showToast("Please enter valid goal details.");
    return;
  }

  goals.unshift({ id: createId(), name, target, saved });
  saveGoals();
  elements.goalForm.reset();
  showToast("Savings goal added");
  renderGoals();
});

elements.exportCsv.addEventListener("click", exportTransactions);

elements.transactionTable.addEventListener("click", (event) => {
  const deleteButton = event.target.closest("[data-delete-id]");
  if (!deleteButton) return;

  transactions = transactions.filter((transaction) => transaction.id !== deleteButton.dataset.deleteId);
  saveTransactions();
  showToast("Transaction deleted");
  renderApp();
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
        <strong>${category}</strong>
        <span>${percent}%</span>
      </div>
    `;
  }).join("");
}

function renderMonthlyBars() {
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
  const monthlyData = monthLabels.map((label, index) => {
    const monthNumber = index + 1;
    const monthTransactions = transactions.filter((transaction) => {
      return new Date(transaction.date).getMonth() + 1 === monthNumber;
    });

    return {
      label,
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
      <p>${text}</p>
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
      <td><strong>${transaction.title}</strong></td>
      <td>${transaction.category}</td>
      <td>${formatDate(transaction.date)}</td>
      <td class="${transaction.type === "income" ? "amount-income" : "amount-expense"}">
        ${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}
      </td>
      <td>
        <button class="delete-button" type="button" data-delete-id="${transaction.id}" aria-label="Delete ${transaction.title}">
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
          <h3>${goal.name}</h3>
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

function saveTransactions() {
  if (!currentUser) return;
  localStorage.setItem(getUserDataKey(currentUser.email, "transactions"), JSON.stringify(transactions));
}

function saveGoals() {
  if (!currentUser) return;
  localStorage.setItem(getUserDataKey(currentUser.email, "goals"), JSON.stringify(goals));
}

function loadFromStorage(key, fallback) {
  const storedValue = localStorage.getItem(key);
  return storedValue ? JSON.parse(storedValue) : fallback;
}

function switchAuthTab(tabName) {
  const isLogin = tabName === "login";
  elements.showLogin.classList.toggle("active", isLogin);
  elements.showSignup.classList.toggle("active", !isLogin);
  elements.loginForm.classList.toggle("active", isLogin);
  elements.signupForm.classList.toggle("active", !isLogin);
  setAuthMessage("");
}

function signInUser(user) {
  currentUser = { name: user.name, email: user.email };
  localStorage.setItem(STORAGE_KEYS.currentUser, JSON.stringify(currentUser));
  loadUserFinanceData();
  setAuthMessage("");
  syncAuthView();
  renderApp();
  showToast(`Welcome, ${currentUser.name}`);
}

function logoutUser() {
  currentUser = null;
  transactions = [];
  goals = [];
  localStorage.removeItem(STORAGE_KEYS.currentUser);
  syncAuthView();
  showToast("Logged out successfully");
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

function loadUserFinanceData() {
  if (!currentUser) {
    transactions = [];
    goals = [];
    return;
  }

  const savedTransactions = localStorage.getItem(getUserDataKey(currentUser.email, "transactions"));
  const savedGoals = localStorage.getItem(getUserDataKey(currentUser.email, "goals"));

  if (savedTransactions && savedGoals) {
    transactions = JSON.parse(savedTransactions);
    goals = JSON.parse(savedGoals);
    return;
  }

  if (isDemoUser(currentUser.email)) {
    transactions = cloneWithFreshIds(sampleTransactions);
    goals = cloneWithFreshIds(sampleGoals);
    saveTransactions();
    saveGoals();
    return;
  }

  transactions = [];
  goals = [];
  saveTransactions();
  saveGoals();
}

function saveUserFinanceData(email, nextTransactions, nextGoals) {
  localStorage.setItem(getUserDataKey(email, "transactions"), JSON.stringify(nextTransactions));
  localStorage.setItem(getUserDataKey(email, "goals"), JSON.stringify(nextGoals));
}

function getUserDataKey(email, dataType) {
  return `finsight-${email}-${dataType}`;
}

function isDemoUser(email) {
  return email === "demo@finsight.com";
}

function cloneWithFreshIds(items) {
  return items.map((item) => ({ ...item, id: createId() }));
}

function createId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function applySavedTheme() {
  const savedTheme = localStorage.getItem(STORAGE_KEYS.theme);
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
