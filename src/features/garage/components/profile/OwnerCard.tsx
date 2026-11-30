import Link from "next/link";
import { UserCheck, UserPlus } from "lucide-react";
import Avatar from "@/components/avatar";
import Button from "@/components/button";
import type { VehicleOwner } from "../../types";
import { LABEL } from "./layout";

interface OwnerCardProps {
  owner: VehicleOwner;
  /** Vista del dueño: dice "Your vehicle" y no muestra el botón de seguir */
  isOwner: boolean;
  isFollowing: boolean;
  isBusy: boolean;
  onToggleFollow: () => void;
}

// Figma: Owner card. Tarjeta flotante con el dueño del vehículo
export default function OwnerCard({
  owner,
  isOwner,
  isFollowing,
  isBusy,
  onToggleFollow,
}: OwnerCardProps) {
  return (
    <div className="glow flex items-center gap-4 rounded-box border border-white/16 bg-base-200 px-5 py-4 shadow-[0_1px_1px_rgb(0_0_0/0.6),0_4px_6px_rgb(0_0_0/0.6)]">
      <Avatar name={owner.name} src={owner.picture} />
      <Link
        href={`/users/${owner.id}`}
        className="flex min-w-0 flex-col hover:underline"
      >
        <span className={`${LABEL} text-base-content/70`}>
          {isOwner ? "Your vehicle" : "Owner"}
        </span>
        <span className="truncate text-xl leading-7 font-semibold">
          {owner.name}
        </span>
        <span className="truncate text-sm leading-5 text-base-content/70">
          @{owner.username}
        </span>
      </Link>
      {!isOwner && (
        <Button
          variant="outline"
          size="sm"
          isLoading={isBusy}
          onClick={onToggleFollow}
          aria-pressed={isFollowing}
        >
          {!isBusy &&
            (isFollowing ? (
              <UserCheck size={16} strokeWidth={1.5} aria-hidden />
            ) : (
              <UserPlus size={16} strokeWidth={1.5} aria-hidden />
            ))}
          {isFollowing ? "Following" : "Follow owner"}
        </Button>
      )}
    </div>
  );
}
