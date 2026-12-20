import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { randomBytes, randomUUID, scrypt, timingSafeEqual, createHash } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const digest = value => createHash("sha256").update(value).digest("hex");
const ttl = 8 * 60 * 60;
const validToken = value => typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
const schema = `
CREATE TABLE IF NOT EXISTS users (
 id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL,
 salt TEXT NOT NULL, password_hash TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
 token_hash TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 expires_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
CREATE TABLE IF NOT EXISTS attempts (key TEXT PRIMARY KEY, count INTEGER NOT NULL, expires_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS activity (
 id INTEGER PRIMARY KEY, user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 event TEXT NOT NULL, occurred_at INTEGER NOT NULL
);
`;
export function openAuth(directory = process.env.APP_DATA_DIR || "./data") {
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const db = new DatabaseSync(resolve(directory, "accounts.sqlite"));
  db.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
  db.exec(schema);
  return db;
}
const db = () => globalThis.__accountsDb ??= openAuth();
const now = () => Math.floor(Date.now()/1000);
function fail(message, status=400) { throw Object.assign(new Error(message), { status }); }
function normalize(input) {
  if (typeof input !== "string") fail("Enter a valid email.");
  const email = input.trim().toLowerCase();
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter a valid email.");
  return email;
}
function password(value) {
  if (typeof value !== "string" || value.length < 12 || value.length > 128) fail("Use 12–128 characters for your password.");
  return value;
}
function name(value) {
  if (typeof value !== "string" || !value.trim() || value.trim().length > 80) fail("Enter a name (1–80 characters).");
  return value.trim();
}
async function hash(p, salt) {
  return Buffer.from(await derive(p, Buffer.from(salt,"hex"), 64, {N: 32768, r: 8, p: 1, maxmem: 64*1024*1024}));
}
function event(user, action) { db().prepare("INSERT INTO activity(user_id,event,occurred_at) VALUES(?,?,?)").run(user,action,now()); }
function rate(key, limit, seconds) {
  const d = db(), stamp = now();
  d.prepare("DELETE FROM attempts WHERE expires_at<=?").run(stamp);
  const row = d.prepare("INSERT INTO attempts VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count").get(key,stamp+seconds);
  if(row.count>limit) fail("Too many attempts. Try again later.",429);
}
function session(user) {
  const token = randomBytes(32).toString("hex"), d=db();
  d.prepare("DELETE FROM sessions WHERE expires_at<=?").run(now());
  d.prepare("INSERT INTO sessions VALUES(?,?,?)").run(digest(token),user,now()+ttl);
  return token;
}
export function current(token) {
  if (!validToken(token)) return null;
  return db().prepare("SELECT u.id,u.name,u.email,u.created_at FROM users u JOIN sessions s ON s.user_id=u.id WHERE s.token_hash=? AND s.expires_at>?").get(digest(token),now()) || null;
}
export async function register(data) {
  const email=normalize(data.email), fullName=name(data.name), p=password(data.password);
  rate("register",30,600); rate("register:"+email,5,600);
  const salt=randomBytes(16).toString("hex"), id=randomUUID();
  const h=await hash(p,salt);
  try { db().prepare("INSERT INTO users VALUES(?,?,?,?,?,?)").run(id,email,fullName,salt,h.toString("hex"),now()); }
  catch(e){ if(String(e.message).includes("UNIQUE")) fail("Cannot create account with this email.",409); throw e; }
  event(id,"Account created");
  return session(id);
}
export async function login(data) {
  const email=normalize(data.email), p=typeof data.password==="string" && data.password.length<=128 ? data.password : "";
  rate("login",120,600); rate("login:"+email,8,600);
  const user=db().prepare("SELECT * FROM users WHERE email=?").get(email);
  const candidate=await hash(p,user?.salt || "00000000000000000000000000000000");
  if (!user || !timingSafeEqual(candidate,Buffer.from(user.password_hash,"hex"))) fail("Invalid email or password.",401);
  event(user.id,"Signed in");
  return session(user.id);
}
export function logout(token) {
  if (!validToken(token)) return;
  const user=current(token);
  if(user) event(user.id,"Signed out");
  db().prepare("DELETE FROM sessions WHERE token_hash=?").run(digest(token));
}
export function activity(token) {
  const user=current(token);
  if(!user) fail("Sign in required.",401);
  return db().prepare("SELECT event,occurred_at FROM activity WHERE user_id=? ORDER BY id DESC LIMIT 20").all(user.id);
}
export function profile(token, data) {
  const user=current(token);
  if(!user) fail("Sign in required.",401);
  db().prepare("UPDATE users SET name=? WHERE id=?").run(name(data.name),user.id);
  event(user.id,"Profile updated");
  return current(token);
}
export async function changePassword(token,data) {
  const user=current(token);
  if(!user) fail("Sign in required.",401);
  rate("password:"+user.id,5,600);
  const row=db().prepare("SELECT salt,password_hash FROM users WHERE id=?").get(user.id);
  const p=typeof data.currentPassword==="string" && data.currentPassword.length<=128 ? data.currentPassword : "";
  if(!timingSafeEqual(await hash(p,row.salt),Buffer.from(row.password_hash,"hex"))) fail("Invalid current password.",401);
  const next=password(data.password), salt=randomBytes(16).toString("hex"), h=await hash(next,salt);
  db().prepare("UPDATE users SET salt=?,password_hash=? WHERE id=?").run(salt,h.toString("hex"),user.id);
  db().prepare("DELETE FROM sessions WHERE user_id=? AND token_hash<>?").run(user.id,digest(token));
  event(user.id,"Password changed");
}
export { schema, ttl };
