// Workout logic: rotation, previous performance, progressive overload and PRs.
// These are plain functions (no React) so they are easy to read and test.

import { DAY_ORDER, EXERCISES, getDay } from '../data/workoutPlan'
import { todayKey } from '../lib/dates'
import { uid } from '../lib/id'

const num = (value) => Number(value) || 0
const round = (value) => Math.round(value * 100) / 100

export const completedSets = (exerciseLog) => exerciseLog.sets.filter((set) => set.done)

export const setVolume = (set) => num(set.weight) * num(set.reps)

/** Total kg lifted in a session (weight x reps, summed over every set). */
export function sessionVolume(session) {
  return session.exercises.reduce((total, log) => total + completedSets(log).reduce((t, set) => t + setVolume(set), 0), 0)
}

export function sessionSetCount(session) {
  return session.exercises.reduce((total, log) => total + completedSets(log).length, 0)
}

/** Rotate Push -> Pull -> Legs based on the last finished workout. */
export function nextWorkoutDayId(sessions) {
  const last = sessions[0]
  if (!last) return DAY_ORDER[0]
  return DAY_ORDER[(DAY_ORDER.indexOf(last.dayId) + 1) % DAY_ORDER.length]
}

/** Most recent completed sets for an exercise, or null if never done. */
export function lastPerformance(sessions, exerciseId) {
  for (const session of sessions) {
    const log = session.exercises.find((e) => e.exerciseId === exerciseId)
    const sets = log ? completedSets(log) : []
    if (sets.length) return { date: session.date, sets }
  }
  return null
}

/** "10kg × 10 reps × 3" when every set matched, otherwise "10kg×10, 10kg×8". */
export function formatSets(sets) {
  if (!sets?.length) return 'No sets logged'
  const label = (set) => (num(set.weight) ? `${num(set.weight)}kg` : 'Bodyweight')
  const allSame = sets.every((s) => num(s.weight) === num(sets[0].weight) && num(s.reps) === num(sets[0].reps))
  if (allSame) return `${label(sets[0])} × ${num(sets[0].reps)} reps × ${sets.length}`
  return sets.map((s) => `${label(s)}×${num(s.reps)}`).join(', ')
}

/**
 * Progressive overload coach.
 * Looks at one performance of an exercise and says what to do next:
 * - every set hit the top of the rep range -> add weight
 * - any set fell below the bottom of the range -> keep the weight, build reps
 * - otherwise -> same weight, add a rep
 *
 * `when` is 'today' (shown during a workout, based on last time) or
 * 'next' (shown on the summary, based on the workout just finished).
 */
export function overloadSuggestion(exercise, performance, when = 'today') {
  const range = `${exercise.repMin}-${exercise.repMax}`
  if (!performance) {
    return {
      type: 'start',
      text: `First time: pick a weight you can lift for ${range} clean reps, finishing each set with 2-3 reps left in the tank.`,
    }
  }

  const reps = performance.sets.map((s) => num(s.reps))
  const topWeight = Math.max(...performance.sets.map((s) => num(s.weight)))
  const hitTopOfRange = performance.sets.length >= exercise.sets && reps.every((r) => r >= exercise.repMax)
  const session = when === 'today' ? 'today' : 'next session'

  if (hitTopOfRange) {
    if (exercise.bodyweight && !topWeight) {
      return { type: 'increase', text: `You hit ${exercise.repMax}+ reps on every set. Make it harder ${session}: slower reps or hold a light dumbbell.` }
    }
    const nextWeight = round(topWeight + exercise.increment)
    return { type: 'increase', text: `Increase weight ${session}: try ${nextWeight}kg.`, nextWeight }
  }

  if (reps.some((r) => r < exercise.repMin)) {
    return { type: 'hold', text: `Keep ${topWeight ? `${topWeight}kg` : 'the same weight'} ${session} and aim for ${exercise.repMin}+ reps on every set.` }
  }

  return { type: 'reps', text: `Same weight ${session}. Beat it by 1 rep on at least one set (goal: ${exercise.sets} × ${exercise.repMax}).` }
}

/** Start a new workout, pre-filling weights from last time (or the suggested increase). */
export function createSession(dayId, sessions) {
  const day = getDay(dayId)
  return {
    id: uid(),
    dayId,
    date: todayKey(),
    startedAt: Date.now(),
    finishedAt: null,
    exercises: day.exercises.map((exercise) => {
      const last = lastPerformance(sessions, exercise.id)
      const suggestion = overloadSuggestion(exercise, last)
      return {
        exerciseId: exercise.id,
        notes: '',
        sets: Array.from({ length: exercise.sets }, (_, i) => ({
          weight: suggestion.nextWeight ?? last?.sets[i]?.weight ?? last?.sets.at(-1)?.weight ?? '',
          reps: '',
          done: false,
        })),
      }
    }),
  }
}

/** Turn the in-progress workout into a saved session (only ticked sets are kept). */
export function finishSession(active) {
  return {
    ...active,
    finishedAt: Date.now(),
    exercises: active.exercises
      .map((log) => ({ ...log, sets: completedSets(log) }))
      .filter((log) => log.sets.length || log.notes.trim()),
  }
}

/**
 * Personal records per exercise:
 * - heaviest: highest weight lifted (ties go to more reps)
 * - mostReps: most reps in one set (ties go to more weight)
 * Plus `bestWorkout`: the session with the most total volume.
 */
export function personalRecords(sessions) {
  const records = {}
  let bestWorkout = null

  for (const session of [...sessions].reverse()) {
    for (const log of session.exercises) {
      for (const set of completedSets(log)) {
        const weight = num(set.weight)
        const reps = num(set.reps)
        const rec = (records[log.exerciseId] ??= { heaviest: null, mostReps: null })
        if (!rec.heaviest || weight > rec.heaviest.weight || (weight === rec.heaviest.weight && reps > rec.heaviest.reps)) {
          rec.heaviest = { weight, reps, date: session.date }
        }
        if (!rec.mostReps || reps > rec.mostReps.reps || (reps === rec.mostReps.reps && weight > rec.mostReps.weight)) {
          rec.mostReps = { weight, reps, date: session.date }
        }
      }
    }
    const volume = sessionVolume(session)
    if (volume > 0 && (!bestWorkout || volume > bestWorkout.volume)) bestWorkout = { session, volume }
  }

  return { records, bestWorkout }
}

/** PRs beaten in `session` compared to every workout before it. */
export function newRecordsIn(session, sessions) {
  const earlier = sessions.filter((s) => s.id !== session.id && s.finishedAt < session.finishedAt)
  const { records } = personalRecords(earlier)
  const found = []
  for (const log of session.exercises) {
    const before = records[log.exerciseId]
    if (!before) continue
    const sets = completedSets(log)
    const heaviest = Math.max(0, ...sets.map((s) => num(s.weight)))
    const mostReps = Math.max(0, ...sets.map((s) => num(s.reps)))
    if (heaviest > before.heaviest.weight) found.push({ exerciseId: log.exerciseId, text: `New heaviest: ${heaviest}kg` })
    else if (mostReps > before.mostReps.reps) found.push({ exerciseId: log.exerciseId, text: `Most reps: ${mostReps}` })
  }
  return found
}

/** First vs best weight for every exercise, e.g. Chest press 10kg -> 20kg. */
export function strengthProgress(sessions) {
  const progress = {}
  for (const session of [...sessions].reverse()) {
    for (const log of session.exercises) {
      const sets = completedSets(log)
      if (!sets.length) continue
      const top = Math.max(...sets.map((s) => num(s.weight)))
      const entry = (progress[log.exerciseId] ??= { exercise: EXERCISES[log.exerciseId], from: top, to: top, sessions: 0 })
      entry.to = Math.max(entry.to, top)
      entry.sessions += 1
    }
  }
  return Object.values(progress).filter((p) => p.exercise)
}
