export function mergeOrderItems(items: Array<{ productId: string; quantity: number }>) {
  const mergedItems = new Map<string, number>();
  for (const item of items) {
    mergedItems.set(item.productId, (mergedItems.get(item.productId) ?? 0) + item.quantity);
  }
  return [...mergedItems.entries()].map(([productId, quantity]) => ({
    productId,
    quantity: Math.min(99, quantity)
  }));
}
