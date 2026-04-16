import { AppBar, Box, Button, Container, Toolbar, Typography } from "@mui/material";
import { Link as RouterLink, Outlet } from "react-router-dom";
import { useAuth } from "../auth";

export function Layout() {
  const { user, logout } = useAuth();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "background.default", color: "text.primary" }}>
      <AppBar position="sticky">
        <Toolbar>
          <Typography
            component={RouterLink}
            to="/"
            variant="h6"
            sx={{ color: "inherit", textDecoration: "none", mr: 2 }}
          >
            OutfitFinder
          </Typography>
          <Button color="inherit" component={RouterLink} to="/catalog">
            Каталог
          </Button>
          <Button color="inherit" component={RouterLink} to="/cart">
            Корзина
          </Button>
          {user && (
            <Button color="inherit" component={RouterLink} to="/preferences">
              Предпочтения
            </Button>
          )}
          {user?.role === "admin" && (
            <Button color="inherit" component={RouterLink} to="/admin/orders">
              Админ
            </Button>
          )}

          <Box sx={{ flexGrow: 1 }} />

          {user ? (
            <>
              <Typography variant="body2" sx={{ mr: 2, opacity: 0.9 }}>
                {user.email}
              </Typography>
              <Button color="inherit" onClick={logout}>
                Выйти
              </Button>
            </>
          ) : (
            <Button color="inherit" component={RouterLink} to="/login">
              Войти
            </Button>
          )}
        </Toolbar>
      </AppBar>

      <Container sx={{ py: 3 }}>
        <Outlet />
      </Container>
    </Box>
  );
}

