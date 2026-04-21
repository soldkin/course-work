import {
  Alert,
  Box,
  Button,
  Card,
  CardActionArea,
  CardContent,
  CardMedia,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { Link as RouterLink } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../auth";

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
  score?: number;
};

const TYPES = ["tshirt", "hoodie", "coat", "dress", "sneakers"];
const SEASONS = ["summer", "winter", "demi", "all"];
const STYLES = ["casual", "classic", "street", "minimal", "sport"];
const COLORS = ["black", "white", "beige", "red", "gray"];

function toQuery(list: string[]) {
  return list.join(",");
}

export function CatalogPage() {
  const { token } = useAuth();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<string[]>([]);
  const [season, setSeason] = useState<string[]>([]);
  const [style, setStyle] = useState<string[]>([]);
  const [color, setColor] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");

  const queryPath = useMemo(() => {
    const params = new URLSearchParams();
    if (type.length) params.set("type", toQuery(type));
    if (season.length) params.set("season", toQuery(season));
    if (style.length) params.set("style", toQuery(style));
    if (color.length) params.set("color", toQuery(color));
    if (priceMin) params.set("priceMin", priceMin);
    if (priceMax) params.set("priceMax", priceMax);
    return `/products?${params.toString()}`;
  }, [type, season, style, color, priceMin, priceMax]);

  async function loadList() {
    if (priceMin && priceMax && Number(priceMin) > Number(priceMax)) {
      setError("Некорректный диапазон цены: \"от\" не может быть больше \"до\".");
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<{ items: Product[] }>(queryPath);
      setItems(data.items);
    } catch (e: any) {
      setError(e?.error ?? "Не удалось загрузить каталог");
    } finally {
      setLoading(false);
    }
  }

  async function loadRecommendations() {
    if (!token) return;
    setError(null);
    setLoading(true);
    try {
      const data = await apiFetch<{ items: Product[] }>("/products/recommendations", { token });
      setItems(data.items);
    } catch (e: any) {
      setError(e?.error ?? "Не удалось загрузить рекомендации");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadList();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryPath]);

  return (
    <Stack spacing={2}>
      <Box>
        <Typography variant="h4" sx={{ fontWeight: 800, mb: 0.5 }}>
          Каталог одежды
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          Фильтры работают через SQL, рекомендации — через простой скоринг.
        </Typography>
      </Box>

      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: { xs: "1fr", md: "320px 1fr" },
          gap: 2,
          alignItems: "start"
        }}
      >
        <Box>
          <Stack spacing={2} sx={{ p: 2, borderRadius: 2, bgcolor: "background.paper", border: "1px solid", borderColor: "divider" }}>
            {error && <Alert severity="error">{error}</Alert>}
            <FormControl fullWidth size="small">
              <InputLabel>Тип</InputLabel>
              <Select
                multiple
                label="Тип"
                value={type}
                onChange={(e) => setType(e.target.value as string[])}
                renderValue={(selected) => (
                  <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                    {(selected as string[]).map((v) => (
                      <Chip key={v} label={v} size="small" />
                    ))}
                  </Stack>
                )}
              >
                {TYPES.map((v) => (
                  <MenuItem key={v} value={v}>
                    {v}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Сезон</InputLabel>
              <Select
                multiple
                label="Сезон"
                value={season}
                onChange={(e) => setSeason(e.target.value as string[])}
              >
                {SEASONS.map((v) => (
                  <MenuItem key={v} value={v}>
                    {v}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Стиль</InputLabel>
              <Select
                multiple
                label="Стиль"
                value={style}
                onChange={(e) => setStyle(e.target.value as string[])}
              >
                {STYLES.map((v) => (
                  <MenuItem key={v} value={v}>
                    {v}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <FormControl fullWidth size="small">
              <InputLabel>Цвет</InputLabel>
              <Select
                multiple
                label="Цвет"
                value={color}
                onChange={(e) => setColor(e.target.value as string[])}
              >
                {COLORS.map((v) => (
                  <MenuItem key={v} value={v}>
                    {v}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              size="small"
              label="Цена от"
              value={priceMin}
              onChange={(e) => setPriceMin(e.target.value)}
              inputMode="numeric"
            />
            <TextField
              size="small"
              label="Цена до"
              value={priceMax}
              onChange={(e) => setPriceMax(e.target.value)}
              inputMode="numeric"
            />

            <Button variant="outlined" onClick={loadList} disabled={loading} size="large">
              Применить
            </Button>
            <Button
              variant="text"
              onClick={() => {
                setType([]);
                setSeason([]);
                setStyle([]);
                setColor([]);
                setPriceMin("");
                setPriceMax("");
                setError(null);
              }}
              disabled={loading}
            >
              Сбросить фильтры
            </Button>
            <Button
              variant="contained"
              onClick={loadRecommendations}
              disabled={!token || loading}
              size="large"
            >
              Рекомендации (скоринг)
            </Button>
          </Stack>
        </Box>

        <Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(3, 1fr)" },
              gap: 2
            }}
          >
            {items.map((p) => (
              <Card key={p.id} variant="outlined" sx={{ height: "100%", transition: "transform 0.2s ease, box-shadow 0.2s ease", "&:hover": { transform: "translateY(-4px)" } }}>
                <CardActionArea component={RouterLink} to={`/products/${p.id}`}>
                  {p.image_url ? (
                    <CardMedia component="img" height="160" image={p.image_url} alt={p.title} />
                  ) : (
                    <Box sx={{ height: 160, bgcolor: "grey.100" }} />
                  )}
                  <CardContent>
                    <Stack spacing={0.5}>
                      <Stack direction="row" sx={{ justifyContent: "space-between", gap: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                          {p.title}
                        </Typography>
                        {typeof p.score === "number" && (
                          <Chip label={`score ${p.score}`} size="small" />
                        )}
                      </Stack>
                      <Typography variant="body2" sx={{ opacity: 0.8 }}>
                        {p.price} ₽
                      </Typography>
                      <Typography variant="caption" sx={{ opacity: 0.7 }}>
                        {p.type} · {p.season} · {p.style} · {p.color}
                      </Typography>
                      <Button variant="text" sx={{ mt: 0.5, p: 0, justifyContent: "flex-start" }}>
                        Открыть карточку
                      </Button>
                    </Stack>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>

          {!items.length && (
            <Typography sx={{ mt: 2, opacity: 0.8 }}>
              {loading ? "Загрузка..." : "Ничего не найдено. Попробуйте изменить фильтры."}
            </Typography>
          )}
        </Box>
      </Box>
    </Stack>
  );
}

