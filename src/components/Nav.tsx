import Link from "next/link";
import { getProfile } from "@/lib/auth";
import TabBar from "@/components/TabBar";
import MenuButton from "@/components/MenuButton";

export default async function Nav() {
  const profile = await getProfile();

  // No navigation until the user has been approved.
  if (!profile || !profile.is_active) return null;

  const isAdmin = profile.role === "admin";

  return (
    <>
      <header id="app-header" className="chrome-glass sticky top-2 z-10 mx-3 flex h-14 items-center justify-between gap-3 rounded-[28px] border px-[18px] shadow-card">
        <Link
          href="/"
          className="inline-block py-2 text-[1.1rem] font-bold tracking-tight text-foreground hover:no-underline"
        >
          TiffinSplit
        </Link>
        <MenuButton isAdmin={isAdmin} />
      </header>
      <TabBar />
    </>
  );
}
