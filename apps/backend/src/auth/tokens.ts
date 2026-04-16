import jwt from "jsonwebtoken";
import { env } from "../env";

export type JwtUser = {
  sub: string;
  role: "user" | "admin";
};

export function signAccessToken(payload: JwtUser) {
  return jwt.sign(payload, env.JWT_SECRET, { expiresIn: "2h" });
}

export function verifyAccessToken(token: string): JwtUser {
  return jwt.verify(token, env.JWT_SECRET) as JwtUser;
}

