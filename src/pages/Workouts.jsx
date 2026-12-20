import { ChevronRight, History, Play, Trophy } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Button, Card, EmptyState, Page, SectionTitle, Tabs } from '../components/ui'
import { EXERCISES, getDay, WORKOUT_DAYS } from '../data/workoutPlan'
import { formatDate, formatDuration } from '../lib/dates'
import { useStore } from '../store/StoreContext'
import { formatSets, lastPerformance, nextWorkoutDayId, personalRecords, sessionSetCount, sessionVolume } from '../store/workoutLogic'
import { useStartWorkout } from '../store/useStartWorkout'

export default function Workouts() {
  const [tab, setTab] = useState('plan')
  return (
    <Page title="Workouts" subtitle="Push / Pull / Legs">
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'plan', label: 'Plan' },
          { value: 'history', label: 'History' },
          { value: 'records', label: 'Records' },
        ]}
      />
      {tab === 'plan' && <Plan />}
      {tab === 'history' && <HistoryList />}
      {tab === 'records' && <Records />}
    </Page>
  )
}

function Plan() {
  const { state } = useStore()
  const startWorkout = useStartWorkout()
  const { sessions, activeSession } = state
  const nextId = nextWorkoutDayId(sessions)

  return (
    <>
      {activeSession && (
        <Card className="border-forge-500/40 bg-forge-500/10">
          <p className="font-semibold">{getDay(activeSession.dayId).name} workout in progress</p>
          <Button size="lg" className="mt-3 w-full" onClick={() => startWorkout(activeSession.dayId)}>
            <Play size={20} fill="currentColor" /> Resume workout
          </Button>
        </Card>
      )}

      {WORKOUT_DAYS.map((day) => (
        <Card key={day.id} className={day.id === nextId && !activeSession ? 'border-forge-500/40' : ''}>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{day.name}</h2>
              <p className="text-sm text-zinc-400">{day.focus}</p>
            </div>
            {day.id === nextId && <span className="rounded-full bg-forge-500/15 px-3 py-1 text-xs font-semibold text-forge-300">Up next</span>}
          </div>

          <ul className="mt-3 divide-y divide-zinc-800">
            {day.exercises.map((ex) => {
              const last = lastPerformance(sessions, ex.id)
              return (
                <li key={ex.id} className="py-2.5">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium">{ex.name}</span>
                    <span className="shrink-0 text-sm text-zinc-400">
                      {ex.sets} × {ex.repMin}-{ex.repMax}
                    </span>
                  </div>
                  <div className="flex justify-between gap-2 text-xs text-zinc-500">
                    <span>{ex.muscle}</span>
                    <span>{last ? `Last: ${formatSets(last.sets)}` : 'Not done yet'}</span>
                  </div>
                </li>
              )
            })}
          </ul>

          {!activeSession && (
            <Button variant={day.id === nextId ? 'primary' : 'secondary'} size="lg" className="mt-3 w-full" onClick={() => startWorkout(day.id)}>
              <Play size={18} fill="currentColor" /> Start {day.name}
            </Button>
          )}
        </Card>
      ))}
    </>
  )
}

function HistoryList() {
  const { sessions } = useStore().state
  if (!sessions.length) {
    return (
      <EmptyState icon={History} title="No workouts yet">
        Finish your first session and it will show up here.
      </EmptyState>
    )
  }
  return (
    <div className="space-y-2">
      {sessions.map((session) => (
        <Link key={session.id} to={`/workouts/history/${session.id}`} className="block">
          <Card className="flex items-center gap-3 transition hover:border-zinc-700">
            <div className="flex-1">
              <p className="font-semibold">{getDay(session.dayId)?.name}</p>
              <p className="text-sm text-zinc-400">
                {formatDate(session.date)} · {sessionSetCount(session)} sets · {Math.round(sessionVolume(session)).toLocaleString()}kg ·{' '}
                {formatDuration(session.finishedAt - session.startedAt)}
              </p>
            </div>
            <ChevronRight className="text-zinc-600" size={20} />
          </Card>
        </Link>
      ))}
    </div>
  )
}

function Records() {
  const { sessions } = useStore().state
  const { records, bestWorkout } = personalRecords(sessions)
  const entries = Object.entries(records).filter(([id]) => EXERCISES[id])

  if (!entries.length) {
    return (
      <EmptyState icon={Trophy} title="No records yet">
        Your heaviest lifts and best sets will appear here.
      </EmptyState>
    )
  }

  return (
    <>
      {bestWorkout && (
        <Link to={`/workouts/history/${bestWorkout.session.id}`} className="block">
          <Card className="border-amber-500/30 bg-amber-500/10">
            <div className="flex items-center gap-2 text-sm font-semibold text-amber-300">
              <Trophy size={16} /> Best workout
            </div>
            <p className="mt-1 text-xl font-bold">
              {getDay(bestWorkout.session.dayId)?.name} · {Math.round(bestWorkout.volume).toLocaleString()}kg total
            </p>
            <p className="text-sm text-zinc-400">{formatDate(bestWorkout.session.date)}</p>
          </Card>
        </Link>
      )}

      <Card>
        <SectionTitle>Personal records</SectionTitle>
        <ul className="divide-y divide-zinc-800">
          {entries.map(([id, rec]) => (
            <li key={id} className="py-3">
              <p className="font-medium">{EXERCISES[id].name}</p>
              <div className="mt-1 grid grid-cols-2 gap-2 text-sm">
                <div className="rounded-lg bg-zinc-950/60 p-2">
                  <p className="text-xs text-zinc-500">Heaviest</p>
                  <p className="font-semibold">
                    {rec.heaviest.weight}kg × {rec.heaviest.reps}
                  </p>
                </div>
                <div className="rounded-lg bg-zinc-950/60 p-2">
                  <p className="text-xs text-zinc-500">Most reps</p>
                  <p className="font-semibold">
                    {rec.mostReps.reps} reps @ {rec.mostReps.weight}kg
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </Card>
    </>
  )
}
