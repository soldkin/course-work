import { Box, Button, Card, CardContent, CardMedia, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../api";
import { addToCart } from "../cart";

type Product = {
  id: string;
  title: string;
  description: string;
  type: string;
  season: string;
  style: string;
  color: string;
  price: number;
  image_url?: string | null;
};

export function ProductPage() {
  const { id } = useParams();
  const [item, setItem] = useState<Product | null>(null);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    if (!id) return;
    void (async () => {
      const data = await apiFetch<{ item: Product }>(`/products/${id}`);
      setItem(data.item);
    })();
  }, [id]);

  if (!item) return <Typography>Загрузка...</Typography>;

  return (
    <Stack spacing={2}>
      <Typography variant="h4" sx={{ fontWeight: 800 }}>
        {item.title}
      </Typography>

      <Card variant="outlined">
        {item.image_url ? (
          <CardMedia component="img" height="320" image={item.image_url} alt={item.title} />
        ) : (
          <Box sx={{ height: 320, bgcolor: "grey.100" }} />
        )}
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              {item.description}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {item.type} · {item.season} · {item.style} · {item.color}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {item.price} ₽
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ alignItems: "center" }}>
              <TextField
                size="small"
                label="Количество"
                value={qty}
                onChange={(e) => setQty(Math.max(1, Number(e.target.value || 1)))}
                inputMode="numeric"
                sx={{ width: 160 }}
              />
              <Button
                variant="contained"
                onClick={() => {
                  addToCart(item.id, qty);
                }}
              >
                Добавить в корзину
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

