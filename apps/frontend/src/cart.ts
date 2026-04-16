export type CartItem = { productId: string; quantity: number };

const LS_KEY = "cart";

export function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as CartItem[];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(items));
}

export function addToCart(productId: string, quantity: number) {
  const items = loadCart();
  const idx = items.findIndex((i) => i.productId === productId);
  if (idx >= 0) items[idx] = { productId, quantity: items[idx]!.quantity + quantity };
  else items.push({ productId, quantity });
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

