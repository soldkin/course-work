import { Router } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "../auth/middleware";
import { pool } from "../db/pool";

export const ordersRouter = Router();

ordersRouter.get("/", requireAuth, async (req, res) => {
  const userId = (req as AuthedRequest).user.sub;

  const ordersRes = await pool.query(
    `select id, status, total_price, created_at
     from orders
     where user_id = $1
     order by created_at desc`,
    [userId]
  );

  return res.json({ items: ordersRes.rows });
});

ordersRouter.post("/", requireAuth, async (req, res) => {
  const userId = (req as AuthedRequest).user.sub;

  const Body = z.object({
    items: z
      .array(
        z.object({
          productId: z.string().uuid(),
          quantity: z.number().int().positive().max(99)
        })
      )
      .min(1)
  });

  const { items } = Body.parse(req.body);
  const mergedItems = new Map<string, number>();
  for (const item of items) {
    mergedItems.set(item.productId, (mergedItems.get(item.productId) ?? 0) + item.quantity);
  }
  const normalizedItems = [...mergedItems.entries()].map(([productId, quantity]) => ({
    productId,
    quantity: Math.min(99, quantity)
  }));

  const client = await pool.connect();
  try {
    await client.query("begin");

    const ids = normalizedItems.map((i) => i.productId);
    const productsRes = await client.query(
      `select id, price from products where id = any($1::uuid[])`,
      [ids]
    );

    const priceById = new Map<string, number>(
      (productsRes.rows as Array<{ id: string; price: number }>).map((r) => [
        String(r.id),
        Number(r.price)
      ])
    );

    for (const it of normalizedItems) {
      if (!priceById.has(it.productId)) {
        await client.query("rollback");
        return res.status(400).json({ error: "INVALID_PRODUCT", productId: it.productId });
      }
    }

    const total = normalizedItems.reduce(
      (sum, it) => sum + priceById.get(it.productId)! * it.quantity,
      0
    );

    const orderRes = await client.query(
      `insert into orders (user_id, status, total_price)
       values ($1, 'NEW', $2)
       returning id, status, total_price, created_at`,
      [userId, total]
    );
    const order = orderRes.rows[0] as { id: string };

    for (const it of normalizedItems) {
      const priceAtTime = priceById.get(it.productId)!;
      await client.query(
        `insert into order_items (order_id, product_id, quantity, price_at_time)
         values ($1, $2, $3, $4)`,
        [order.id, it.productId, it.quantity, priceAtTime]
      );
    }

    await client.query("commit");
    return res.status(201).json({ order: orderRes.rows[0] });
  } catch (e) {
    await client.query("rollback");
    throw e;
  } finally {
    client.release();
  }
});

