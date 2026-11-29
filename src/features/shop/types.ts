// Tipos del módulo Shop alineados con las entidades Product, ProductCategory y ProductPhotos del backend

export type ProductVehicleType = "carro" | "moto";

export type ProductSortField = "created_at" | "price" | "name";

export type SortOrder = "ASC" | "DESC";

export interface ProductCategory {
  id: string;
  name: string;
}

export interface ProductPhoto {
  id: string;
  product_id: string;
  photo_url: string;
}

export interface Product {
  id: string;
  created_at: string;
  name: string;
  description: string | null;
  /** El backend devuelve numeric de PostgreSQL como string */
  price: string | number;
  photo: string | null;
  vehicle_type: ProductVehicleType | null;
  category_id: string | null;
  category?: ProductCategory | null;
  photos?: ProductPhoto[];
}

export interface ProductFilters {
  search?: string;
  category_id?: string;
  vehicle_type?: ProductVehicleType;
  sort_by?: ProductSortField;
  order?: SortOrder;
}

/** Estructura de reseña de solo lectura (el backend actual no tiene tabla de reseñas de producto) */
export interface ProductReview {
  id: string;
  author_name: string;
  author_username?: string;
  author_avatar?: string | null;
  content: string;
  created_at?: string;
  likes_count?: number;
}
