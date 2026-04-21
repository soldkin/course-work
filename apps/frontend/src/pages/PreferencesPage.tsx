import {
  Alert,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography
} from "@mui/material";
import { useState } from "react";
import { apiFetch } from "../api";
import { useAuth } from "../auth";
import { COLORS, SEASONS, STYLES, TYPES, labelColor, labelSeason, labelStyle, labelType } from "../catalogMeta";

export function PreferencesPage() {
  const { token } = useAuth();
  const [preferredTypes, setPreferredTypes] = useState<string[]>([]);
  const [preferredSeasons, setPreferredSeasons] = useState<string[]>([]);
  const [preferredStyles, setPreferredStyles] = useState<string[]>([]);
  const [preferredColors, setPreferredColors] = useState<string[]>([]);
  const [priceMin, setPriceMin] = useState<string>("");
  const [priceMax, setPriceMax] = useState<string>("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function save() {
    if (!token) return;
    setError(null);
    setSuccess(null);
    try {
      await apiFetch("/me/preferences", {
        method: "PUT",
        token,
        body: {
          preferredTypes,
          preferredSeasons,
          preferredStyles,
          preferredColors,
          priceMin: priceMin ? Number(priceMin) : undefined,
          priceMax: priceMax ? Number(priceMax) : undefined
        }
      });
      setSuccess("Настройки сохранены.");
    } catch (e: any) {
      setError(e?.error ?? "Ошибка");
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 720, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Предпочтения
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.8 }}>
          Необязательные настройки, которые помогут точнее подбирать товары.
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}
        {success && <Alert severity="success">{success}</Alert>}

        <FormControl fullWidth size="small">
          <InputLabel>Типы</InputLabel>
          <Select
            multiple
            label="Типы"
            value={preferredTypes}
            onChange={(e) => setPreferredTypes(e.target.value as string[])}
            renderValue={(selected) => (
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap" }}>
                {(selected as string[]).map((v) => (
                  <Chip key={v} label={labelType(v)} size="small" />
                ))}
              </Stack>
            )}
          >
            {TYPES.map((v) => (
              <MenuItem key={v} value={v}>
                {labelType(v)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel>Сезоны</InputLabel>
          <Select
            multiple
            label="Сезоны"
            value={preferredSeasons}
            onChange={(e) => setPreferredSeasons(e.target.value as string[])}
          >
            {SEASONS.map((v) => (
              <MenuItem key={v} value={v}>
                {labelSeason(v)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel>Стили</InputLabel>
          <Select
            multiple
            label="Стили"
            value={preferredStyles}
            onChange={(e) => setPreferredStyles(e.target.value as string[])}
          >
            {STYLES.map((v) => (
              <MenuItem key={v} value={v}>
                {labelStyle(v)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <FormControl fullWidth size="small">
          <InputLabel>Цвета</InputLabel>
          <Select
            multiple
            label="Цвета"
            value={preferredColors}
            onChange={(e) => setPreferredColors(e.target.value as string[])}
          >
            {COLORS.map((v) => (
              <MenuItem key={v} value={v}>
                {labelColor(v)}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
          <TextField
            size="small"
            label="Цена от"
            value={priceMin}
            onChange={(e) => setPriceMin(e.target.value)}
            inputMode="numeric"
            fullWidth
          />
          <TextField
            size="small"
            label="Цена до"
            value={priceMax}
            onChange={(e) => setPriceMax(e.target.value)}
            inputMode="numeric"
            fullWidth
          />
        </Stack>

        <Button variant="contained" onClick={save} disabled={!token}>
          Сохранить
        </Button>
      </Stack>
    </Paper>
  );
}

