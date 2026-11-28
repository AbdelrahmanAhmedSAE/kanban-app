// Offset pagination is the default. A list that needs a cursor gets its own
// shape later.
export interface PaginationMeta {
  page: number;
  pageSize: number;
  total: number;
}

// Returned by api controllers as the bare list payload, so the interceptor
// can tell a paginated list from a plain array (CONVENTIONS.md 3.3).
export interface Paginated<T> {
  items: T[];
  meta: PaginationMeta;
}
