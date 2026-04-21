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
import { Link as RouterLink } from "react-router-dom";
import { apiFetch } from "../api";
import {
  clearCart,
  loadCart,
  normalizeQuantity,
  removeFromCart,
  saveCart,
  type CartItem
} from "../cart";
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
      if (!items.length) {
        setProducts(new Map());
        return;
      }
      try {
        const rows = await Promise.all(
          items.map(async (it) => {
            const data = await apiFetch<{ item: Product }>(`/products/${it.productId}`);
            return [it.productId, data.item] as const;
          })
        );
        setProducts(new Map(rows));
      } catch {
        setError("Не удалось загрузить часть товаров в корзине.");
      }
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
      const body = {
        items: items.map((i) => ({
          productId: i.productId,
          quantity: normalizeQuantity(i.quantity)
        }))
      };
      await apiFetch("/orders", { method: "POST", body, token });
      clearCart();
      setItems([]);
      setProducts(new Map());
      setSuccess("Заказ создан.");
    } catch (e: unknown) {
      const message =
        typeof e === "object" && e !== null && "error" in e && typeof e.error === "string"
          ? e.error
          : "Ошибка оформления заказа";
      setError(message);
    }
  }

  if (!items.length) {
    return (
      <Stack spacing={1}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Корзина
        </Typography>
        <Typography sx={{ opacity: 0.75 }}>Корзина пока пустая. Добавьте товары из каталога.</Typography>
        <Button variant="contained" component={RouterLink} to="/catalog" sx={{ width: "fit-content" }}>
          Перейти в каталог
        </Button>
      </Stack>
    );
  }

  return (
    <Stack spacing={2.5}>
      <Typography variant="h4" sx={{ fontWeight: 800 }}>
        Корзина
      </Typography>

      {error && <Alert severity="error">{error}</Alert>}
      {success && <Alert severity="success">{success}</Alert>}

      <List sx={{ bgcolor: "background.paper", borderRadius: 4, border: "1px solid", borderColor: "divider", p: 0 }}>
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
                    const q = normalizeQuantity(e.target.value);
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

      <Typography variant="h6" sx={{ fontWeight: 800 }}>
        Итого: {total} ₽
      </Typography>

      <Button variant="contained" onClick={checkout} size="large">
        Оформить заказ
      </Button>
    </Stack>
  );
}

