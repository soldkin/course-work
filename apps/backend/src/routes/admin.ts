import { Router } from "express";
import { z } from "zod";
import { requireAdmin } from "../auth/middleware";
import { pool } from "../db/pool";

export const adminRouter = Router();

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

