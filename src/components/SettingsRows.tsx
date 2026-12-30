"use client";

import * as React from "react";
import ThemeToggle from "@/components/ThemeToggle";
import DensityToggle from "@/components/DensityToggle";
import { Card } from "@/components/ui/card";

/**
 * The two display settings, with the current value written out.
 *
 * The toggles are icon buttons whose state lives on <html> (class / data
 * attribute), so this reads it from there and watches for changes with a
 * MutationObserver - the same source of truth the toggles write to.
 */
export default function SettingsRows() {
  const [dark, setDark] = React.useState(false);
  const [compact, setCompact] = React.useState(false);

  React.useEffect(() => {
    const root = document.documentElement;
    const read = () => {
      setDark(root.classList.contains("dark"));
      setCompact(root.getAttribute("data-density") === "compact");
    };
    read();
    const obs = new MutationObserver(read);
    obs.observe(root, { attributes: true, attributeFilter: ["class", "data-density"] });
    return () => obs.disconnect();
  }, []);

  return (
    <Card className="divide-y px-5 py-[18px]">
      <div className="flex items-center justify-between gap-4 py-3">
        <div>
          <div className="font-semibold">Theme</div>
          <div className="text-sm text-muted-foreground">{dark ? "Dark" : "Light"}</div>
        </div>
        <ThemeToggle />
      </div>
      <div className="flex items-center justify-between gap-4 py-3">
        <div>
          <div className="font-semibold">Table density</div>
          <div className="text-sm text-muted-foreground">
            {compact ? "Compact" : "Comfortable"}
          </div>
        </div>
        <DensityToggle />
      </div>
    </Card>
  );
}
