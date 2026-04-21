import { Button, Card, CardContent, CardMedia, Stack, TextField, Typography } from "@mui/material";
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiFetch } from "../api";
import { addToCart, normalizeQuantity } from "../cart";
import { labelColor, labelSeason, labelStyle, labelType, productImageFallback } from "../catalogMeta";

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
  const [added, setAdded] = useState(false);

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
        <CardMedia
          component="img"
          height="360"
          image={item.image_url || productImageFallback(item.type)}
          alt={item.title}
        />
        <CardContent>
          <Stack spacing={1.5}>
            <Typography variant="body1" sx={{ opacity: 0.9 }}>
              {item.description}
            </Typography>
            <Typography variant="body2" sx={{ opacity: 0.8 }}>
              {labelType(item.type)} · {labelSeason(item.season)} · {labelStyle(item.style)} ·{" "}
              {labelColor(item.color)}
            </Typography>
            <Typography variant="h6" sx={{ fontWeight: 800 }}>
              {item.price} ₽
            </Typography>

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ alignItems: "center" }}>
              <TextField
                size="small"
                label="Количество"
                value={qty}
                onChange={(e) => setQty(normalizeQuantity(e.target.value))}
                inputMode="numeric"
                sx={{ width: 160 }}
              />
              <Button
                variant="contained"
                onClick={() => {
                  addToCart(item.id, normalizeQuantity(qty));
                  setAdded(true);
                  setTimeout(() => setAdded(false), 1200);
                }}
              >
                {added ? "Добавлено!" : "Добавить в корзину"}
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>
    </Stack>
  );
}

