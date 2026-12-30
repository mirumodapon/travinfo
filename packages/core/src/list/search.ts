import type { Booklet, BookletType } from '../booklet/schema.js';
import type { PlaceIndex } from '../place/place-index.js';

export type BookletTab = 'all' | BookletType;

export interface BookletQuery {
  readonly tab: BookletTab;
  readonly text: string;
}

export function normalizeText(text: string): string {
  return text.normalize('NFKC').toLowerCase();
}

export function filterBooklets(booklets: readonly Booklet[], query: BookletQuery, places: PlaceIndex): Booklet[] {
  const terms = normalizeText(query.text).split(/\s+/).filter(Boolean);
  return booklets.filter(
    (booklet) => (query.tab === 'all' || booklet.type === query.tab) && matchesTerms(booklet, terms, places),
  );
}

function matchesTerms(booklet: Booklet, terms: readonly string[], places: PlaceIndex): boolean {
  if (terms.length === 0) return true;
  const haystack = searchableTexts(booklet, places).map(normalizeText);
  return terms.every((term) => haystack.some((text) => text.includes(term)));
}

function searchableTexts(booklet: Booklet, places: PlaceIndex): string[] {
  const texts = [booklet.title, ...booklet.tags];
  for (const id of booklet.destinations) {
    const place = places.get(id);
    if (!place) continue;
    for (const related of [place, ...places.ancestors(id)]) {
      texts.push(related.name, ...related.aliases);
    }
  }
  return texts;
}
