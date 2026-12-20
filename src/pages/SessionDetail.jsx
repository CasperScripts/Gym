// A finished workout. Straight after finishing (?done=1) it doubles as the
// workout summary: new PRs and what to aim for next session.

import { ChevronLeft, PartyPopper, Trash2, TrendingUp, Trophy } from 'lucide-react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { Button, Card, EmptyState, Page, SectionTitle } from '../components/ui'
import { EXERCISES, getDay } from '../data/workoutPlan'
import { formatDate, formatDuration } from '../lib/dates'
import { useStore } from '../store/StoreContext'
import { formatSets, newRecordsIn, overloadSuggestion, sessionSetCount, sessionVolume } from '../store/workoutLogic'

export default function SessionDetail() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { state, update } = useStore()
  const session = state.sessions.find((s) => s.id === id)

  if (!session) {
    return (
      <Page title="Workout">
        <EmptyState title="Workout not found" />
      </Page>
    )
  }

  const justFinished = params.get('done') === '1'
  const day = getDay(session.dayId)
  const records = newRecordsIn(session, state.sessions)

  const remove = () => {
    if (!confirm('Delete this workout from your history?')) return
    update('sessions', (sessions) => sessions.filter((s) => s.id !== id))
    navigate('/workouts', { replace: true })
  }

  return (
    <Page
      title={day?.name ?? 'Workout'}
      subtitle={formatDate(session.date, { weekday: 'long', day: 'numeric', month: 'long' })}
      action={
        <Link to="/workouts" className="rounded-full p-2 text-zinc-400 hover:bg-zinc-800" aria-label="Back to workouts">
          <ChevronLeft size={22} />
        </Link>
      }
    >
      {justFinished && (
        <Card className="border-emerald-500/30 bg-emerald-500/10 text-center">
          <PartyPopper className="mx-auto text-emerald-400" size={32} />
          <p className="mt-2 text-xl font-bold">Workout complete!</p>
          <p className="text-sm text-zinc-300">Another brick in the wall. Eat some protein and get good sleep tonight.</p>
        </Card>
      )}

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Sets" value={sessionSetCount(session)} />
        <Stat label="Volume" value={`${Math.round(sessionVolume(session)).toLocaleString()}kg`} />
        <Stat label="Time" value={formatDuration(session.finishedAt - session.startedAt)} />
      </div>

      {records.length > 0 && (
        <Card className="border-amber-500/30 bg-amber-500/10">
          <SectionTitle>
            <span className="flex items-center gap-2 text-amber-300">
              <Trophy size={16} /> New personal records
            </span>
          </SectionTitle>
          <ul className="space-y-1">
            {records.map((r) => (
              <li key={r.exerciseId} className="text-sm">
                <span className="font-semibold">{EXERCISES[r.exerciseId]?.name}</span> <span className="text-zinc-300">{r.text}</span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card>
        <SectionTitle>Exercises</SectionTitle>
        <ul className="divide-y divide-zinc-800">
          {session.exercises.map((log) => {
            const exercise = EXERCISES[log.exerciseId]
            if (!exercise) return null
            const next = log.sets.length ? overloadSuggestion(exercise, { sets: log.sets }, 'next') : null
            return (
              <li key={log.exerciseId} className="py-3">
                <p className="font-medium">{exercise.name}</p>
                <p className="text-sm text-zinc-400">{formatSets(log.sets)}</p>
                {next && (
                  <p className="mt-1 flex gap-1.5 text-sm text-sky-300">
                    <TrendingUp size={15} className="mt-0.5 shrink-0" /> {next.text}
                  </p>
                )}
                {log.notes && <p className="mt-1 text-sm italic text-zinc-500">“{log.notes}”</p>}
              </li>
            )
          })}
        </ul>
      </Card>

      {justFinished ? (
        <Button size="lg" className="w-full" onClick={() => navigate('/', { replace: true })}>
          Back to dashboard
        </Button>
      ) : (
        <Button variant="danger" className="w-full" onClick={remove}>
          <Trash2 size={16} /> Delete workout
        </Button>
      )}
    </Page>
  )
}

function Stat({ label, value }) {
  return (
    <Card className="p-3 text-center">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="text-lg font-bold">{value}</p>
    </Card>
  )
}
