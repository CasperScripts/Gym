/** Short unique id for saved items (meals, sessions, photos...). */
export function uid() {
  if (crypto.randomUUID) return crypto.randomUUID()
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
}
