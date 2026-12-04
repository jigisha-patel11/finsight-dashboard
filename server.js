// FinSight server: serves the frontend and the REST API.
const http = require("http");
const fs = require("fs");
const path = require("path");
const db = require("./db");
const auth = require("./auth");
const seedDemoUser = require("./seed");

const PUBLIC_DIR = path.join(__dirname, "public");
const PORT = Number(process.env.PORT) || 5500;
const HOST = process.env.HOST || "127.0.0.1";
const MAX_AMOUNT = 1_000_000_000;
const CATEGORIES = ["Food", "Travel", "Shopping", "Rent", "Salary", "Other"];
const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8"
};

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

async function readJson(request) {
  if (!(request.headers["content-type"] || "").startsWith("application/json")) {
    throw new ApiError(415, "Send data as JSON.");
  }

  let raw = "";
  for await (const chunk of request) {
    raw += chunk;
    if (raw.length > 10_000) throw new ApiError(413, "Request is too large.");
  }

  try {
    const body = JSON.parse(raw);
    if (body && typeof body === "object") return body;
  } catch {
    // handled below
  }
  throw new ApiError(400, "Invalid JSON.");
}

// Validation helpers: the server never trusts what the browser sends.
function text(value, label, max = 100) {
  const clean = typeof value === "string" ? value.trim() : "";
  if (!clean || clean.length > max) throw new ApiError(400, `Please enter a valid ${label}.`);
  return clean;
}

function wholeNumber(value, label, min) {
  if (!Number.isInteger(value) || value < min || value > MAX_AMOUNT) {
    throw new ApiError(400, `Please enter a valid ${label}.`);
  }
  return value;
}

function isRealDate(value) {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}

async function handleApi(request, response, pathname) {
  const route = `${request.method} ${pathname}`;

  // ---------- Public routes ----------
  if (route === "POST /api/signup") {
    const body = await readJson(request);
    const name = text(body.name, "name", 60);
    const email = text(body.email, "email", 120).toLowerCase();
    const password = typeof body.password === "string" ? body.password : "";

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new ApiError(400, "Please enter a valid email.");
    if (password.length < 6 || password.length > 128) throw new ApiError(400, "Password must be 6 to 128 characters.");
    if (db.prepare("SELECT id FROM users WHERE email = ?").get(email)) {
      throw new ApiError(409, "An account with this email already exists.");
    }

    const id = Number(db.prepare("INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)")
      .run(name, email, auth.hashPassword(password)).lastInsertRowid);
    auth.createSession(response, id);
    return sendJson(response, 201, { user: { name, email } });
  }

  if (route === "POST /api/login") {
    const body = await readJson(request);
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "").slice(0, 128);
    const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email);

    if (!user || !auth.verifyPassword(password, user.password_hash)) {
      throw new ApiError(401, "Invalid email or password.");
    }

    auth.createSession(response, user.id);
    return sendJson(response, 200, { user: { name: user.name, email: user.email } });
  }

  if (route === "POST /api/logout") {
    auth.destroySession(request, response);
    return sendJson(response, 200, { ok: true });
  }

  // ---------- Everything below needs a logged-in user ----------
  const user = auth.getUser(request);
  if (!user) throw new ApiError(401, "Please log in.");

  if (route === "GET /api/me") {
    return sendJson(response, 200, { user: { name: user.name, email: user.email } });
  }

  if (route === "GET /api/transactions") {
    const rows = db.prepare(
      "SELECT id, title, amount, type, category, date FROM transactions WHERE user_id = ? ORDER BY id DESC"
    ).all(user.id);
    return sendJson(response, 200, rows);
  }

  if (route === "POST /api/transactions") {
    const body = await readJson(request);
    const title = text(body.title, "title");
    const amount = wholeNumber(body.amount, "amount", 1);
    const { type, category, date } = body;

    if (!["income", "expense"].includes(type)) throw new ApiError(400, "Invalid type.");
    if (!CATEGORIES.includes(category)) throw new ApiError(400, "Invalid category.");
    if (!isRealDate(date)) throw new ApiError(400, "Invalid date.");

    const id = Number(db.prepare(
      "INSERT INTO transactions (user_id, title, amount, type, category, date) VALUES (?, ?, ?, ?, ?, ?)"
    ).run(user.id, title, amount, type, category, date).lastInsertRowid);
    return sendJson(response, 201, { id, title, amount, type, category, date });
  }

  const deleteMatch = /^\/api\/transactions\/(\d+)$/.exec(pathname);
  if (request.method === "DELETE" && deleteMatch) {
    // "AND user_id = ?" stops one user from deleting another user's data.
    const result = db.prepare("DELETE FROM transactions WHERE id = ? AND user_id = ?")
      .run(Number(deleteMatch[1]), user.id);
    if (!result.changes) throw new ApiError(404, "Transaction not found.");
    return sendJson(response, 200, { ok: true });
  }

  if (route === "GET /api/goals") {
    const rows = db.prepare("SELECT id, name, target, saved FROM goals WHERE user_id = ? ORDER BY id DESC")
      .all(user.id);
    return sendJson(response, 200, rows);
  }

  if (route === "POST /api/goals") {
    const body = await readJson(request);
    const name = text(body.name, "goal name");
    const target = wholeNumber(body.target, "target", 1);
    const saved = wholeNumber(body.saved, "saved amount", 0);

    const id = Number(db.prepare("INSERT INTO goals (user_id, name, target, saved) VALUES (?, ?, ?, ?)")
      .run(user.id, name, target, saved).lastInsertRowid);
    return sendJson(response, 201, { id, name, target, saved });
  }

  throw new ApiError(404, "Not found.");
}

// Only files inside /public can be downloaded, so the database stays private.
function serveStatic(response, pathname) {
  let relative;
  try {
    relative = pathname === "/" ? "index.html" : decodeURIComponent(pathname).slice(1);
  } catch {
    throw new ApiError(400, "Bad request.");
  }
  const filePath = path.resolve(PUBLIC_DIR, relative);

  if (!filePath.startsWith(PUBLIC_DIR + path.sep)) {
    response.writeHead(403);
    return response.end("Forbidden");
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      response.writeHead(404);
      return response.end("Not found");
    }
    response.writeHead(200, { "Content-Type": TYPES[path.extname(filePath)] || "application/octet-stream" });
    response.end(data);
  });
}

seedDemoUser();

http.createServer(async (request, response) => {
  try {
    const { pathname } = new URL(request.url, "http://localhost");
    if (pathname.startsWith("/api/")) {
      await handleApi(request, response, pathname);
    } else {
      serveStatic(response, pathname);
    }
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    sendJson(response, error.status || 500, {
      error: error instanceof ApiError ? error.message : "Something went wrong."
    });
  }
}).listen(PORT, HOST, () => {
  console.log(`FinSight is running at http://${HOST}:${PORT}`);
});
