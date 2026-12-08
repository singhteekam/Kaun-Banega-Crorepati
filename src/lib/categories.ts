import type { Category } from '@/lib/types';

/** The question collection that mixes every category. */
export const ALL_CATEGORIES_ID = 'KBC';
export const CATEGORY_PREFIX = 'KBC-Category-';

/** Built-in categories, used until an admin adds documents to the "categories" collection. */
export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'KBC-Category-SportsAndGames', name: 'Sports and Games', description: 'Cricket, Olympics, chess and the stars who play them.', order: 1, active: true },
  { id: 'KBC-Category-BooksAndAuthors', name: 'Books and Authors', description: 'Classic novels, poets and famous first lines.', order: 2, active: true },
  { id: 'KBC-Category-ScienceAndTechnology', name: 'Science and Technology', description: 'Space missions, inventions and how things work.', order: 3, active: true },
  { id: 'KBC-Category-Entertainment', name: 'Entertainment', description: 'Films, music and the faces of the big screen.', order: 4, active: true },
  { id: 'KBC-Category-ReligionCultureAndMythology', name: 'Religion, Culture and Mythology', description: 'Epics, festivals and traditions across India.', order: 5, active: true },
  { id: 'KBC-Category-Business', name: 'Business', description: 'Brands, founders and the companies behind them.', order: 6, active: true },
  { id: 'KBC-Category-HeritageAndHistory', name: 'Heritage and History', description: 'Empires, monuments and turning points in history.', order: 7, active: true },
];

/** Readable name of a question collection ("KBC-Category-SportsAndGames" -> "Sports And Games"). */
export function categoryLabel(collectionId: string, categories: Category[] = DEFAULT_CATEGORIES): string {
  if (collectionId === ALL_CATEGORIES_ID || collectionId === '') return 'All categories';
  const known = categories.find((c) => c.id === collectionId);
  if (known) return known.name;
  const raw = collectionId.startsWith(CATEGORY_PREFIX) ? collectionId.slice(CATEGORY_PREFIX.length) : collectionId;
  return raw.replace(/([a-z])([A-Z])/g, '$1 $2');
}

/** Same date -> same category, so every player gets the same daily challenge. */
export function dailyChallengeCategory(categories: Category[], date: Date): Category | null {
  const active = categories.filter((c) => c.active);
  if (active.length === 0) return null;
  const day = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);
  return active[day % active.length];
}
