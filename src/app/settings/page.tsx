import PageHeader from "@/components/PageHeader";
import SettingsRows from "@/components/SettingsRows";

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

      <SettingsRows />
    </>
  );
}
