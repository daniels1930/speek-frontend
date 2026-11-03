import { api } from "@/shared/lib/api";
import type { Group } from "../types";

export const groupService = {
  getAll(): Promise<Group[]> {
    return api.get<Group[]>("/group");
  },
};
