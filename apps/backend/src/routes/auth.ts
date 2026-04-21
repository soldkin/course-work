import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { hashPassword, verifyPassword } from "../auth/password";
import { signAccessToken } from "../auth/tokens";

export const authRouter = Router();
const authAttempts = new Map<string, number[]>();
const RATE_LIMIT_WINDOW_MS = 5 * 60 * 1000;
const RATE_LIMIT_MAX_ATTEMPTS = 10;

function getClientKey(req: { ip?: string; body?: unknown }) {
  const email =
    typeof req.body === "object" &&
    req.body !== null &&
    "email" in req.body &&
    typeof req.body.email === "string"
      ? req.body.email.toLowerCase()
      : "";
  return `${req.ip ?? "unknown"}:${email}`;
}

function isRateLimited(key: string, now = Date.now()) {
  const recent = (authAttempts.get(key) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  authAttempts.set(key, recent);
  return recent.length >= RATE_LIMIT_MAX_ATTEMPTS;
}

function trackAttempt(key: string, now = Date.now()) {
  const recent = (authAttempts.get(key) ?? []).filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  recent.push(now);
  authAttempts.set(key, recent);
}

function auditAuthEvent(event: "REGISTER_SUCCESS" | "REGISTER_FAIL" | "LOGIN_SUCCESS" | "LOGIN_FAIL", email: string, ip?: string) {
  console.info(
    JSON.stringify({
      event,
      email,
      ip: ip ?? "unknown",
      at: new Date().toISOString()
    })
  );
}

authRouter.post("/register", async (req, res) => {
  const Body = z.object({
    email: z.string().email(),
    password: z.string().min(8)
  });

  const { email, password } = Body.parse(req.body);
  const clientKey = getClientKey(req);
  if (isRateLimited(clientKey)) return res.status(429).json({ error: "TOO_MANY_ATTEMPTS" });
  const passwordHash = await hashPassword(password);

  try {
    const result = await pool.query(
      `insert into users (email, password_hash, role)
       values ($1, $2, 'user')
       returning id, email, role`,
      [email.toLowerCase(), passwordHash]
    );
    const user = result.rows[0] as { id: string; email: string; role: "user" | "admin" };
    const token = signAccessToken({ sub: user.id, role: user.role });
    auditAuthEvent("REGISTER_SUCCESS", user.email, req.ip);
    return res.status(201).json({ user, token });
  } catch (e: unknown) {
    trackAttempt(clientKey);
    if (typeof e === "object" && e !== null && "code" in e && String(e.code) === "23505") {
      auditAuthEvent("REGISTER_FAIL", email.toLowerCase(), req.ip);
      return res.status(409).json({ error: "EMAIL_TAKEN" });
    }
    throw e;
  }
});

authRouter.post("/login", async (req, res) => {
  const Body = z.object({
    email: z.string().email(),
    password: z.string().min(1)
  });
  const { email, password } = Body.parse(req.body);
  const clientKey = getClientKey(req);
  if (isRateLimited(clientKey)) return res.status(429).json({ error: "TOO_MANY_ATTEMPTS" });

  const result = await pool.query(
    `select id, email, role, password_hash from users where email = $1`,
    [email.toLowerCase()]
  );

  const row = result.rows[0] as
    | { id: string; email: string; role: "user" | "admin"; password_hash: string }
    | undefined;

  if (!row) {
    trackAttempt(clientKey);
    auditAuthEvent("LOGIN_FAIL", email.toLowerCase(), req.ip);
    return res.status(401).json({ error: "INVALID_CREDENTIALS" });
  }
  const ok = await verifyPassword(password, row.password_hash);
  if (!ok) {
    trackAttempt(clientKey);
    auditAuthEvent("LOGIN_FAIL", email.toLowerCase(), req.ip);
    return res.status(401).json({ error: "INVALID_CREDENTIALS" });
  }

  const token = signAccessToken({ sub: row.id, role: row.role });
  authAttempts.delete(clientKey);
  auditAuthEvent("LOGIN_SUCCESS", row.email, req.ip);
  return res.json({ user: { id: row.id, email: row.email, role: row.role }, token });
});

