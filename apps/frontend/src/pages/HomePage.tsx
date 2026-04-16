import { Button, Stack, Typography } from "@mui/material";
import { Link as RouterLink } from "react-router-dom";

export function HomePage() {
  return (
    <Stack spacing={2} sx={{ py: 6, textAlign: "center" }}>
      <Typography variant="h3" sx={{ fontWeight: 900 }}>
        Подбор одежды
      </Typography>
      <Typography sx={{ opacity: 0.8 }}>
        Каталог + фильтры + простой скоринг рекомендаций.
      </Typography>
      <Button variant="contained" component={RouterLink} to="/catalog" sx={{ mx: "auto" }}>
        Открыть каталог
      </Button>
    </Stack>
  );
}

