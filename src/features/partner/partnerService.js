// Partner feature: future-ready structure (no accounts yet)
// -------------------------------------------------------
// Goal: train and build habits with your partner. Later, partners will be able to:
//   - share goals
//   - see each other's completed workouts
//   - send encouragement
//   - share meal ideas
//
// What exists now:
//   - `state.partner` in store/defaults.js holds the partner's name, shared
//     goals and a local activity feed.
//   - `recordActivity` adds an item to that feed whenever something worth
//     sharing happens (a finished workout, a saved meal idea...).
//
// To make it real later:
//   1. Add accounts (Supabase Auth / Firebase Auth).
//   2. Add a `partnerships` table linking two user ids.
//   3. Upload `activityFeed` items to a shared `activity` table and read the
//      partner's items back. The item shape below is already sync-friendly
//      (unique id, type, timestamp, small payload).

import { uid } from '../../lib/id'

export const PARTNER_FEATURE_ENABLED = false

export const ACTIVITY_TYPES = {
  WORKOUT_COMPLETED: 'workout_completed',
  HABIT_STREAK: 'habit_streak',
  MEAL_IDEA_SHARED: 'meal_idea_shared',
  ENCOURAGEMENT: 'encouragement',
}

const MAX_FEED_ITEMS = 100

/**
 * @param {Function} update  the store's update function
 * @param {string} type      one of ACTIVITY_TYPES
 * @param {object} payload   small summary, e.g. { dayName: 'Push', sets: 18 }
 */
export function recordActivity(update, type, payload) {
  const item = { id: uid(), type, payload, createdAt: Date.now(), shared: false }
  update('partner', (partner) => ({
    ...partner,
    activityFeed: [item, ...partner.activityFeed].slice(0, MAX_FEED_ITEMS),
  }))
}

/** Placeholder for the future sync step. Does nothing until accounts exist. */
export async function syncWithPartner() {
  if (!PARTNER_FEATURE_ENABLED) return { ok: false, reason: 'Partner sync is coming in a future update.' }
  throw new Error('Not implemented')
}
