/** Shared, ordered list of BookNook book categories. */
export const BOOK_CATEGORIES = [
  "Fiction",
  "Science",
  "History",
  "Kids",
  "Islamic",
  "Engineering",
  "Programming",
  "Others",
] as const;

export type BookCategory = (typeof BOOK_CATEGORIES)[number];
