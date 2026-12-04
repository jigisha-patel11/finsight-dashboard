// Password hashing and cookie-based login sessions.
const crypto = require("crypto");
const db = require("./db");

const SESSION_SECONDS = 7 * 24 * 60 * 60;

// Passwords are never stored. Only a salted scrypt hash is saved.
function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  const [salt, hash] = stored.split(":");
  const attempt = crypto.scryptSync(password, salt, 64);
  return crypto.timingSafeEqual(attempt, Buffer.from(hash, "hex"));
}

const sha256 = (value) => crypto.createHash("sha256").update(value).digest("hex");

function readToken(request) {
  const match = /(?:^|;\s*)session=([a-f0-9]{64})/.exec(request.headers.cookie || "");
  return match ? match[1] : null;
}

function setCookie(response, value, maxAge) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  response.setHeader(
    "Set-Cookie",
    `session=${value}; HttpOnly; SameSite=Strict; Path=/; Max-Age=${maxAge}${secure}`
  );
}

function createSession(response, userId) {
  const token = crypto.randomBytes(32).toString("hex");
  db.prepare("DELETE FROM sessions WHERE expires_at < ?").run(Date.now());
  db.prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
    .run(sha256(token), userId, Date.now() + SESSION_SECONDS * 1000);
  setCookie(response, token, SESSION_SECONDS);
}

function destroySession(request, response) {
  const token = readToken(request);
  if (token) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(sha256(token));
  setCookie(response, "", 0);
}

// Returns the logged-in user, or undefined.
function getUser(request) {
  const token = readToken(request);
  if (!token) return undefined;

  return db.prepare(`
    SELECT users.id, users.name, users.email
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(sha256(token), Date.now());
}

module.exports = { hashPassword, verifyPassword, createSession, destroySession, getUser };
