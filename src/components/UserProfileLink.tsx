import Link from "next/link";
import type { ComponentProps } from "react";

type UserProfileLinkProps = Omit<ComponentProps<typeof Link>, "href"> & {
  userId: string;
};

export default function UserProfileLink({
  userId,
  ...props
}: UserProfileLinkProps) {
  return <Link href={`/users/${encodeURIComponent(userId)}`} {...props} />;
}
