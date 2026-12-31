export function getMissingEnvVars(keys: string[]) {
  return keys.filter((key) => !process.env[key] || process.env[key]?.trim() === '')
}

export function assertServerEnv(keys: string[], context = 'server configuration') {
  const missing = getMissingEnvVars(keys)

  if (missing.length > 0) {
    throw new Error(
      `Missing required ${context} environment variables: ${missing.join(', ')}`
    )
  }
}

/**
 * Prefer Supabase's current publishable key format. Keep the legacy anon key
 * as a fallback for local environments that have not migrated yet.
 */
export function getSupabasePublicKey() {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

  if (!key) {
    throw new Error(
      'Missing Supabase public API key. Set NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY.'
    )
  }

  return key
}
