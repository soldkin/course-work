import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TablePagination,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography
} from "@mui/material";
import { useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api";
import { useAuth } from "../auth";
import {
  COLORS,
  SEASONS,
  STYLES,
  TYPES,
  labelColor,
  labelSeason,
  labelStyle,
  labelType,
  productImageFallback
} from "../catalogMeta";

type AdminOrder = {
  id: string;
  status: string;
  total_price: number;
  created_at: string;
  user_email: string;
};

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

const ORDER_STATUSES = ["NEW", "PAID", "SENT", "DONE", "CANCELLED"] as const;
const STATUS_LABELS: Record<string, string> = {
  NEW: "Новый",
  PAID: "Оплачен",
  SENT: "Отправлен",
  DONE: "Завершен",
  CANCELLED: "Отменен"
};

type DashboardStats = {
  users: number;
  products: number;
  orders: number;
  paidRevenue: number;
};

function statusColor(status: string): "default" | "success" | "warning" | "error" | "info" {
  if (status === "DONE") return "success";
  if (status === "PAID") return "info";
  if (status === "SENT") return "warning";
  if (status === "CANCELLED") return "error";
  return "default";
}

export function AdminOrdersPage() {
  const { token, user } = useAuth();
  const [tab, setTab] = useState<"orders" | "products">("orders");
  const [items, setItems] = useState<AdminOrder[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [orderQuery, setOrderQuery] = useState("");
  const [productQuery, setProductQuery] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>("ALL");
  const [orderSort, setOrderSort] = useState<"date_desc" | "date_asc" | "sum_desc" | "sum_asc">(
    "date_desc"
  );
  const [productSort, setProductSort] = useState<"title_asc" | "title_desc" | "price_desc" | "price_asc">(
    "title_asc"
  );
  const [ordersPage, setOrdersPage] = useState(0);
  const [productsPage, setProductsPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  async function loadOrders() {
    if (!token) return;
    const data = await apiFetch<{ items: AdminOrder[] }>("/admin/orders", { token });
    setItems(data.items);
  }

  async function loadProducts() {
    if (!token) return;
    const data = await apiFetch<{ items: Product[] }>("/admin/products", { token });
    setProducts(data.items);
  }

  async function loadStats() {
    if (!token) return;
    const data = await apiFetch<{ stats: DashboardStats }>("/admin/dashboard", { token });
    setStats(data.stats);
  }

  async function refresh() {
    if (!token) return;
    setError(null);
    try {
      await Promise.all([loadOrders(), loadProducts(), loadStats()]);
    } catch (e: unknown) {
      const message =
        typeof e === "object" && e !== null && "error" in e && typeof e.error === "string"
          ? e.error
          : "Ошибка";
      setError(message);
    }
  }

  useEffect(() => {
    void refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  if (!user || user.role !== "admin") return <Alert severity="warning">Нужна роль admin.</Alert>;

  async function updateOrderStatus(id: string, status: string) {
    if (!token) return;
    try {
      await apiFetch(`/admin/orders/${id}/status`, { method: "PATCH", token, body: { status } });
      await loadOrders();
    } catch (e: unknown) {
      const message =
        typeof e === "object" && e !== null && "error" in e && typeof e.error === "string"
          ? e.error
          : "Ошибка";
      setError(message);
    }
  }

  async function removeProduct(id: string) {
    if (!token) return;
    try {
      await apiFetch(`/admin/products/${id}`, { method: "DELETE", token });
      await loadProducts();
      await loadStats();
    } catch (e: unknown) {
      const message =
        typeof e === "object" && e !== null && "error" in e && typeof e.error === "string"
          ? e.error
          : "Ошибка";
      setError(message);
    }
  }

  async function saveProduct(formData: FormData) {
    if (!token) return;
    const body = {
      title: String(formData.get("title") || ""),
      description: String(formData.get("description") || ""),
      type: String(formData.get("type") || ""),
      season: String(formData.get("season") || ""),
      style: String(formData.get("style") || ""),
      color: String(formData.get("color") || ""),
      price: Number(formData.get("price") || 0),
      image_url: String(formData.get("image_url") || "") || null
    };
    try {
      if (editing) {
        await apiFetch(`/admin/products/${editing.id}`, { method: "PUT", token, body });
      } else {
        await apiFetch("/admin/products", { method: "POST", token, body });
      }
      setModalOpen(false);
      setEditing(null);
      await loadProducts();
      await loadStats();
    } catch (e: unknown) {
      const message =
        typeof e === "object" && e !== null && "error" in e && typeof e.error === "string"
          ? e.error
          : "Ошибка";
      setError(message);
    }
  }

  const filteredOrders = useMemo(() => {
    const q = orderQuery.trim().toLowerCase();
    const base = items.filter((o) => {
      if (orderStatusFilter !== "ALL" && o.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        o.user_email.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q) ||
        String(o.total_price).includes(q)
      );
    });
    return [...base].sort((a, b) => {
      if (orderSort === "date_desc")
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      if (orderSort === "date_asc")
        return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      if (orderSort === "sum_desc") return b.total_price - a.total_price;
      return a.total_price - b.total_price;
    });
  }, [items, orderQuery, orderStatusFilter, orderSort]);

  const filteredProducts = useMemo(() => {
    const q = productQuery.trim().toLowerCase();
    const base = products.filter((p) => {
      if (!q) return true;
      const categories = `${labelType(p.type)} ${labelSeason(p.season)} ${labelStyle(p.style)} ${labelColor(
        p.color
      )}`.toLowerCase();
      return p.title.toLowerCase().includes(q) || categories.includes(q);
    });
    return [...base].sort((a, b) => {
      if (productSort === "title_asc") return a.title.localeCompare(b.title, "ru");
      if (productSort === "title_desc") return b.title.localeCompare(a.title, "ru");
      if (productSort === "price_desc") return b.price - a.price;
      return a.price - b.price;
    });
  }, [products, productQuery, productSort]);

  const ordersPageRows = filteredOrders.slice(
    ordersPage * rowsPerPage,
    ordersPage * rowsPerPage + rowsPerPage
  );
  const productsPageRows = filteredProducts.slice(
    productsPage * rowsPerPage,
    productsPage * rowsPerPage + rowsPerPage
  );

  function exportProductsCsv() {
    const headers = ["title", "type", "season", "style", "color", "price", "image_url"];
    const rows = filteredProducts.map((p) =>
      [p.title, p.type, p.season, p.style, p.color, String(p.price), p.image_url ?? ""]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "products-export.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        <Typography variant="h4" sx={{ fontWeight: 800 }}>
          Панель администратора
        </Typography>
        {error && <Alert severity="error">{error}</Alert>}

        <Box
          sx={{
            display: "grid",
            gap: 1.5,
            gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)", lg: "repeat(4, 1fr)" }
          }}
        >
          <Card variant="outlined">
            <CardContent>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Пользователи
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {stats?.users ?? "—"}
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Товары
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {stats?.products ?? "—"}
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Заказы
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {stats?.orders ?? "—"}
              </Typography>
            </CardContent>
          </Card>
          <Card variant="outlined">
            <CardContent>
              <Typography variant="caption" sx={{ opacity: 0.7 }}>
                Выручка (оплаченные)
              </Typography>
              <Typography variant="h5" sx={{ fontWeight: 800 }}>
                {stats?.paidRevenue ?? "—"} ₽
              </Typography>
            </CardContent>
          </Card>
        </Box>

        <ToggleButtonGroup
          value={tab}
          exclusive
          onChange={(_, v) => v && setTab(v)}
          size="small"
          color="primary"
        >
          <ToggleButton value="orders">Заказы</ToggleButton>
          <ToggleButton value="products">Товары</ToggleButton>
        </ToggleButtonGroup>

        {tab === "orders" ? (
          <Stack spacing={1.5}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <TextField
                label="Поиск по заказам"
                value={orderQuery}
                onChange={(e) => {
                  setOrderQuery(e.target.value);
                  setOrdersPage(0);
                }}
                fullWidth
              />
              <FormControl sx={{ minWidth: 180 }}>
                <InputLabel>Статус</InputLabel>
                <Select
                  label="Статус"
                  value={orderStatusFilter}
                  onChange={(e) => {
                    setOrderStatusFilter(String(e.target.value));
                    setOrdersPage(0);
                  }}
                >
                  <MenuItem value="ALL">Все статусы</MenuItem>
                  {ORDER_STATUSES.map((status) => (
                    <MenuItem key={status} value={status}>
                      {STATUS_LABELS[status]}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              <FormControl sx={{ minWidth: 180 }}>
                <InputLabel>Сортировка</InputLabel>
                <Select
                  label="Сортировка"
                  value={orderSort}
                  onChange={(e) => setOrderSort(e.target.value as typeof orderSort)}
                >
                  <MenuItem value="date_desc">Сначала новые</MenuItem>
                  <MenuItem value="date_asc">Сначала старые</MenuItem>
                  <MenuItem value="sum_desc">Сумма: по убыванию</MenuItem>
                  <MenuItem value="sum_asc">Сумма: по возрастанию</MenuItem>
                </Select>
              </FormControl>
            </Stack>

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
                {ordersPageRows.map((o) => (
                  <TableRow key={o.id}>
                    <TableCell sx={{ fontFamily: "monospace" }}>{o.id.slice(0, 8)}…</TableCell>
                    <TableCell>{o.user_email}</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <Chip
                          label={STATUS_LABELS[o.status] ?? o.status}
                          color={statusColor(o.status)}
                          size="small"
                          variant="outlined"
                        />
                        <FormControl size="small" sx={{ minWidth: 140 }}>
                          <Select
                            value={o.status}
                            onChange={(e) => void updateOrderStatus(o.id, String(e.target.value))}
                          >
                            {ORDER_STATUSES.map((status) => (
                              <MenuItem key={status} value={status}>
                                {STATUS_LABELS[status]}
                              </MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      </Stack>
                    </TableCell>
                    <TableCell align="right">{o.total_price} ₽</TableCell>
                    <TableCell>{new Date(o.created_at).toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={filteredOrders.length}
              page={ordersPage}
              onPageChange={(_, p) => setOrdersPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                const next = Number(e.target.value);
                setRowsPerPage(next);
                setOrdersPage(0);
              }}
              rowsPerPageOptions={[5, 10, 20]}
            />
          </Stack>
        ) : (
          <Stack spacing={1.5}>
            <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
              <TextField
                label="Поиск по товарам"
                value={productQuery}
                onChange={(e) => {
                  setProductQuery(e.target.value);
                  setProductsPage(0);
                }}
                fullWidth
              />
              <FormControl sx={{ minWidth: 220 }}>
                <InputLabel>Сортировка</InputLabel>
                <Select
                  label="Сортировка"
                  value={productSort}
                  onChange={(e) => setProductSort(e.target.value as typeof productSort)}
                >
                  <MenuItem value="title_asc">Название А-Я</MenuItem>
                  <MenuItem value="title_desc">Название Я-А</MenuItem>
                  <MenuItem value="price_desc">Цена по убыванию</MenuItem>
                  <MenuItem value="price_asc">Цена по возрастанию</MenuItem>
                </Select>
              </FormControl>
              <Button
                variant="contained"
                onClick={() => {
                  setEditing(null);
                  setModalOpen(true);
                }}
              >
                Добавить товар
              </Button>
              <Button variant="outlined" onClick={exportProductsCsv}>
                Экспорт CSV
              </Button>
            </Stack>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Фото</TableCell>
                  <TableCell>Название</TableCell>
                  <TableCell>Категории</TableCell>
                  <TableCell align="right">Цена</TableCell>
                  <TableCell>Действия</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {productsPageRows.map((p) => (
                  <TableRow key={p.id}>
                    <TableCell sx={{ width: 90 }}>
                      <Box
                        component="img"
                        src={p.image_url || productImageFallback(p.type)}
                        alt={p.title}
                        sx={{ width: 64, height: 48, objectFit: "cover", borderRadius: 1 }}
                      />
                    </TableCell>
                    <TableCell>{p.title}</TableCell>
                    <TableCell>
                      {labelType(p.type)} · {labelSeason(p.season)} · {labelStyle(p.style)} ·{" "}
                      {labelColor(p.color)}
                    </TableCell>
                    <TableCell align="right">{p.price} ₽</TableCell>
                    <TableCell>
                      <Stack direction="row" spacing={1}>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setEditing(p);
                            setModalOpen(true);
                          }}
                        >
                          Изменить
                        </Button>
                        <Button size="small" color="error" onClick={() => setConfirmDeleteId(p.id)}>
                          Удалить
                        </Button>
                      </Stack>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            <TablePagination
              component="div"
              count={filteredProducts.length}
              page={productsPage}
              onPageChange={(_, p) => setProductsPage(p)}
              rowsPerPage={rowsPerPage}
              onRowsPerPageChange={(e) => {
                const next = Number(e.target.value);
                setRowsPerPage(next);
                setProductsPage(0);
              }}
              rowsPerPageOptions={[5, 10, 20]}
            />
          </Stack>
        )}
      </Stack>

      <Dialog open={modalOpen} onClose={() => setModalOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{editing ? "Редактирование товара" : "Новый товар"}</DialogTitle>
        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            void saveProduct(new FormData(e.currentTarget));
          }}
        >
          <DialogContent>
            <Stack spacing={2}>
              <TextField name="title" label="Название" defaultValue={editing?.title ?? ""} required />
              <TextField
                name="description"
                label="Описание"
                defaultValue={editing?.description ?? ""}
                multiline
                minRows={2}
                required
              />
              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Тип</InputLabel>
                  <Select name="type" label="Тип" defaultValue={editing?.type ?? TYPES[0]}>
                    {TYPES.map((v) => (
                      <MenuItem key={v} value={v}>
                        {labelType(v)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Сезон</InputLabel>
                  <Select name="season" label="Сезон" defaultValue={editing?.season ?? SEASONS[0]}>
                    {SEASONS.map((v) => (
                      <MenuItem key={v} value={v}>
                        {labelSeason(v)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
              <Stack direction={{ xs: "column", md: "row" }} spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Стиль</InputLabel>
                  <Select name="style" label="Стиль" defaultValue={editing?.style ?? STYLES[0]}>
                    {STYLES.map((v) => (
                      <MenuItem key={v} value={v}>
                        {labelStyle(v)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
                <FormControl fullWidth>
                  <InputLabel>Цвет</InputLabel>
                  <Select name="color" label="Цвет" defaultValue={editing?.color ?? COLORS[0]}>
                    {COLORS.map((v) => (
                      <MenuItem key={v} value={v}>
                        {labelColor(v)}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Stack>
              <TextField
                name="price"
                label="Цена"
                type="number"
                defaultValue={editing?.price ?? 0}
                required
              />
              <TextField
                name="image_url"
                label="URL изображения (опционально)"
                defaultValue={editing?.image_url ?? ""}
              />
              <Box
                component="img"
                src={
                  (editing?.image_url && String(editing.image_url).trim()) ||
                  productImageFallback(editing?.type ?? TYPES[0])
                }
                alt="preview"
                sx={{ width: "100%", maxHeight: 180, objectFit: "cover", borderRadius: 1 }}
              />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setModalOpen(false)}>Отмена</Button>
            <Button type="submit" variant="contained">
              Сохранить
            </Button>
          </DialogActions>
        </Box>
      </Dialog>

      <Dialog open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)}>
        <DialogTitle>Удалить товар?</DialogTitle>
        <DialogContent>
          <Typography>Действие необратимо. Товар будет удален из каталога.</Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmDeleteId(null)}>Отмена</Button>
          <Button
            color="error"
            variant="contained"
            onClick={() => {
              if (confirmDeleteId) void removeProduct(confirmDeleteId);
              setConfirmDeleteId(null);
            }}
          >
            Удалить
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
}

