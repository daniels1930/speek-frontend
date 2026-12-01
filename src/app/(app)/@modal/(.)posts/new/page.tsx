"use client";

import { useRouter } from "next/navigation";
import Modal from "@/components/modal";
import { CreatePostForm } from "@/features/feed";

export default function InterceptedCreatePostPage() {
  const router = useRouter();

  return (
    <Modal isOpen title="Create post" onClose={() => router.back()}>
      <CreatePostForm />
    </Modal>
  );
}
