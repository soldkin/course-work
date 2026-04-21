import { mergeOrderItems } from "../src/utils/orders";

describe("mergeOrderItems", () => {
  it("merges duplicate product ids", () => {
    const result = mergeOrderItems([
      { productId: "a", quantity: 1 },
      { productId: "a", quantity: 2 },
      { productId: "b", quantity: 3 }
    ]);

    expect(result).toEqual([
      { productId: "a", quantity: 3 },
      { productId: "b", quantity: 3 }
    ]);
  });

  it("caps quantity to 99", () => {
    const result = mergeOrderItems([
      { productId: "a", quantity: 80 },
      { productId: "a", quantity: 50 }
    ]);

    expect(result).toEqual([{ productId: "a", quantity: 99 }]);
  });
});
