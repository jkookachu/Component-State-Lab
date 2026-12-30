import type { ComboboxOption } from "@/components/specimens/combobox/combobox";

export const cities: readonly ComboboxOption[] = [
  "Accra, Ghana",
  "Amsterdam, Netherlands",
  "Auckland, New Zealand",
  "Bangkok, Thailand",
  "Berlin, Germany",
  "Bogotá, Colombia",
  "Cape Town, South Africa",
  "Copenhagen, Denmark",
  "Hanoi, Vietnam",
  "Istanbul, Türkiye",
  "Kyoto, Japan",
  "Lagos, Nigeria",
  "Lima, Peru",
  "Lisbon, Portugal",
  "Ljubljana, Slovenia",
  "Melbourne, Australia",
  "Mexico City, Mexico",
  "Montréal, Canada",
  "Mumbai, India",
  "Nairobi, Kenya",
  "Philadelphia, United States",
  "Reykjavík, Iceland",
  "São Paulo, Brazil",
  "Seoul, South Korea",
].map((label) => ({ id: simplify(label).replace(/[^a-z]+/g, "-"), label }));

/** Lowercase with no accents, so "sao" finds São Paulo. */
function simplify(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

export function filterCities(text: string): ComboboxOption[] {
  const query = simplify(text);
  return cities.filter(({ label }) => simplify(label).includes(query));
}

export type SearchOutcome = "finds" | "empty" | "fails";

/**
 * Stands in for a request to a server. Broad searches take longer, so answers
 * can arrive out of order, as they do on a real network.
 */
export function searchCities(
  text: string,
  outcome: SearchOutcome,
): Promise<ComboboxOption[]> {
  const delay = Math.max(250, 700 - text.length * 120);
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      if (outcome === "fails") reject(new Error("Could not load cities."));
      else resolve(outcome === "empty" ? [] : filterCities(text));
    }, delay);
  });
}
