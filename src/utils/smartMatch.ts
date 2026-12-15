import type { Item } from './types';

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'of', 'in', 'on', 'at', 'to', 'for', 'with',
  'my', 'is', 'it', 'was', 'found', 'lost', 'near', 'this', 'that', 'i',
]);

const CATEGORY_WEIGHT = 0.3;
const LOCATION_WEIGHT = 0.2;
const KEYWORD_WEIGHT = 0.5;

export interface MatchResult {
  score: number; // 0-100
  reasons: string[];
}

export function smartMatch(a: Item, b: Item): MatchResult {
  // Items must be opposite types to match
  if (a.type === b.type) return { score: 0, reasons: [] };

  let score = 0;
  const reasons: string[] = [];

  // Category overlap
  if (a.category === b.category) {
    score += CATEGORY_WEIGHT * 100;
    reasons.push('Same category');
  }

  // Location overlap (exact or partial word match)
  const locA = a.location.toLowerCase();
  const locB = b.location.toLowerCase();
  if (locA === locB) {
    score += LOCATION_WEIGHT * 100;
    reasons.push(`Both at ${a.location}`);
  } else if (locA.includes(locB) || locB.includes(locA)) {
    score += LOCATION_WEIGHT * 60;
    reasons.push('Nearby location');
  }

  // Keyword overlap from title + description
  const tokens = (s: string) =>
    s.toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length > 2 && !STOP_WORDS.has(w));

  const setA = new Set([...tokens(a.title), ...tokens(a.description)]);
  const setB = new Set([...tokens(b.title), ...tokens(b.description)]);
  if (setA.size && setB.size) {
    const shared = [...setA].filter((w) => setB.has(w));
    const overlap = shared.length / Math.min(setA.size, setB.size);
    score += KEYWORD_WEIGHT * overlap * 100;
    if (shared.length >= 1 && overlap > 0.15) {
      reasons.push(`Keywords: ${shared.slice(0, 3).join(', ')}`);
    }
  }

  return { score: Math.min(100, Math.round(score)), reasons };
}

export function findMatches(item: Item, pool: Item[], minScore = 35): Array<{ item: Item; match: MatchResult }> {
  return pool
    .filter((other) => other.id !== item.id && other.status === 'active' && other.type !== item.type)
    .map((other) => ({ item: other, match: smartMatch(item, other) }))
    .filter((m) => m.match.score >= minScore)
    .sort((a, b) => b.match.score - a.match.score);
}
