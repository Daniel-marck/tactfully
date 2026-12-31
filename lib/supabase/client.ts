import { createBrowserClient } from "@supabase/ssr"
import { getSupabasePublicKey } from "@/lib/config"

export function createClient() {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  if (!supabaseUrl) {
    throw new Error("Missing required environment variable: NEXT_PUBLIC_SUPABASE_URL")
  }

  return createBrowserClient(supabaseUrl, getSupabasePublicKey())
}
