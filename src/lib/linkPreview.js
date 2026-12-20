// Social media links for Meal Inspiration.
// ----------------------------------------
// Forge does NOT scrape social media. It only stores the link you paste.
//
// Future API integration: `fetchLinkPreview` is the single place to add
// thumbnails/titles later. TikTok, YouTube and Instagram all offer official
// oEmbed endpoints. These need to be called from a small backend (e.g. a
// Supabase Edge Function), because browsers block most of them (CORS) and
// Instagram requires an access token.

export const PLATFORMS = [
  { value: 'tiktok', label: 'TikTok', color: 'bg-pink-500/15 text-pink-300' },
  { value: 'instagram', label: 'Instagram', color: 'bg-fuchsia-500/15 text-fuchsia-300' },
  { value: 'youtube', label: 'YouTube', color: 'bg-red-500/15 text-red-300' },
  { value: 'other', label: 'Other', color: 'bg-zinc-700/40 text-zinc-300' },
]

export const getPlatform = (value) => PLATFORMS.find((p) => p.value === value) ?? PLATFORMS.at(-1)

export function detectPlatform(url) {
  const lower = url.toLowerCase()
  if (lower.includes('tiktok.com')) return 'tiktok'
  if (lower.includes('instagram.com')) return 'instagram'
  if (lower.includes('youtube.com') || lower.includes('youtu.be')) return 'youtube'
  return 'other'
}

/** Only allow real web links (blocks things like `javascript:` URLs). */
export function safeUrl(url) {
  try {
    const parsed = new URL(url.trim())
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : null
  } catch {
    return null
  }
}

/**
 * Future: return { title, thumbnailUrl, author } for a link.
 * Returns null for now, and the UI works fine without it.
 */
export async function fetchLinkPreview() {
  return null
}
