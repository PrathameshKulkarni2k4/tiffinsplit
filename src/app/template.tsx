import * as React from "react";

/**
 * Re-mounts on every route change, so the fade replays on each navigation.
 * A layout would not re-run - the template is what Next.js remounts per route.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-fade">{children}</div>;
}
