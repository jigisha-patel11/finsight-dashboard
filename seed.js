// Creates the demo account with sample data (only if it does not exist yet).
const db = require("./db");
const { hashPassword } = require("./auth");

function seedDemoUser() {
  const email = "demo@finsight.com";
  if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) return;

  const userId = db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
    .run("Demo User", email, hashPassword("demo123")).lastInsertRowid;

  // Sample entries are dated in the current month.
  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

  const addTransaction = db.prepare(
    "INSERT INTO transactions (user_id, title, amount, type, category, date) VALUES (?, ?, ?, ?, ?, ?)"
  );
  [
    ["Monthly salary", 65000, "income", "Salary", "01"],
    ["Apartment rent", 22000, "expense", "Rent", "01"],
    ["Groceries", 4300, "expense", "Food", "02"],
    ["Metro card recharge", 1500, "expense", "Travel", "03"],
    ["New shirt", 1800, "expense", "Shopping", "04"]
  ].forEach(([title, amount, type, category, day]) => {
    addTransaction.run(userId, title, amount, type, category, `${month}-${day}`);
  });

  const addGoal = db.prepare("INSERT INTO goals (user_id, name, target, saved) VALUES (?, ?, ?, ?)");
  addGoal.run(userId, "Emergency Fund", 100000, 42000);
  addGoal.run(userId, "New Laptop", 75000, 21000);
}

module.exports = seedDemoUser;
