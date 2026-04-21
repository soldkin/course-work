import { AppBar, Box, Button, Chip, Container, Stack, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink, NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth";

export function Layout() {
  const { user, logout } = useAuth();
  const navItems = [
    { to: "/catalog", label: "Каталог" },
    { to: "/cart", label: "Корзина" },
    ...(user ? [{ to: "/preferences", label: "Предпочтения" }] : []),
    ...(user?.role === "admin" ? [{ to: "/admin/orders", label: "Админ" }] : [])
  ];

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", color: "text.primary", display: "flex", flexDirection: "column" }}>
      <AppBar
        position="sticky"
        elevation={0}
        sx={{ bgcolor: "rgba(255,255,255,0.9)", backdropFilter: "blur(10px)", borderBottom: "1px solid", borderColor: "divider", color: "text.primary" }}
      >
        <Toolbar sx={{ gap: 1 }}>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{ color: "inherit", textDecoration: "none", mr: 1, fontWeight: 900 }}
          >
            OutfitFinder
          </Typography>
          <Stack direction="row" spacing={1} sx={{ display: { xs: "none", md: "flex" } }}>
            {navItems.map((item) => (
              <Button
                key={item.to}
                component={NavLink}
                to={item.to}
                color="inherit"
                sx={{
                  "&.active": {
                    bgcolor: "rgba(109, 40, 217, 0.12)",
                    color: "primary.main"
                  }
                }}
              >
                {item.label}
              </Button>
            ))}
          </Stack>

          <Box sx={{ flexGrow: 1 }} />

          {user ? (
            <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
              <Chip label={user.email} variant="outlined" size="small" />
              <Button color="inherit" onClick={logout} variant="outlined">
                Выйти
              </Button>
            </Stack>
          ) : (
            <Button color="inherit" component={RouterLink} to="/login" variant="contained">
              Войти
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container sx={{ py: { xs: 2, md: 4 }, flexGrow: 1 }}>
        <Outlet />
      </Container>
      <Box sx={{ py: 2, borderTop: "1px solid", borderColor: "divider", bgcolor: "rgba(255,255,255,0.7)" }}>
        <Container>
          <Typography variant="body2" sx={{ opacity: 0.7, textAlign: "center" }}>
            OutfitFinder - подбирайте образы быстрее с умными фильтрами
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}

