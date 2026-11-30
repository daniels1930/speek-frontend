"use client";

import Button from "@/components/button";
import { Card } from "@/components/Card";

interface DangerZoneSectionProps {
  onOpenDeleteModal: () => void;
}

export default function DangerZoneSection({
  onOpenDeleteModal,
}: DangerZoneSectionProps) {
  return (
    <section id="danger" className="scroll-mt-24">
      <Card className="border border-error/50 bg-error/5 p-5 sm:p-6">
        <div className="flex flex-col gap-4">
          <div>
            <span className="text-xs font-semibold tracking-wider text-error uppercase">
              Danger zone
            </span>
            <div className="mt-2 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div>
                <h2 className="font-display text-lg font-bold tracking-wide text-base-content uppercase">
                  Delete account
                </h2>
                <p className="mt-1 text-sm text-base-content/75">
                  Removes your profile, vehicles, builds and posts for good.
                </p>
              </div>

              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={onOpenDeleteModal}
                className="shrink-0 self-start sm:self-center"
              >
                Delete account
              </Button>
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}
