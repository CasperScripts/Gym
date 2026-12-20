import { ChevronRight, Dumbbell, Flame, Play } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Button, Card, CheckRow, Page, ProgressBar, SectionTitle } from '../components/ui'
import { CHECKLIST_HABITS } from '../data/habits'
import { getDay } from '../data/workoutPlan'
import { formatDate, greeting, todayKey, weekKeys } from '../lib/dates'
import { useStore } from '../store/StoreContext'
import {
  checklistDoneCount,
  dayNutrition,
  FORGE_STREAK_MIN,
  forgeStreak,
  isHabitDone,
  nutritionTotals,
  toggleHabit,
  weeklyCount,
} from '../store/habitLogic'
import { nextWorkoutDayId } from '../store/workoutLogic'
import { useStartWorkout } from '../store/useStartWorkout'

const QUOTES = [
  'Show up. That is the whole secret.',
  'Small wins every day add up to a different you.',
  'You don’t need to be perfect, just consistent.',
  'Discipline is choosing what you want most over what you want now.',
  'Every rep is a vote for the person you’re becoming.',
  'Progress, not perfection.',
  'The hardest part is walking in the door. You’ve got this.',
]

export default function Dashboard() {
  const { state, update } = useStore()
  const startWorkout = useStartWorkout()
  const today = todayKey()
  const { settings, profile, sessions, activeSession } = state

  const totals = nutritionTotals(dayNutrition(state.nutrition, today))
  const trainedToday = sessions.find((s) => s.date === today)
  const nextDay = getDay(activeSession?.dayId ?? nextWorkoutDayId(sessions))
  const streak = forgeStreak(state)
  const doneCount = checklistDoneCount(state, today)
  const quote = QUOTES[new Date().getDate() % QUOTES.length]

  const gymThisWeek = sessions.filter((s) => weekKeys(today).includes(s.date)).length
  const gymTarget = settings.gymDays.length || 3

  const details = {
    gym: trainedToday ? `${getDay(trainedToday.dayId).name} day done` : `Next up: ${nextDay.name}`,
    protein: `${Math.round(totals.protein)} / ${settings.proteinTarget}g`,
    creatine: `${settings.creatineGrams}g, any time of day`,
    water: `${(totals.waterMl / 1000).toFixed(1)} / ${(settings.waterTargetMl / 1000).toFixed(1)}L`,
    mealPrep: 'Have meals ready for work days',
    sleep: `${settings.sleepTargetHours}+ hours`,
  }

  const weekly = [
    { label: 'Gym', value: gymThisWeek, max: gymTarget, unit: 'sessions' },
    { label: 'Protein', value: weeklyCount(state, 'protein'), max: 7, unit: 'days' },
    { label: 'Creatine', value: weeklyCount(state, 'creatine'), max: 7, unit: 'days' },
    { label: 'Water', value: weeklyCount(state, 'water'), max: 7, unit: 'days' },
  ]

  return (
    <Page title={`${greeting()}${profile.name ? `, ${profile.name}` : ''}`} subtitle={formatDate(today, { weekday: 'long', day: 'numeric', month: 'long' })}>
      <p className="-mt-2 text-sm italic text-zinc-500">“{quote}”</p>

      {/* Today's workout */}
      <Card className="relative overflow-hidden border-forge-500/30 bg-gradient-to-br from-forge-500/20 via-zinc-900 to-zinc-900">
        <div className="flex items-center gap-2 text-sm font-medium text-forge-300">
          <Dumbbell size={16} />
          {activeSession ? 'Workout in progress' : trainedToday ? 'Trained today' : 'Current workout'}
        </div>
        <h2 className="mt-1 text-2xl font-bold">{nextDay.name}</h2>
        <p className="text-sm text-zinc-400">
          {nextDay.focus} · {nextDay.exercises.length} exercises
        </p>
        <p className="mt-1 text-xs text-zinc-500">Push / Pull / Legs rotation</p>
        <Button size="lg" className="mt-4 w-full" onClick={() => startWorkout(nextDay.id)}>
          <Play size={20} fill="currentColor" />
          {activeSession ? 'Resume workout' : trainedToday ? `Start ${nextDay.name} anyway` : `Start ${nextDay.name}`}
        </Button>
      </Card>

      {/* Streak */}
      <Card className="flex items-center gap-4">
        <div className="grid size-14 place-items-center rounded-2xl bg-forge-500/15 text-forge-400">
          <Flame size={30} />
        </div>
        <div className="flex-1">
          <p className="text-3xl font-bold">
            {streak} <span className="text-base font-medium text-zinc-400">day streak</span>
          </p>
          <p className="text-xs text-zinc-500">A streak day = {FORGE_STREAK_MIN}+ of the 6 daily checklist items.</p>
        </div>
      </Card>

      {/* Daily checklist */}
      <Card>
        <SectionTitle action={<span className="text-sm font-semibold text-zinc-300">{doneCount}/6</span>}>Daily checklist</SectionTitle>
        <div className="space-y-2">
          {CHECKLIST_HABITS.map((habit) => (
            <CheckRow
              key={habit.id}
              label={habit.label}
              detail={details[habit.id]}
              checked={isHabitDone(state, habit.id, today)}
              onToggle={() => toggleHabit(state, update, habit.id, today)}
            />
          ))}
        </div>
        {doneCount === 6 && <p className="mt-3 text-center text-sm font-semibold text-emerald-400">Perfect day. That’s how you forge it.</p>}
      </Card>

      {/* Weekly progress */}
      <Card>
        <SectionTitle
          action={
            <Link to="/habits" className="flex items-center text-sm text-zinc-400 hover:text-zinc-200">
              Habits <ChevronRight size={16} />
            </Link>
          }
        >
          This week
        </SectionTitle>
        <div className="space-y-3">
          {weekly.map((row) => (
            <div key={row.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-medium">{row.label}</span>
                <span className="text-zinc-400">
                  {row.value}/{row.max} {row.unit}
                </span>
              </div>
              <ProgressBar value={row.value} max={row.max} />
            </div>
          ))}
        </div>
      </Card>
    </Page>
  )
}
