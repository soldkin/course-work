import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { hashPassword, verifyPassword } from "../auth/password";
import { signAccessToken } from "../auth/tokens";

export const authRouter = Router();

authRouter.post("/register", async (req, res) => {
  const Body = z.object({
    email: z.string().email(),
    password: z.string().min(8)
  });

  const { email, password } = Body.parse(req.body);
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
    return res.status(201).json({ user, token });
  } catch (e: any) {
    if (String(e?.code) === "23505") return res.status(409).json({ error: "EMAIL_TAKEN" });
    throw e;
  }
});

authRouter.post("/login", async (req, res) => {
  const Body = z.object({
    email: z.string().email(),
    password: z.string().min(1)
  });
  const { email, password } = Body.parse(req.body);

  const result = await pool.query(
    `select id, email, role, password_hash from users where email = $1`,
    [email.toLowerCase()]
  );

  const row = result.rows[0] as
    | { id: string; email: string; role: "user" | "admin"; password_hash: string }
    | undefined;

  if (!row) return res.status(401).json({ error: "INVALID_CREDENTIALS" });
  const ok = await verifyPassword(password, row.password_hash);
  if (!ok) return res.status(401).json({ error: "INVALID_CREDENTIALS" });

  const token = signAccessToken({ sub: row.id, role: row.role });
  return res.json({ user: { id: row.id, email: row.email, role: row.role }, token });
});

