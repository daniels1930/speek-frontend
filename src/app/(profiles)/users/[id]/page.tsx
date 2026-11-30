import type { Metadata } from "next";
import { Suspense } from "react";
import { LoadingState } from "@/components";
import { profileService } from "@/features/profile/services/profile.service";
import UserProfile from "@/features/profile/components/UserProfile";

// Page metadata with the rider's name (the profile endpoint is public, so the server can read it)
export async function generateMetadata({ params }: PageProps<"/users/[id]">): Promise<Metadata> {
  const { id } = await params;
  const profile = await profileService.getUserOnServer(id);
  if (!profile) return { title: "Rider not found | Speek" };

  const description = profile.bio || `${profile.name}'s garage, builds and posts on Speek.`;
  return {
    title: `${profile.name} (@${profile.username}) | Speek`,
    description,
    openGraph: { title: `${profile.name} on Speek`, description, images: profile.picture ? [profile.picture] : undefined },
  };
}

export default function UserProfilePage({ params }: PageProps<"/users/[id]">) {
  return (
    <Suspense fallback={<LoadingState label="Loading profile…" />}>
      <UserProfileContent params={params} />
    </Suspense>
  );
}

// params is request data: read inside <Suspense> (Cache Components)
async function UserProfileContent({ params }: Pick<PageProps<"/users/[id]">, "params">) {
  const { id } = await params;
  return <UserProfile userId={id} />;
}
