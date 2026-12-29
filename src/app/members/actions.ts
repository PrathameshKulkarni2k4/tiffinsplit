"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

/** Only an active admin may manage members. */
async function requireAdmin() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("You are not signed in.");

  const { data: me } = await supabase.from("users").select("role, is_active").eq("id", user.id).single();
  if (!me || me.role !== "admin" || !me.is_active) {
    throw new Error("Only an admin can manage members.");
  }
  return { supabase, meId: user.id };
}

/**
 * Refuse to leave the group with no active admin.
 *
 * The UI already disables the buttons on your own row, but a form post is not
 * the UI - the action is what enforces it. Production has exactly one admin,
 * and with none left nobody can approve a new member: there is no way back
 * from the app, only SQL.
 */
async function assertAdminRemains(supabase: ReturnType<typeof createClient>, targetId: string) {
  const { data: others, error } = await supabase
    .from("users")
    .select("id")
    .eq("role", "admin")
    .eq("is_active", true)
    .neq("id", targetId)
    .limit(1);
  if (error) throw new Error(error.message);
  if (!others || others.length === 0) {
    throw new Error("That is the last active admin - the group would be locked out.");
  }
}

export async function setActive(formData: FormData) {
  const { supabase, meId } = await requireAdmin();
  const id = String(formData.get("id") || "");
  const is_active = String(formData.get("is_active")) === "true";
  if (!id) throw new Error("Missing member id.");
  if (id === meId) throw new Error("You cannot deactivate yourself.");

  if (!is_active) {
    const { data: target } = await supabase.from("users").select("role").eq("id", id).single();
    if (target?.role === "admin") await assertAdminRemains(supabase, id);
  }

  const { error } = await supabase.from("users").update({ is_active }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/members");
}

export async function setRole(formData: FormData) {
  const { supabase, meId } = await requireAdmin();
  const id = String(formData.get("id") || "");
  const role = String(formData.get("role") || "");
  if (role !== "member" && role !== "admin") throw new Error("Invalid role.");
  if (id === meId) throw new Error("You cannot change your own role.");

  if (role === "member") await assertAdminRemains(supabase, id);

  const { error } = await supabase.from("users").update({ role }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/members");
}
