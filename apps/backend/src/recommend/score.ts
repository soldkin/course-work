export type ProductForScore = {
  type: string;
  season: string;
  style: string;
  color: string;
  price: number;
};

export type PreferencesForScore = {
  preferredTypes: string[];
  preferredSeasons: string[];
  preferredStyles: string[];
  preferredColors: string[];
  priceMin: number | null;
  priceMax: number | null;
};

export function scoreProduct(p: ProductForScore, pref: PreferencesForScore): number {
  const types = new Set(pref.preferredTypes);
  const seasons = new Set(pref.preferredSeasons);
  const styles = new Set(pref.preferredStyles);
  const colors = new Set(pref.preferredColors);

  let score = 0;
  if (types.size && types.has(p.type)) score += 1;
  if (seasons.size && seasons.has(p.season)) score += 2;
  if (styles.size && styles.has(p.style)) score += 3;
  if (colors.size && colors.has(p.color)) score += 1;

  if (pref.priceMin !== null && p.price < pref.priceMin) score -= 2;
  if (pref.priceMax !== null && p.price > pref.priceMax) score -= 2;

  return score;
}

