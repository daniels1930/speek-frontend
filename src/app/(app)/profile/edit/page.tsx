import type { Metadata } from "next";
import EditProfileForm from "@/features/profile/components/EditProfileForm";

export const metadata: Metadata = { title: "Edit profile | Speek" };

export default function EditProfilePage() {
  return <EditProfileForm />;
}
