import type { Metadata } from "next";
import MyProfile from "@/features/profile/components/MyProfile";

export const metadata: Metadata = { title: "My profile | Speek" };

export default function ProfilePage() {
  return <MyProfile />;
}
