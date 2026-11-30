import { api } from "@/shared/lib/api";
import type {
  CreateGroupPayload,
  Group,
  GroupMember,
  GroupPost,
} from "../types";

const encodeId = (value: string) => encodeURIComponent(value);

export const groupService = {
  getAll(search = ""): Promise<Group[]> {
    const query = search.trim();
    return api.get<Group[]>(
      query ? `/group?search=${encodeURIComponent(query)}` : "/group",
    );
  },

  getOne(groupId: string): Promise<Group> {
    return api.get<Group>(`/group/${encodeId(groupId)}`);
  },

  getMembers(groupId: string): Promise<GroupMember[]> {
    return api.get<GroupMember[]>(
      `/group-members?group_id=${encodeId(groupId)}`,
    );
  },

  getMemberships(userId: string): Promise<GroupMember[]> {
    return api.get<GroupMember[]>(
      `/group-members?user_id=${encodeId(userId)}`,
    );
  },

  getPosts(groupId: string): Promise<GroupPost[]> {
    return api.get<GroupPost[]>(`/post/group/${encodeId(groupId)}`);
  },

  create(payload: CreateGroupPayload): Promise<Group> {
    return api.post<Group>("/group", payload);
  },

  join(groupId: string): Promise<GroupMember> {
    return api.post<GroupMember>("/group-members", { group_id: groupId });
  },

  leave(membershipId: string): Promise<void> {
    return api.delete<void>(`/group-members/${encodeId(membershipId)}`);
  },
};
