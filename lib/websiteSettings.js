import { supabase } from "@/lib/supabaseClient";

export async function getWebsiteSettings() {
  const { data, error } = await supabase
    .from("website_settings")
    .select("*")
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error(error);
    return null;
  }

  return data;
}