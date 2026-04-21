export const TYPES = ["tshirt", "hoodie", "coat", "dress", "sneakers"] as const;
export const SEASONS = ["summer", "winter", "demi", "all"] as const;
export const STYLES = ["casual", "classic", "street", "minimal", "sport"] as const;
export const COLORS = ["black", "white", "beige", "red", "gray"] as const;

const typeLabels: Record<string, string> = {
  tshirt: "Футболки",
  hoodie: "Худи",
  coat: "Пальто",
  dress: "Платья",
  sneakers: "Кроссовки"
};

const seasonLabels: Record<string, string> = {
  summer: "Лето",
  winter: "Зима",
  demi: "Демисезон",
  all: "Круглый год"
};

const styleLabels: Record<string, string> = {
  casual: "Повседневный",
  classic: "Классика",
  street: "Уличный",
  minimal: "Минимализм",
  sport: "Спортивный"
};

const colorLabels: Record<string, string> = {
  black: "Черный",
  white: "Белый",
  beige: "Бежевый",
  red: "Красный",
  gray: "Серый"
};

export function labelType(v: string) {
  return typeLabels[v] ?? v;
}
export function labelSeason(v: string) {
  return seasonLabels[v] ?? v;
}
export function labelStyle(v: string) {
  return styleLabels[v] ?? v;
}
export function labelColor(v: string) {
  return colorLabels[v] ?? v;
}

export function productImageFallback(type: string) {
  const normalized = String(type || "")
    .trim()
    .toLowerCase();

  const byType: Record<string, string> = {
    tshirt: "/placeholders/tshirt.svg",
    hoodie: "/placeholders/hoodie.svg",
    coat: "/placeholders/coat.svg",
    dress: "/placeholders/dress.svg",
    sneakers: "/placeholders/sneakers.svg"
  };

  return byType[normalized] ?? "/placeholders/default.svg";
}
