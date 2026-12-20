// Habit + nutrition logic: daily totals, habit completion, streaks, weekly stats.

import { CHECKLIST_HABITS } from '../data/habits'
import { addDays, todayKey, weekKeys } from '../lib/dates'

export const NUTRIENTS = ['protein', 'calories', 'carbs', 'fats', 'fiber']

export function dayNutrition(nutrition, key) {
  return nutrition[key] ?? { entries: [], waterMl: 0 }
}

export function nutritionTotals(day) {
  const totals = Object.fromEntries(NUTRIENTS.map((n) => [n, 0]))
  for (const entry of day.entries) {
    for (const n of NUTRIENTS) totals[n] += Number(entry[n]) || 0
  }
  totals.waterMl = day.waterMl || 0
  return totals
}

/** Habits that tick themselves off from other data. */
function autoDone(state, habitId, key) {
  if (habitId === 'gym') return state.sessions.some((s) => s.date === key)
  if (habitId === 'protein' || habitId === 'water') {
    const totals = nutritionTotals(dayNutrition(state.nutrition, key))
    return habitId === 'protein'
      ? totals.protein >= state.settings.proteinTarget
      : totals.waterMl >= state.settings.waterTargetMl
  }
  return false
}

/**
 * A manual tick (true) or untick (false) always wins.
 * Without one, fall back to the automatic value.
 */
export function isHabitDone(state, habitId, key = todayKey()) {
  const manual = state.habits[key]?.[habitId]
  if (manual === true || manual === false) return manual
  return autoDone(state, habitId, key)
}

/** Flip a habit for a day. Returns the new value. */
export function toggleHabit(state, update, habitId, key = todayKey()) {
  const nextValue = !isHabitDone(state, habitId, key)
  const auto = autoDone(state, habitId, key)
  update('habits', (habits) => {
    const day = { ...habits[key] }
    // Only store a manual value when it differs from the automatic one.
    if (nextValue === auto) delete day[habitId]
    else day[habitId] = nextValue
    return { ...habits, [key]: day }
  })
  return nextValue
}

/** Days this week (Mon-Sun) where the habit was done, up to today. */
export function weeklyCount(state, habitId, today = todayKey()) {
  return weekKeys(today).filter((key) => key <= today && isHabitDone(state, habitId, key)).length
}

/**
 * Streak for a habit.
 * Daily habits: days in a row. If today isn't done yet the streak isn't broken,
 * we just start counting from yesterday.
 * Weekly-target habits (gym): weeks in a row that hit the target.
 */
export function habitStreak(state, habit, today = todayKey()) {
  if (habit.weeklyTarget) {
    let count = weeklyCount(state, habit.id, today) >= habit.weeklyTarget ? 1 : 0
    let weekEnd = addDays(weekKeys(today)[0], -1)
    while (count < 520 && weeklyCount(state, habit.id, weekEnd) >= habit.weeklyTarget) {
      count += 1
      weekEnd = addDays(weekEnd, -7)
    }
    return { value: count, unit: 'week' }
  }
  return { value: countBack(today, (key) => isHabitDone(state, habit.id, key)), unit: 'day' }
}

/** 0-1 completion for the current week. */
export function weeklyCompletion(state, habit, today = todayKey()) {
  const done = weeklyCount(state, habit.id, today)
  if (habit.weeklyTarget) return Math.min(1, done / habit.weeklyTarget)
  const daysSoFar = weekKeys(today).filter((key) => key <= today).length
  return done / daysSoFar
}

/**
 * The Dashboard "Forge streak": days in a row where at least 4 of the 6
 * daily checklist items were done. 4/6 (not 6/6) so rest days and the odd
 * miss don't wipe out weeks of consistency.
 */
export const FORGE_STREAK_MIN = 4

export function checklistDoneCount(state, key) {
  return CHECKLIST_HABITS.filter((h) => isHabitDone(state, h.id, key)).length
}

export function forgeStreak(state, today = todayKey()) {
  return countBack(today, (key) => checklistDoneCount(state, key) >= FORGE_STREAK_MIN)
}

function countBack(today, isDone) {
  let key = isDone(today) ? today : addDays(today, -1)
  let count = 0
  while (count < 3650 && isDone(key)) {
    count += 1
    key = addDays(key, -1)
  }
  return count
}
