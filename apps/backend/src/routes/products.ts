import { Router } from "express";
import { z } from "zod";
import { pool } from "../db/pool";
import { requireAuth, type AuthedRequest } from "../auth/middleware";
import { scoreProduct } from "../recommend/score";
import { parseIntParam } from "../utils/query";

export const productsRouter = Router();

function parseCsvList(v: unknown): string[] | undefined {
  if (typeof v !== "string") return undefined;
  const items = v
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return items.length ? items : undefined;
}

productsRouter.get("/", async (req, res) => {
  const Query = z.object({
    type: z.string().optional(),
    season: z.string().optional(),
    style: z.string().optional(),
    color: z.string().optional(),
    priceMin: z.string().optional(),
    priceMax: z.string().optional(),
    page: z.string().optional(),
    limit: z.string().optional()
  });
  const q = Query.parse(req.query);

  const types = parseCsvList(q.type);
  const seasons = parseCsvList(q.season);
  const styles = parseCsvList(q.style);
  const colors = parseCsvList(q.color);
  const priceMin = parseIntParam(q.priceMin);
  const priceMax = parseIntParam(q.priceMax);
  const pageParam = parseIntParam(q.page);
  const limitParam = parseIntParam(q.limit);
  const page = Math.max(1, pageParam ?? 1);
  const limit = Math.min(50, Math.max(1, limitParam ?? 20));
  const offset = (page - 1) * limit;
  if (q.priceMin !== undefined && priceMin === undefined) {
    return res.status(400).json({ error: "INVALID_PRICE_MIN" });
  }
  if (q.priceMax !== undefined && priceMax === undefined) {
    return res.status(400).json({ error: "INVALID_PRICE_MAX" });
  }
  if (priceMin !== undefined && priceMax !== undefined && priceMin > priceMax) {
    return res.status(400).json({ error: "INVALID_PRICE_RANGE" });
  }

  const where: string[] = [];
  const params: any[] = [];

  if (types) {
    params.push(types);
    where.push(`type = any($${params.length})`);
  }
  if (seasons) {
    params.push(seasons);
    where.push(`season = any($${params.length})`);
  }
  if (styles) {
    params.push(styles);
    where.push(`style = any($${params.length})`);
  }
  if (colors) {
    params.push(colors);
    where.push(`color = any($${params.length})`);
  }
  if (priceMin !== undefined) {
    params.push(priceMin);
    where.push(`price >= $${params.length}`);
  }
  if (priceMax !== undefined) {
    params.push(priceMax);
    where.push(`price <= $${params.length}`);
  }

  params.push(limit, offset);
  const whereSql = where.length ? `where ${where.join(" and ")}` : "";

  const result = await pool.query(
    `select id, title, description, type, season, style, color, price, image_url
     from products
     ${whereSql}
     order by created_at desc
     limit $${params.length - 1} offset $${params.length}`,
    params
  );

  return res.json({ items: result.rows, page, limit });
});

productsRouter.get("/recommendations", requireAuth, async (req, res) => {
  const userId = (req as AuthedRequest).user.sub;

  const prefRes = await pool.query(
    `select preferred_types, preferred_seasons, preferred_styles, preferred_colors, price_min, price_max
     from user_preferences
     where user_id = $1`,
    [userId]
  );
  const pref = prefRes.rows[0] as
    | {
        preferred_types: string[] | null;
        preferred_seasons: string[] | null;
        preferred_styles: string[] | null;
        preferred_colors: string[] | null;
        price_min: number | null;
        price_max: number | null;
      }
    | undefined;

  const historyRes = await pool.query(
    `select p.type, p.season, p.style, p.color
     from order_items oi
     join orders o on o.id = oi.order_id
     join products p on p.id = oi.product_id
     where o.user_id = $1`,
    [userId]
  );

  const productsRes = await pool.query(
    `select id, title, description, type, season, style, color, price, image_url
     from products
     order by created_at desc
     limit 200`
  );

  const types = new Set((pref?.preferred_types ?? []) as string[]);
  const seasons = new Set((pref?.preferred_seasons ?? []) as string[]);
  const styles = new Set((pref?.preferred_styles ?? []) as string[]);
  const colors = new Set((pref?.preferred_colors ?? []) as string[]);
  for (const row of historyRes.rows as Array<{ type: string; season: string; style: string; color: string }>) {
    types.add(row.type);
    seasons.add(row.season);
    styles.add(row.style);
    colors.add(row.color);
  }

  const priceMin = pref?.price_min ?? null;
  const priceMax = pref?.price_max ?? null;

  const scored = (productsRes.rows as Array<{
    id: string;
    title: string;
    description: string;
    type: string;
    season: string;
    style: string;
    color: string;
    price: number;
    image_url: string | null;
  }>).map((p) => {
    const score = scoreProduct(
      { type: p.type, season: p.season, style: p.style, color: p.color, price: Number(p.price) },
      {
        preferredTypes: [...types],
        preferredSeasons: [...seasons],
        preferredStyles: [...styles],
        preferredColors: [...colors],
        priceMin,
        priceMax
      }
    );
    return { ...p, score };
  });

  scored.sort((a, b) => b.score - a.score || Number(b.price) - Number(a.price));

  return res.json({ items: scored.slice(0, 20) });
});

productsRouter.get("/:id", async (req, res) => {
  const Params = z.object({ id: z.string().uuid() });
  const { id } = Params.parse(req.params);

  const result = await pool.query(
    `select id, title, description, type, season, style, color, price, image_url
     from products
     where id = $1`,
    [id]
  );
  const item = result.rows[0];
  if (!item) return res.status(404).json({ error: "NOT_FOUND" });
  return res.json({ item });
});

