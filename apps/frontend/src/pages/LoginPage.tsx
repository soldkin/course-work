import { Alert, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth, type User } from "../auth";

type AuthResp = { user: User; token: string };

export function validateAuthInput(mode: "login" | "register", email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) return "Заполните email и пароль.";
  if (mode === "register" && password.length < 8) return "Пароль должен быть не короче 8 символов.";
  return null;
}

export function LoginPage() {
  const { setAuth } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    const normalizedEmail = email.trim().toLowerCase();
    const validationError = validateAuthInput(mode, email, password);
    if (validationError) {
      setError(validationError);
      return;
    }
    try {
      const data = await apiFetch<AuthResp>(mode === "login" ? "/auth/login" : "/auth/register", {
        method: "POST",
        body: { email: normalizedEmail, password }
      });
      setAuth({ token: data.token, user: data.user });
      nav("/catalog");
    } catch (e) {
      if (
        typeof e === "object" &&
        e !== null &&
        Object.prototype.hasOwnProperty.call(e, "error")
      ) {
        const err = (e as { error?: string })?.error;
        setError(typeof err === "string" && err.trim() !== "" ? err : "Ошибка");
      } else {
        setError("Ошибка");
      }
    }
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2.5, md: 4 },
        maxWidth: 520,
        mx: "auto",
        borderRadius: 2,
        background: "linear-gradient(180deg, #ffffff 0%, #faf8ff 100%)"
      }}
    >
      <Stack spacing={2}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          {mode === "login" ? "Авторизация" : "Регистрация"}
        </Typography>
        <Typography variant="body2" sx={{ opacity: 0.7 }}>
          {mode === "login"
            ? "Войдите, чтобы сохранять предпочтения и оформлять заказы."
            : "Создайте аккаунт, чтобы получать персональные рекомендации."}
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth />
        <TextField
          label="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText={mode === "register" ? "Минимум 8 символов" : undefined}
          fullWidth
        />

        <Button variant="contained" onClick={submit} size="large">
          {mode === "login" ? "Войти" : "Создать аккаунт"}
        </Button>

        <Button
          variant="text"
          onClick={() => setMode((m) => (m === "login" ? "register" : "login"))}
        >
          {mode === "login" ? "Нет аккаунта? Регистрация" : "Есть аккаунт? Войти"}
        </Button>
      </Stack>
    </Paper>
  );
}

