export const COUNTRIES: string[] = ['Canada', 'United States'];

const COUNTRY_ALIASES: Record<string, string> = {
  ca: 'Canada',
  can: 'Canada',
  us: 'United States',
  usa: 'United States',
  america: 'United States',
  'u.s.': 'United States',
  'u.s.a.': 'United States',
};

export function searchCountries(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return COUNTRIES;

  const aliasTarget = COUNTRY_ALIASES[q];
  const startsWith: string[] = [];
  const contains: string[] = [];

  for (const country of COUNTRIES) {
    const lower = country.toLowerCase();
    if (aliasTarget && country === aliasTarget) {
      startsWith.unshift(country);
    } else if (lower.startsWith(q)) {
      startsWith.push(country);
    } else if (lower.includes(q)) {
      contains.push(country);
    }
  }

  return [...startsWith, ...contains];
}
