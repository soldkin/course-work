import { Alert, Button, Paper, Stack, TextField, Typography } from "@mui/material";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth, type User } from "../auth";

type AuthResp = { user: User; token: string };

export function LoginPage() {
  const { setAuth } = useAuth();
  const nav = useNavigate();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function submit() {
    setError(null);
    try {
      const data = await apiFetch<AuthResp>(mode === "login" ? "/auth/login" : "/auth/register", {
        method: "POST",
        body: { email, password }
      });
      setAuth({ token: data.token, user: data.user });
      nav("/catalog");
    } catch (e: any) {
      setError(e?.error ?? "Ошибка");
    }
  }

  return (
    <Paper variant="outlined" sx={{ p: 3, maxWidth: 520, mx: "auto" }}>
      <Stack spacing={2}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          {mode === "login" ? "Вход" : "Регистрация"}
        </Typography>

        {error && <Alert severity="error">{error}</Alert>}

        <TextField label="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <TextField
          label="Пароль"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          helperText={mode === "register" ? "Минимум 8 символов" : undefined}
        />

        <Button variant="contained" onClick={submit}>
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

