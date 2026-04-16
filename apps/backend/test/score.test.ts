import { scoreProduct } from "../src/recommend/score";

describe("scoreProduct", () => {
  it("adds points for matching attributes", () => {
    const score = scoreProduct(
      { type: "coat", season: "winter", style: "classic", color: "black", price: 10000 },
      {
        preferredTypes: ["coat"],
        preferredSeasons: ["winter"],
        preferredStyles: ["classic"],
        preferredColors: ["black"],
        priceMin: null,
        priceMax: null
      }
    );

    expect(score).toBe(7);
  });

  it("penalizes price out of range", () => {
    const score = scoreProduct(
      { type: "tshirt", season: "summer", style: "street", color: "white", price: 1000 },
      {
        preferredTypes: [],
        preferredSeasons: [],
        preferredStyles: [],
        preferredColors: [],
        priceMin: 2000,
        priceMax: 5000
      }
    );

    expect(score).toBe(-2);
  });
});

