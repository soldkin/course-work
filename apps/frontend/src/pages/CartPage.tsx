import {
  Alert,
  Button,
  Divider,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import DeleteIcon from "@mui/icons-material/Delete";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";
import { clearCart, loadCart, removeFromCart, saveCart, type CartItem } from "../cart";
import { useAuth } from "../auth";

type Product = { id: string; title: string; price: number };

export function CartPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<CartItem[]>(loadCart());
  const [products, setProducts] = useState<Map<string, Product>>(new Map());
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    saveCart(items);
  }, [items]);

  useEffect(() => {
    void (async () => {
      const map = new Map<string, Product>();
      for (const it of items) {
        const data = await apiFetch<{ item: Product }>(`/products/${it.productId}`);
        map.set(it.productId, data.item);
      }
      setProducts(map);
    })();
  }, [items]);

  const total = useMemo(() => {
    return items.reduce((sum, it) => sum + (products.get(it.productId)?.price ?? 0) * it.quantity, 0);
  }, [items, products]);

  async function checkout() {
    setError(null);
    setSuccess(null);
    if (!token) {
      setError("Чтобы оформить заказ — нужно войти.");
      return;
    }
    try {
      const body = { items: items.map((i) => ({ productId: i.productId, quantity: i.quantity })) };
      await apiFetch("/orders", { method: "POST", body, token });
      clearCart();
      setItems([]);
      setProducts(new Map());
      setSuccess("Заказ создан.");
    } catch (e: any) {
      setError(e?.error ?? "Ошибка оформления заказа");
    }
  }

  if (!items.length) return <Typography>Корзина пустая.</Typography>;

  return (
    <Stack spacing={2}>
      <Typography variant="h4" sx={{ fontWeight: 800 }}>
        Корзина
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}

      <List>
        {items.map((it) => {
          const p = products.get(it.productId);
          return (
            <div key={it.productId}>
              <ListItem
                secondaryAction={
                  <IconButton
                    edge="end"
                    onClick={() => setItems(removeFromCart(it.productId))}
                    aria-label="delete"
                  >
                    <DeleteIcon />
                  </IconButton>
                }
              >
                <ListItemText
                  primary={p ? p.title : it.productId}
                  secondary={p ? `${p.price} ₽` : "Загрузка..."}
                />

                <TextField
                  size="small"
                  label="Кол-во"
                  value={it.quantity}
                  onChange={(e) => {
                    const q = Math.max(1, Number(e.target.value || 1));
                    setItems((prev) =>
                      prev.map((x) => (x.productId === it.productId ? { ...x, quantity: q } : x))
                    );
                  }}
                  inputMode="numeric"
                  sx={{ width: 120 }}
                />
              </ListItem>
              <Divider />
            </div>
          );
        })}
      </List>

      <Typography sx={{ fontWeight: 800 }}>Итого: {total} ₽</Typography>

      <Button variant="contained" onClick={checkout}>
        Оформить заказ
      </Button>
    </Stack>
  );
}

