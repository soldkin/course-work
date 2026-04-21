import { Box, Button, Card, CardContent, Chip, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export function HomePage() {
  return (
    <Stack spacing={3}>
      <Box
        sx={{
          p: { xs: 3, md: 5 },
          borderRadius: 4,
          color: "white",
          background:
            "linear-gradient(120deg, rgba(79,70,229,1) 0%, rgba(109,40,217,1) 45%, rgba(14,165,233,1) 100%)"
        }}
      >
        <Stack spacing={2} sx={{ maxWidth: 680 }}>
          <Chip
            label="Новая коллекция"
            sx={{ bgcolor: "rgba(255,255,255,0.2)", color: "white", width: "fit-content" }}
          />
          <Typography variant="h3">Подбор одежды под ваш стиль и бюджет</Typography>
          <Typography sx={{ opacity: 0.9 }}>
            Сохраняйте предпочтения, фильтруйте каталог и собирайте корзину за пару минут.
          </Typography>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
            <Button variant="contained" color="secondary" component={RouterLink} to="/catalog">
              Перейти в каталог
            </Button>
            <Button
              variant="outlined"
              component={RouterLink}
              to="/preferences"
              sx={{ color: "white", borderColor: "rgba(255,255,255,0.6)" }}
            >
              Настроить предпочтения
            </Button>
          </Stack>
        </Stack>
      </Box>

      <Box
        sx={{
          display: "grid",
          gap: 2,
          gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" }
        }}
      >
        {[
          { title: "Умные фильтры", desc: "Быстрый поиск по типу, сезону, стилю, цвету и цене." },
          { title: "Персональные рекомендации", desc: "Система скоринга показывает релевантные товары." },
          { title: "Быстрое оформление", desc: "Удобная корзина и заказ в несколько кликов." }
        ].map((item) => (
          <Card key={item.title} variant="outlined">
            <CardContent>
              <Typography variant="h6" sx={{ mb: 1 }}>
                {item.title}
              </Typography>
              <Typography variant="body2" sx={{ opacity: 0.75 }}>
                {item.desc}
              </Typography>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Stack>
  );
}

