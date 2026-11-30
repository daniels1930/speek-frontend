"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type SetStateAction,
} from "react";
import type { Post } from "../types";

type FeedActions = {
  updatePostLike: (postId: string, liked: boolean, count: number) => void;
  updatePostCommentCount: (postId: string, count: number) => void;
};

type PostDetailContextValue = {
  selectedPost: Post | null;
  setSelectedPost: Dispatch<SetStateAction<Post | null>>;
  registerFeedActions: (actions: FeedActions) => void;
  updatePostLike: (postId: string, liked: boolean, count: number) => void;
  updatePostCommentCount: (postId: string, count: number) => void;
};

const PostDetailContext = createContext<PostDetailContextValue | null>(null);

export function PostDetailProvider({ children }: { children: ReactNode }) {
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const feedActions = useRef<FeedActions | null>(null);

  const registerFeedActions = useCallback((actions: FeedActions) => {
    feedActions.current = actions;
  }, []);

  const updatePostLike = useCallback(
    (postId: string, liked: boolean, count: number) => {
      setSelectedPost((current) =>
        current?.id === postId
          ? { ...current, liked_by_me: liked, likes_count: count }
          : current,
      );
      feedActions.current?.updatePostLike(postId, liked, count);
    },
    [],
  );

  const updatePostCommentCount = useCallback((postId: string, count: number) => {
    setSelectedPost((current) =>
      current?.id === postId ? { ...current, comments_count: count } : current,
    );
    feedActions.current?.updatePostCommentCount(postId, count);
  }, []);

  const value = useMemo(
    () => ({
      selectedPost,
      setSelectedPost,
      registerFeedActions,
      updatePostLike,
      updatePostCommentCount,
    }),
    [
      selectedPost,
      registerFeedActions,
      updatePostLike,
      updatePostCommentCount,
    ],
  );

  return (
    <PostDetailContext.Provider value={value}>
      {children}
    </PostDetailContext.Provider>
  );
}

export function usePostDetailContext() {
  const context = useContext(PostDetailContext);
  if (!context) {
    throw new Error("usePostDetailContext must be used within PostDetailProvider.");
  }
  return context;
}
