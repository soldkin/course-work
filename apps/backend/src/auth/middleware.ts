import type { NextFunction, Request, Response } from "express";
import { verifyAccessToken, type JwtUser } from "./tokens";

export type AuthedRequest = Request & { user: JwtUser };

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const header = req.header("authorization") ?? "";
  const token = header.startsWith("Bearer ") ? header.slice("Bearer ".length) : null;
  if (!token) return res.status(401).json({ error: "UNAUTHORIZED" });

  try {
    const user = verifyAccessToken(token);
    (req as AuthedRequest).user = user;
    return next();
  } catch {
    return res.status(401).json({ error: "UNAUTHORIZED" });
  }
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    const user = (req as AuthedRequest).user;
    if (user.role !== "admin") return res.status(403).json({ error: "FORBIDDEN" });
    return next();
  });
}

