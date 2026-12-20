import { ChevronLeft, ChevronRight, Droplets, Info, Pill, Plus, Trash2, Zap } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, EmptyState, Field, Page, ProgressBar, SectionTitle, Sheet, Tip } from '../components/ui'
import { PROTEIN_SHAKE, QUICK_FOODS } from '../data/foods'
import { addDays, formatDate, todayKey } from '../lib/dates'
import { uid } from '../lib/id'
import { useStore } from '../store/StoreContext'
import { dayNutrition, habitStreak, isHabitDone, nutritionTotals, toggleHabit } from '../store/habitLogic'
import { getHabit } from '../data/habits'

export default function Nutrition() {
  const { state, update } = useStore()
  const [date, setDate] = useState(todayKey())
  const [logOpen, setLogOpen] = useState(false)
  const { settings } = state
  const today = todayKey()
  const day = dayNutrition(state.nutrition, date)
  const totals = nutritionTotals(day)

  // Every nutrition change goes through here so the day always has the right shape.
  const changeDay = (change) => update('nutrition', (all) => ({ ...all, [date]: change(dayNutrition(all, date)) }))
  const addEntry = (food) => changeDay((d) => ({ ...d, entries: [...d.entries, { ...food, id: uid(), time: Date.now() }] }))
  const removeEntry = (id) => changeDay((d) => ({ ...d, entries: d.entries.filter((e) => e.id !== id) }))
  const addWater = (ml) => changeDay((d) => ({ ...d, waterMl: Math.max(0, (d.waterMl || 0) + ml) }))

  const bars = [
    { label: 'Protein', value: totals.protein, max: settings.proteinTarget, unit: 'g', main: true },
    { label: 'Calories', value: totals.calories, max: settings.calorieTarget, unit: 'kcal', main: true },
    { label: 'Carbs', value: totals.carbs, max: settings.carbTarget, unit: 'g' },
    { label: 'Fats', value: totals.fats, max: settings.fatTarget, unit: 'g' },
    { label: 'Fiber', value: totals.fiber, max: settings.fiberTarget, unit: 'g' },
  ]

  const creatineDone = isHabitDone(state, 'creatine', date)
  const creatineStreak = habitStreak(state, getHabit('creatine')).value

  return (
    <Page title="Nutrition" subtitle="Fuel the work">
      {/* Day picker */}
      <div className="flex items-center justify-between rounded-2xl bg-zinc-900/70 p-1">
        <button type="button" className="rounded-xl p-3 hover:bg-zinc-800" onClick={() => setDate(addDays(date, -1))} aria-label="Previous day">
          <ChevronLeft size={20} />
        </button>
        <span className="font-semibold">{date === today ? 'Today' : formatDate(date)}</span>
        <button
          type="button"
          className="rounded-xl p-3 hover:bg-zinc-800 disabled:opacity-30"
          disabled={date >= today}
          onClick={() => setDate(addDays(date, 1))}
          aria-label="Next day"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      {/* Macro progress */}
      <Card>
        <div className="space-y-3">
          {bars.map((bar) => (
            <div key={bar.label}>
              <div className="mb-1 flex justify-between text-sm">
                <span className={bar.main ? 'font-semibold' : 'text-zinc-300'}>{bar.label}</span>
                <span className="tabular-nums text-zinc-400">
                  {Math.round(bar.value)} / {bar.max}
                  {bar.unit}
                </span>
              </div>
              <ProgressBar value={bar.value} max={bar.max} className={bar.main ? 'h-3' : 'h-2'} />
            </div>
          ))}
          <div>
            <div className="mb-1 flex justify-between text-sm">
              <span className="font-semibold">Water</span>
              <span className="tabular-nums text-zinc-400">
                {(totals.waterMl / 1000).toFixed(2)} / {(settings.waterTargetMl / 1000).toFixed(1)}L
              </span>
            </div>
            <ProgressBar value={totals.waterMl} max={settings.waterTargetMl} color="bg-sky-500" className="h-3" />
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="secondary" onClick={() => addEntry(PROTEIN_SHAKE)}>
            <Zap size={16} /> Shake +25g
          </Button>
          <Button variant="secondary" onClick={() => addWater(250)}>
            <Droplets size={16} /> +250ml
          </Button>
          <Button variant="secondary" onClick={() => addWater(500)}>
            <Droplets size={16} /> +500ml
          </Button>
          <Button variant="ghost" onClick={() => addWater(-250)} disabled={!totals.waterMl}>
            Undo water
          </Button>
        </div>
        <Button size="lg" className="mt-2 w-full" onClick={() => setLogOpen(true)}>
          <Plus size={20} /> Log food
        </Button>
      </Card>

      {/* Creatine */}
      <Card>
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-2xl bg-violet-500/15 text-violet-300">
            <Pill size={24} />
          </div>
          <div className="flex-1">
            <p className="font-semibold">Creatine · {settings.creatineGrams}g daily</p>
            <p className="text-sm text-zinc-400">
              {creatineStreak} day streak · consistency matters more than timing
            </p>
          </div>
        </div>
        <Button
          variant={creatineDone ? 'secondary' : 'primary'}
          size="lg"
          className={`mt-3 w-full ${creatineDone ? 'text-emerald-300' : ''}`}
          onClick={() => toggleHabit(state, update, 'creatine', date)}
        >
          {creatineDone ? '✓ Taken' : `Mark ${settings.creatineGrams}g taken`}
        </Button>
      </Card>

      {/* Food log */}
      <Card>
        <SectionTitle>Food log</SectionTitle>
        {day.entries.length === 0 ? (
          <EmptyState title="Nothing logged yet">Tap “Log food” or add a shake.</EmptyState>
        ) : (
          <ul className="divide-y divide-zinc-800">
            {day.entries.map((entry) => (
              <li key={entry.id} className="flex items-center gap-3 py-2.5">
                <div className="flex-1">
                  <p className="font-medium">{entry.name}</p>
                  <p className="text-xs text-zinc-500">
                    {entry.protein}g protein · {entry.calories} kcal · C {entry.carbs || 0} · F {entry.fats || 0} · Fib {entry.fiber || 0}
                  </p>
                </div>
                <button type="button" onClick={() => removeEntry(entry.id)} className="rounded-full p-2 text-zinc-500 hover:bg-zinc-800" aria-label="Delete">
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Tip icon={Info} title="Your goal: body recomposition">
        Build muscle while slowly losing fat. That means eating <b>enough</b>, not as little as possible: about{' '}
        {settings.calorieTarget} kcal and {settings.proteinTarget}g protein a day. You’re still growing, so skip crash diets.
        Aim for weight to drift down slowly (about 0.25kg a week at most) while your lifts go up.
      </Tip>
      <Tip icon={Zap} title="Protein powder is a supplement, not magic" tone="blue">
        It’s just a convenient way to get protein, like a fast chicken breast. Real food first; use a shake when you’re short
        on your target or busy at work.
      </Tip>

      <LogFoodSheet open={logOpen} onClose={() => setLogOpen(false)} onAdd={addEntry} />
    </Page>
  )
}

const EMPTY_FOOD = { name: '', protein: '', calories: '', carbs: '', fats: '', fiber: '' }

function LogFoodSheet({ open, onClose, onAdd }) {
  const [food, setFood] = useState(EMPTY_FOOD)
  const set = (key) => (e) => setFood((f) => ({ ...f, [key]: e.target.value }))

  const addCustom = () => {
    const toNum = (v) => Number(v) || 0
    onAdd({
      name: food.name.trim() || 'Custom food',
      protein: toNum(food.protein),
      calories: toNum(food.calories),
      carbs: toNum(food.carbs),
      fats: toNum(food.fats),
      fiber: toNum(food.fiber),
    })
    setFood(EMPTY_FOOD)
    onClose()
  }

  return (
    <Sheet open={open} title="Log food" onClose={onClose}>
      <SectionTitle>Quick add</SectionTitle>
      <div className="grid gap-2">
        {QUICK_FOODS.map((item) => (
          <button
            key={item.name}
            type="button"
            onClick={() => {
              onAdd(item)
              onClose()
            }}
            className="flex items-center justify-between rounded-xl bg-zinc-950/60 px-3 py-3 text-left hover:bg-zinc-800"
          >
            <span className="font-medium">{item.name}</span>
            <span className="shrink-0 text-sm text-zinc-400">
              {item.protein}g · {item.calories}kcal
            </span>
          </button>
        ))}
      </div>

      <div className="mt-6">
        <SectionTitle>Custom food</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name" className="col-span-2" value={food.name} onChange={set('name')} placeholder="e.g. Chicken wrap" />
          <Field label="Protein (g)" type="number" inputMode="decimal" value={food.protein} onChange={set('protein')} />
          <Field label="Calories" type="number" inputMode="numeric" value={food.calories} onChange={set('calories')} />
          <Field label="Carbs (g)" type="number" inputMode="decimal" value={food.carbs} onChange={set('carbs')} />
          <Field label="Fats (g)" type="number" inputMode="decimal" value={food.fats} onChange={set('fats')} />
          <Field label="Fiber (g)" type="number" inputMode="decimal" value={food.fiber} onChange={set('fiber')} />
        </div>
        <Button size="lg" className="mt-4 w-full" onClick={addCustom}>
          Add food
        </Button>
      </div>
    </Sheet>
  )
}
