export type PaginationMeta = {
  page: number;
  limit: number;
  total: number;
  total_pages: number;
  has_next_page: boolean;
};

// Sirve para cualquier lista paginada: T es el tipo de cada elemento
export type PaginatedResponse<T> = {
  data: T[];
  meta: PaginationMeta;
};
