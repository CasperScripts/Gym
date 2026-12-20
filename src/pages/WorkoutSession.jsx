// The live workout screen, built to be used one-handed at the gym:
// big inputs, big tick buttons, and an automatic rest timer.

import { Check, ChevronLeft, MessageSquare, Minus, Plus, Timer, TrendingUp } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Button, Card, TextArea } from '../components/ui'
import { EXERCISES, getDay } from '../data/workoutPlan'
import { ACTIVITY_TYPES, recordActivity } from '../features/partner/partnerService'
import { formatDuration } from '../lib/dates'
import { useNow } from '../lib/useNow'
import { useStore } from '../store/StoreContext'
import { finishSession, formatSets, lastPerformance, overloadSuggestion, sessionSetCount } from '../store/workoutLogic'

const SUGGESTION_STYLES = {
  increase: 'text-emerald-300',
  reps: 'text-sky-300',
  hold: 'text-amber-300',
  start: 'text-zinc-300',
}

export default function WorkoutSession() {
  const { state, update } = useStore()
  const navigate = useNavigate()
  const now = useNow(1000)
  const [restEndsAt, setRestEndsAt] = useState(null)
  // Set when finishing/discarding, so the redirect below doesn't override our own navigation.
  const leaving = useRef(false)
  const active = state.activeSession

  const restLeft = restEndsAt ? restEndsAt - now : 0
  useEffect(() => {
    if (restEndsAt && restLeft <= 0) {
      navigator.vibrate?.([200, 100, 200])
      setRestEndsAt(null)
    }
  }, [restEndsAt, restLeft])

  if (!active) return leaving.current ? null : <Navigate to="/workouts" replace />

  const day = getDay(active.dayId)
  const totalSets = active.exercises.reduce((n, log) => n + log.sets.length, 0)
  const doneSets = active.exercises.reduce((n, log) => n + log.sets.filter((s) => s.done).length, 0)

  // Update one exercise inside the active session.
  const updateLog = (index, change) =>
    update('activeSession', (session) => ({
      ...session,
      exercises: session.exercises.map((log, i) => (i === index ? change(log) : log)),
    }))

  const updateSet = (exIndex, setIndex, patch) =>
    updateLog(exIndex, (log) => ({ ...log, sets: log.sets.map((set, j) => (j === setIndex ? { ...set, ...patch } : set)) }))

  const toggleSet = (exIndex, setIndex, fallbackReps) => {
    const set = active.exercises[exIndex].sets[setIndex]
    if (set.done) return updateSet(exIndex, setIndex, { done: false })
    // Ticking a set with no reps typed fills in the hint value, so a quick tap works.
    updateSet(exIndex, setIndex, { done: true, reps: set.reps === '' ? String(fallbackReps) : set.reps, weight: set.weight === '' ? '0' : set.weight })
    setRestEndsAt(Date.now() + state.settings.restSeconds * 1000)
  }

  const finish = () => {
    if (doneSets === 0) {
      if (confirm('No sets are ticked off. Discard this workout?')) discard()
      return
    }
    if (doneSets < totalSets && !confirm(`${totalSets - doneSets} sets aren't ticked. Finish anyway?`)) return
    const finished = finishSession(active)
    leaving.current = true
    update('sessions', (sessions) => [finished, ...sessions])
    update('activeSession', null)
    recordActivity(update, ACTIVITY_TYPES.WORKOUT_COMPLETED, { dayName: day.name, sets: sessionSetCount(finished) })
    navigate(`/workouts/history/${finished.id}?done=1`, { replace: true })
  }

  const discard = () => {
    leaving.current = true
    update('activeSession', null)
    navigate('/workouts', { replace: true })
  }

  return (
    <div className="mx-auto max-w-xl pb-44">
      {/* Sticky header */}
      <header className="sticky top-0 z-30 border-b border-zinc-800 bg-zinc-950/95 px-4 py-3 backdrop-blur safe-top">
        <div className="flex items-center gap-3">
          <button type="button" onClick={() => navigate('/workouts')} className="rounded-full p-2 hover:bg-zinc-800" aria-label="Back">
            <ChevronLeft size={22} />
          </button>
          <div className="flex-1">
            <h1 className="text-lg font-bold">{day.name}</h1>
            <p className="text-xs text-zinc-400">
              {formatDuration(now - active.startedAt)} · {doneSets}/{totalSets} sets
            </p>
          </div>
          <Button size="sm" onClick={finish}>
            Finish
          </Button>
        </div>
        <div className="mt-2 h-1 overflow-hidden rounded-full bg-zinc-800">
          <div className="h-full bg-forge-500 transition-all" style={{ width: `${(doneSets / totalSets) * 100}%` }} />
        </div>
      </header>

      <div className="space-y-4 px-4 pt-4">
        {active.exercises.map((log, exIndex) => (
          <ExerciseCard
            key={log.exerciseId}
            log={log}
            exercise={EXERCISES[log.exerciseId]}
            last={lastPerformance(state.sessions, log.exerciseId)}
            onSetChange={(setIndex, patch) => updateSet(exIndex, setIndex, patch)}
            onToggleSet={(setIndex, fallbackReps) => toggleSet(exIndex, setIndex, fallbackReps)}
            onAddSet={() =>
              updateLog(exIndex, (l) => ({ ...l, sets: [...l.sets, { weight: l.sets.at(-1)?.weight ?? '', reps: '', done: false }] }))
            }
            onRemoveSet={() => updateLog(exIndex, (l) => ({ ...l, sets: l.sets.slice(0, -1) }))}
            onNotes={(notes) => updateLog(exIndex, (l) => ({ ...l, notes }))}
          />
        ))}

        <Button variant="primary" size="lg" className="w-full" onClick={finish}>
          <Check size={20} /> Finish workout
        </Button>
        <Button variant="danger" className="w-full" onClick={() => confirm('Discard this workout? Nothing will be saved.') && discard()}>
          Discard workout
        </Button>
      </div>

      {/* Rest timer */}
      {restEndsAt && restLeft > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-900 px-4 py-3 safe-bottom">
          <div className="mx-auto flex max-w-xl items-center gap-3">
            <Timer className="text-forge-400" size={22} />
            <div className="flex-1">
              <p className="text-xs text-zinc-400">Rest</p>
              <p className="text-2xl font-bold tabular-nums">{formatDuration(restLeft)}</p>
            </div>
            <Button variant="secondary" onClick={() => setRestEndsAt((t) => t + 30_000)}>
              +30s
            </Button>
            <Button variant="ghost" onClick={() => setRestEndsAt(null)}>
              Skip
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

function ExerciseCard({ log, exercise, last, onSetChange, onToggleSet, onAddSet, onRemoveSet, onNotes }) {
  const [showNotes, setShowNotes] = useState(Boolean(log.notes))
  const suggestion = overloadSuggestion(exercise, last, 'today')
  const allDone = log.sets.length > 0 && log.sets.every((s) => s.done)

  return (
    <Card className={allDone ? 'border-emerald-500/40' : ''}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-lg font-bold leading-tight">{exercise.name}</h2>
          <p className="text-sm text-zinc-400">
            {exercise.muscle} · {exercise.sets} sets × {exercise.repMin}-{exercise.repMax} reps
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNotes((v) => !v)}
          className={`rounded-full p-2 hover:bg-zinc-800 ${log.notes ? 'text-forge-400' : 'text-zinc-500'}`}
          aria-label="Notes"
        >
          <MessageSquare size={18} />
        </button>
      </div>

      <div className="mt-3 space-y-1 rounded-xl bg-zinc-950/60 p-3 text-sm">
        <p>
          <span className="text-zinc-500">Previous: </span>
          {last ? formatSets(last.sets) : 'First time'}
        </p>
        <p className={`flex gap-1.5 ${SUGGESTION_STYLES[suggestion.type]}`}>
          <TrendingUp size={16} className="mt-0.5 shrink-0" />
          <span>
            <span className="text-zinc-500">Today’s goal: </span>
            {suggestion.text}
          </span>
        </p>
      </div>

      {/* Set rows */}
      <div className="mt-3">
        <div className="grid grid-cols-[2rem_1fr_1fr_3.5rem] gap-2 px-1 pb-1 text-xs font-medium uppercase tracking-wide text-zinc-500">
          <span>Set</span>
          <span>kg</span>
          <span>Reps</span>
          <span className="text-center">Done</span>
        </div>
        <div className="space-y-2">
          {log.sets.map((set, i) => {
            const hintReps = last?.sets[i]?.reps ?? exercise.repMin
            return (
              <div key={i} className={`grid grid-cols-[2rem_1fr_1fr_3.5rem] items-center gap-2 rounded-xl ${set.done ? 'opacity-80' : ''}`}>
                <span className="text-center font-semibold text-zinc-400">{i + 1}</span>
                <input
                  type="number"
                  inputMode="decimal"
                  step="0.5"
                  min="0"
                  value={set.weight}
                  placeholder={String(last?.sets[i]?.weight ?? 'kg')}
                  onChange={(e) => onSetChange(i, { weight: e.target.value })}
                  className="h-12 w-full rounded-xl border border-zinc-800 bg-zinc-950 text-center text-lg font-semibold outline-none focus:border-forge-500"
                  aria-label={`Set ${i + 1} weight`}
                />
                <input
                  type="number"
                  inputMode="numeric"
                  min="0"
                  value={set.reps}
                  placeholder={String(hintReps)}
                  onChange={(e) => onSetChange(i, { reps: e.target.value })}
                  className="h-12 w-full rounded-xl border border-zinc-800 bg-zinc-950 text-center text-lg font-semibold outline-none placeholder:text-zinc-600 focus:border-forge-500"
                  aria-label={`Set ${i + 1} reps`}
                />
                <button
                  type="button"
                  onClick={() => onToggleSet(i, hintReps)}
                  className={`grid h-12 place-items-center rounded-xl border-2 transition ${
                    set.done ? 'border-emerald-500 bg-emerald-500 text-zinc-950' : 'border-zinc-700 text-zinc-500 hover:border-zinc-500'
                  }`}
                  aria-label={`Mark set ${i + 1} done`}
                >
                  <Check size={22} strokeWidth={3} />
                </button>
              </div>
            )
          })}
        </div>
        <div className="mt-2 flex gap-2">
          <Button variant="ghost" size="sm" onClick={onAddSet}>
            <Plus size={16} /> Add set
          </Button>
          {log.sets.length > 1 && (
            <Button variant="ghost" size="sm" onClick={onRemoveSet}>
              <Minus size={16} /> Remove set
            </Button>
          )}
        </div>
      </div>

      {showNotes && (
        <TextArea
          className="mt-2"
          placeholder="Seat height, how it felt, form cues..."
          value={log.notes}
          onChange={(e) => onNotes(e.target.value)}
        />
      )}
    </Card>
  )
}
