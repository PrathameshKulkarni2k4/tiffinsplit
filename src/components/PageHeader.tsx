import * as React from "react";

/**
 * The header every screen opens with.
 *
 * Title, a one-line subtitle, and whatever controls belong on that screen.
 * Before this it was a hand-written flex row on each page, with slightly
 * different gaps and margins on each. One component means the title sits at the
 * same height and the same distance from the top on every screen.
 */
export default function PageHeader({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: React.ReactNode;
  children?: React.ReactNode;
}) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1>{title}</h1>
        {subtitle ? <p className="mt-1 text-muted-foreground">{subtitle}</p> : null}
      </div>
      {children ? (
        <div className="flex w-full flex-col items-stretch gap-2.5 sm:w-auto sm:flex-row sm:items-center">
          {children}
        </div>
      ) : null}
    </header>
  );
}
