import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../auth/middleware";
import { pool } from "../db/pool";

export const adminRouter = Router();

adminRouter.get("/dashboard", requireAdmin, async (_req, res) => {
  const [usersRes, productsRes, ordersRes, revenueRes] = await Promise.all([
    pool.query(`select count(*)::int as total from users`),
    pool.query(`select count(*)::int as total from products`),
    pool.query(`select count(*)::int as total from orders`),
    pool.query(
      `select coalesce(sum(total_price), 0)::int as total
       from orders
       where status in ('PAID', 'SENT', 'DONE')`
    )
  ]);

  return res.json({
    stats: {
      users: usersRes.rows[0]?.total ?? 0,
      products: productsRes.rows[0]?.total ?? 0,
      orders: ordersRes.rows[0]?.total ?? 0,
      paidRevenue: revenueRes.rows[0]?.total ?? 0
    }
  });
});

adminRouter.get("/orders", requireAdmin, async (_req, res) => {
  const result = await pool.query(
    `select o.id, o.status, o.total_price, o.created_at, u.email as user_email
     from orders o
     join users u on u.id = o.user_id
     order by o.created_at desc`
  );
  return res.json({ items: result.rows });
});

adminRouter.get("/orders/:id", requireAdmin, async (req, res) => {
  const Params = z.object({ id: z.string().uuid() });
  const { id } = Params.parse(req.params);

  const orderRes = await pool.query(
    `select o.id, o.status, o.total_price, o.created_at, u.email as user_email
     from orders o
     join users u on u.id = o.user_id
     where o.id = $1`,
    [id]
  );
  const order = orderRes.rows[0];
  if (!order) return res.status(404).json({ error: "NOT_FOUND" });

  const itemsRes = await pool.query(
    `select oi.product_id, p.title, oi.quantity, oi.price_at_time
     from order_items oi
     join products p on p.id = oi.product_id
     where oi.order_id = $1`,
    [id]
  );

  return res.json({ order, items: itemsRes.rows });
});

adminRouter.patch("/orders/:id/status", requireAdmin, async (req, res) => {
  const Params = z.object({ id: z.string().uuid() });
  const Body = z.object({ status: z.enum(["NEW", "PAID", "SENT", "DONE", "CANCELLED"]) });
  const { id } = Params.parse(req.params);
  const { status } = Body.parse(req.body);

  const result = await pool.query(
    `update orders set status = $2 where id = $1 returning id, status`,
    [id, status]
  );
  const row = result.rows[0];
  if (!row) return res.status(404).json({ error: "NOT_FOUND" });
  return res.json({ order: row });
});

adminRouter.get("/products", requireAdmin, async (_req, res) => {
  const result = await pool.query(
    `select id, title, description, type, season, style, color, price, image_url, created_at
     from products
     order by created_at desc`
  );
  return res.json({ items: result.rows });
});

adminRouter.post("/products", requireAdmin, async (req, res) => {
  const Body = z.object({
    title: z.string().min(2),
    description: z.string().min(2).default(""),
    type: z.string().min(1),
    season: z.string().min(1),
    style: z.string().min(1),
    color: z.string().min(1),
    price: z.number().int().positive(),
    image_url: z.string().url().optional().nullable()
  });
  const data = Body.parse(req.body);
  const result = await pool.query(
    `insert into products (title, description, type, season, style, color, price, image_url)
     values ($1, $2, $3, $4, $5, $6, $7, $8)
     returning id, title, description, type, season, style, color, price, image_url, created_at`,
    [
      data.title,
      data.description,
      data.type,
      data.season,
      data.style,
      data.color,
      data.price,
      data.image_url ?? null
    ]
  );
  return res.status(201).json({ item: result.rows[0] });
});

adminRouter.put("/products/:id", requireAdmin, async (req, res) => {
  const Params = z.object({ id: z.string().uuid() });
  const Body = z.object({
    title: z.string().min(2),
    description: z.string().min(2).default(""),
    type: z.string().min(1),
    season: z.string().min(1),
    style: z.string().min(1),
    color: z.string().min(1),
    price: z.number().int().positive(),
    image_url: z.string().url().optional().nullable()
  });
  const { id } = Params.parse(req.params);
  const data = Body.parse(req.body);
  const result = await pool.query(
    `update products
     set title = $2,
         description = $3,
         type = $4,
         season = $5,
         style = $6,
         color = $7,
         price = $8,
         image_url = $9
     where id = $1
     returning id, title, description, type, season, style, color, price, image_url, created_at`,
    [
      id,
      data.title,
      data.description,
      data.type,
      data.season,
      data.style,
      data.color,
      data.price,
      data.image_url ?? null
    ]
  );
  if (!result.rows[0]) return res.status(404).json({ error: "NOT_FOUND" });
  return res.json({ item: result.rows[0] });
});

adminRouter.delete("/products/:id", requireAdmin, async (req, res) => {
  const Params = z.object({ id: z.string().uuid() });
  const { id } = Params.parse(req.params);
  const result = await pool.query(`delete from products where id = $1 returning id`, [id]);
  if (!result.rows[0]) return res.status(404).json({ error: "NOT_FOUND" });
  return res.status(204).send();
});

