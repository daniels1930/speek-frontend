import { Suspense } from "react";
import { SettingsSkeleton, SettingsView } from "@/features/settings";

export default function SettingsPage() {
  return (
    <Suspense fallback={<SettingsSkeleton />}>
      <SettingsView />
    </Suspense>
  );
}
