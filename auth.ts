import { createClient } from "@/lib/supabase/server";
export async function isOwner() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  return !!user && !!process.env.OWNER_EMAIL &&
    user.email?.toLowerCase() === process.env.OWNER_EMAIL.toLowerCase();
}