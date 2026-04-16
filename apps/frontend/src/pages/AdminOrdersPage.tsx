import {
  Alert,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Typography
} from "@mui/material";
import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import { useAuth } from "../auth";

type AdminOrder = {
  id: string;
  status: string;
  total_price: number;
  created_at: string;
  user_email: string;
};

export function AdminOrdersPage() {
  const { token, user } = useAuth();
  const [items, setItems] = useState<AdminOrder[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    void (async () => {
      try {
        const data = await apiFetch<{ items: AdminOrder[] }>("/admin/orders", { token });
        setItems(data.items);
      } catch (e: any) {
        setError(e?.error ?? "Ошибка");
      }
    })();
  }, [token]);

  if (!user || user.role !== "admin") return <Alert severity="warning">Нужна роль admin.</Alert>;

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Заказы (админ)
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}

        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>ID</TableCell>
              <TableCell>Пользователь</TableCell>
              <TableCell>Статус</TableCell>
              <TableCell align="right">Сумма</TableCell>
              <TableCell>Дата</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {items.map((o) => (
              <TableRow key={o.id}>
                <TableCell sx={{ fontFamily: "monospace" }}>{o.id.slice(0, 8)}…</TableCell>
                <TableCell>{o.user_email}</TableCell>
                <TableCell>{o.status}</TableCell>
                <TableCell align="right">{o.total_price} ₽</TableCell>
                <TableCell>{new Date(o.created_at).toLocaleString()}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Stack>
    </Paper>
  );
}

