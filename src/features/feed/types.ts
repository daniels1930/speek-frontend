import type { PublicUser } from "@/shared/types/user";

export type PostMedia = {
  id: string;
  media_url: string;
  media_type: "photo" | "video";
};

// Solo los datos del vehículo y del grupo que muestra una publicación
export type PostCar = {
  id: string;
  name: string | null;
  brand: string;
  model: string;
  year: number | null;
  photo: string | null;
};

export type PostGroup = {
  id: string;
  name: string;
  photo: string | null;
};

// Una publicación del feed
export type Post = {
  id: string;
  created_at: string;
  description: string | null;
  user: PublicUser;
  car: PostCar | null;
  group: PostGroup | null;
  media: PostMedia[];
  likes_count: number;
  comments_count: number;
  liked_by_me: boolean;
};
