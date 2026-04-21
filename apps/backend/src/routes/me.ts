import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../auth/middleware";
import { pool } from "../db/pool";

export const meRouter = Router();

meRouter.get("/", requireAuth, async (req, res) => {
  const userId = (req as AuthedRequest).user.sub;
  const result = await pool.query(`select id, email, role from users where id = $1`, [userId]);
  const user = result.rows[0];
  return res.json({ user });
});

meRouter.put("/preferences", requireAuth, async (req, res) => {
  const userId = (req as AuthedRequest).user.sub;
  const Body = z.object({
    preferredTypes: z.array(z.string().min(1)).default([]),
    preferredSeasons: z.array(z.string().min(1)).default([]),
    preferredStyles: z.array(z.string().min(1)).default([]),
    preferredColors: z.array(z.string().min(1)).default([]),
    priceMin: z.number().int().nonnegative().optional(),
    priceMax: z.number().int().nonnegative().optional()
  });

  const p = Body.parse(req.body ?? {});
  if (
    p.priceMin !== undefined &&
    p.priceMax !== undefined &&
    p.priceMin > p.priceMax
  ) {
    return res.status(400).json({ error: "INVALID_PRICE_RANGE" });
  }

  const result = await pool.query(
    `insert into user_preferences (user_id, preferred_types, preferred_seasons, preferred_styles, preferred_colors, price_min, price_max)
     values ($1, $2, $3, $4, $5, $6, $7)
     on conflict (user_id) do update set
       preferred_types = excluded.preferred_types,
       preferred_seasons = excluded.preferred_seasons,
       preferred_styles = excluded.preferred_styles,
       preferred_colors = excluded.preferred_colors,
       price_min = excluded.price_min,
       price_max = excluded.price_max
     returning user_id, preferred_types, preferred_seasons, preferred_styles, preferred_colors, price_min, price_max`,
    [
      userId,
      p.preferredTypes,
      p.preferredSeasons,
      p.preferredStyles,
      p.preferredColors,
      p.priceMin ?? null,
      p.priceMax ?? null
    ]
  );

  return res.json({ preferences: result.rows[0] });
});

