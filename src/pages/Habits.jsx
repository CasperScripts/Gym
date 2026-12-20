import { Check, Flame } from 'lucide-react'
import { Card, Page, ProgressBar, Tip } from '../components/ui'
import { HABITS } from '../data/habits'
import { shortDay, todayKey, weekKeys } from '../lib/dates'
import { useStore } from '../store/StoreContext'
import { habitStreak, isHabitDone, toggleHabit, weeklyCompletion, weeklyCount } from '../store/habitLogic'

export default function Habits() {
  const { state, update } = useStore()
  const today = todayKey()
  const week = weekKeys(today)
  const overall = HABITS.reduce((sum, h) => sum + weeklyCompletion(state, h), 0) / HABITS.length

  return (
    <Page title="Habits" subtitle="Small things, every day">
      <Card>
        <div className="flex items-end justify-between">
          <div>
            <p className="text-sm text-zinc-400">This week</p>
            <p className="text-4xl font-bold">{Math.round(overall * 100)}%</p>
          </div>
          <p className="text-right text-sm text-zinc-500">
            habits completed
            <br />
            (Mon to today)
          </p>
        </div>
        <ProgressBar value={overall} max={1} className="mt-3 h-3" />
      </Card>

      {HABITS.map((habit) => {
        const doneToday = isHabitDone(state, habit.id, today)
        const streak = habitStreak(state, habit)
        const pct = Math.round(weeklyCompletion(state, habit) * 100)

        return (
          <Card key={habit.id}>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <p className="font-semibold">{habit.short}</p>
                <p className="flex items-center gap-1 text-sm text-zinc-400">
                  <Flame size={14} className={streak.value ? 'text-forge-400' : 'text-zinc-600'} />
                  {streak.value} {streak.unit}
                  {streak.value === 1 ? '' : 's'} streak ·{' '}
                  {habit.weeklyTarget ? `${weeklyCount(state, habit.id)}/${habit.weeklyTarget} this week` : `${pct}% this week`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => toggleHabit(state, update, habit.id, today)}
                className={`grid size-14 place-items-center rounded-2xl border-2 transition ${
                  doneToday ? 'border-emerald-500 bg-emerald-500 text-zinc-950' : 'border-zinc-700 text-zinc-600 hover:border-zinc-500'
                }`}
                aria-label={`${habit.label} today`}
              >
                <Check size={26} strokeWidth={3} />
              </button>
            </div>

            {/* This week: tap a past day to fix it */}
            <div className="mt-3 grid grid-cols-7 gap-1.5">
              {week.map((key) => {
                const done = isHabitDone(state, habit.id, key)
                const future = key > today
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={future}
                    onClick={() => toggleHabit(state, update, habit.id, key)}
                    className={`flex flex-col items-center gap-1 rounded-lg py-1.5 text-xs ${key === today ? 'bg-zinc-800' : ''} disabled:opacity-30`}
                  >
                    <span className="text-zinc-500">{shortDay(key)}</span>
                    <span className={`size-3 rounded-full ${done ? 'bg-emerald-500' : 'bg-zinc-700'}`} />
                  </button>
                )
              })}
            </div>
          </Card>
        )
      })}

      <Tip icon={Flame} title="Missed a day?">
        Never miss twice. One missed day is nothing; just get the next one. The gym streak counts weeks with{' '}
        {HABITS[0].weeklyTarget} sessions, because rest days are part of the plan.
      </Tip>
    </Page>
  )
}
