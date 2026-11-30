import type { PublicUser } from "@/shared/types/user";

export type ProfileVehicleType = "carro" | "moto";

export type ProfileVehicle = {
  id: string;
  name: string | null;
  type: ProfileVehicleType;
  brand: string;
  model: string;
  year: number | null;
  potence: string | null;
  photo: string | null;
  is_principal?: boolean;
};

export type ProfileModification = {
  id: string;
  name: string | null;
  status: "planned" | "installed";
  modification_catalog?: { name: string | null } | null;
};

/** A build = a vehicle with logged modifications */
export type ProfileBuild = {
  car_id: string;
  name: string | null;
  modifications: ProfileModification[];
};

export type ProfilePost = {
  id: string;
  created_at: string;
  description: string | null;
  car: { brand: string; model: string } | null;
  group: { name: string } | null;
  media: { id: string; media_url: string; media_type: "photo" | "video" }[];
};

export type ProfileGroup = {
  id: string;
  name: string;
  photo: string | null;
  description?: string | null;
};

/** GET /users/me and GET /users/:id (the public one hides what the user keeps private) */
export type Profile = PublicUser & {
  bio: string | null;
  created_at: string;
  email?: string;
  vehicles: ProfileVehicle[];
  builds: ProfileBuild[];
  posts: ProfilePost[];
  groups: ProfileGroup[];
  followers_count: number;
  following_count: number;
};

/** One row of GET /followers (who follows whom) */
export type Follow = {
  id: string;
  follower_user_id: string;
  followed_user_id: string;
  follower_user: PublicUser & { bio?: string | null };
  followed_user: PublicUser & { bio?: string | null };
};

export type ProfileUpdate = {
  name?: string;
  username?: string;
  bio?: string;
  picture?: string;
};
