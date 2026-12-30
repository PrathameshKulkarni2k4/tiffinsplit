import PageHeader from "@/components/PageHeader";
import ThemeToggle from "@/components/ThemeToggle";
import DensityToggle from "@/components/DensityToggle";
import { Card } from "@/components/ui/card";

export const metadata = { title: "Settings" };

/**
 * Display settings, in one place.
 *
 * The theme switch lived in the header and the density toggle on the dashboard
 * - two preferences, two places, neither of them where you would look. Both
 * are here now, and the dashboard is just the number.
 *
 * Both are saved per browser (localStorage), so this says "on this device".
 */
export default function SettingsPage() {
  return (
    <>
      <PageHeader title="Settings" subtitle="How the app looks on this device." />

      <Card className="divide-y px-5 py-[18px]">
        <div className="flex items-center justify-between gap-4 py-3">
          <div>
            <div className="font-semibold">Theme</div>
            <div className="text-sm text-muted-foreground">Light or dark.</div>
          </div>
          <ThemeToggle />
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <div>
            <div className="font-semibold">Table density</div>
            <div className="text-sm text-muted-foreground">Comfortable or compact rows.</div>
          </div>
          <DensityToggle />
        </div>
      </Card>
    </>
  );
}
