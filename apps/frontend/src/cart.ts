export type CartItem = { productId: string; quantity: number };

const LS_KEY = "cart";

export function normalizeQuantity(value: unknown): number {
  const num = Number(value);
  if (!Number.isFinite(num)) return 1;
  return Math.max(1, Math.min(99, Math.floor(num)));
}

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CartItem[];
    return parsed
      .filter((item) => typeof item?.productId === "string")
      .map((item) => ({ productId: item.productId, quantity: normalizeQuantity(item.quantity) }));
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function addToCart(productId: string, quantity: number) {
  const safeQuantity = normalizeQuantity(quantity);
  const items = loadCart();
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx >= 0) items[idx] = { productId, quantity: normalizeQuantity(items[idx]!.quantity + safeQuantity) };
  else items.push({ productId, quantity: safeQuantity });
  saveCart(items);
  return items;
}

export function removeFromCart(productId: string) {
  const items = loadCart().filter((i) => i.productId !== productId);
  saveCart(items);
  return items;
}

export function clearCart() {
  saveCart([]);
}

