import { beforeEach, describe, expect, it } from "vitest";
import { addToCart, clearCart, loadCart } from "../cart";

describe("cart", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("adds items and increments quantity", () => {
    clearCart();
    addToCart("p1", 1);
    addToCart("p1", 2);
    expect(loadCart()).toEqual([{ productId: "p1", quantity: 3 }]);
  });
});

