// Tipo de mejora del catálogo (ModificationCatalog): la "pieza" que se elige al agregar
export interface CatalogPart {
  id: string;
  code: string;
  name: string;
  category: string | null;
}

export type ModStatus = "planned" | "installed";
export type ModPhotoType = "before" | "after";

export interface ModPhoto {
  id: string;
  photo_url: string;
  photo_type: ModPhotoType | null;
}

// Una mejora del build con su pieza del catálogo y sus fotos (GET /modifications/car/:id/history)
export interface BuildMod {
  id: string;
  created_at: string;
  name: string | null;
  brand: string | null;
  price: string | null;
  install_date: string | null;
  description: string | null;
  status: ModStatus;
  modification_catalog: CatalogPart;
  photos: ModPhoto[];
}

// Cuerpo de POST /modifications (PATCH usa el mismo sin carId)
export interface ModPayload {
  modificationCatalogId: number;
  name: string;
  brand?: string;
  price?: number;
  status: ModStatus;
  install_date?: string;
  description?: string;
}
