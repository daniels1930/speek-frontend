"use client";

import { useEffect, useState } from "react";
import { groupService } from "../services/group.service";
import type { Group } from "../types";

const SUGGESTED_GROUPS = 3;

export function useSuggestedGroups() {
  const [groups, setGroups] = useState<Group[]>([]);

  useEffect(() => {
    let isCurrent = true;

    groupService
      .getAll()
      .then((all) => {
        if (isCurrent) setGroups(all.slice(0, SUGGESTED_GROUPS));
      })
      // Es información secundaria: si falla, el feed sigue funcionando sin la lista
      .catch(() => {});

    return () => {
      isCurrent = false;
    };
  }, []);

  return groups;
}
