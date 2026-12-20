// Meals prepped and waiting in the fridge or freezer.

import { AlertTriangle, Plus, Snowflake, Refrigerator, Trash2, Utensils } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Button, Card, EmptyState, Field, Select, Sheet, TextArea, Tip } from '../../components/ui'
import { daysBetween, formatDate, todayKey } from '../../lib/dates'
import { uid } from '../../lib/id'
import { useStore } from '../../store/StoreContext'
import { dayNutrition } from '../../store/habitLogic'

// Food safety guide: cooked meals keep ~3-4 days in the fridge, ~3 months frozen.
const FRIDGE_DAYS = 3
const FREEZER_DAYS = 90

function freshness(meal) {
  const age = daysBetween(meal.prepDate, todayKey())
  const limit = meal.storage === 'freezer' ? FREEZER_DAYS : FRIDGE_DAYS
  if (age > limit + 1) return { level: 'bad', text: `${age} days old. Check carefully, or throw it out.` }
  if (age >= limit) return { level: 'warn', text: meal.storage === 'fridge' ? 'Eat today or move to the freezer.' : 'Eat soon.' }
  return null
}

export default function MyPrep({ draft, clearDraft }) {
  const { state, update } = useStore()
  const [formOpen, setFormOpen] = useState(false)
  const meals = [...state.meals].sort((a, b) => a.prepDate.localeCompare(b.prepDate))
  const totalLeft = meals.reduce((n, m) => n + m.servingsLeft, 0)

  useEffect(() => {
    if (draft) setFormOpen(true)
  }, [draft])

  const closeForm = () => {
    setFormOpen(false)
    clearDraft()
  }

  const changeMeal = (id, change) => update('meals', (all) => all.map((m) => (m.id === id ? { ...m, ...change(m) } : m)))

  // Eating a prepped meal also logs it in today's nutrition.
  const eatOne = (meal) => {
    const today = todayKey()
    update('nutrition', (all) => {
      const day = dayNutrition(all, today)
      const entry = { id: uid(), time: Date.now(), name: meal.name, protein: meal.protein, calories: meal.calories, carbs: 0, fats: 0, fiber: 0 }
      return { ...all, [today]: { ...day, entries: [...day.entries, entry] } }
    })
    if (meal.servingsLeft <= 1) update('meals', (all) => all.filter((m) => m.id !== meal.id))
    else changeMeal(meal.id, (m) => ({ servingsLeft: m.servingsLeft - 1 }))
  }

  return (
    <>
      <Card className="flex items-center justify-between">
        <div>
          <p className="text-3xl font-bold">{totalLeft}</p>
          <p className="text-sm text-zinc-400">meals ready to eat</p>
        </div>
        <Button size="lg" onClick={() => setFormOpen(true)}>
          <Plus size={20} /> Add prep
        </Button>
      </Card>

      {meals.length === 0 ? (
        <EmptyState icon={Utensils} title="No meals prepped">
          Cook a batch on Sunday and log it here. Tip: try the Chicken rice bowl in Meal ideas.
        </EmptyState>
      ) : (
        meals.map((meal) => {
          const warning = freshness(meal)
          return (
            <Card key={meal.id}>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold">{meal.name}</h3>
                  <p className="text-sm text-zinc-400">
                    {meal.protein}g protein · {meal.calories} kcal · prepped {formatDate(meal.prepDate)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => changeMeal(meal.id, (m) => ({ storage: m.storage === 'fridge' ? 'freezer' : 'fridge' }))}
                  className={`flex shrink-0 items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
                    meal.storage === 'freezer' ? 'bg-sky-500/15 text-sky-300' : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                  title="Tap to move"
                >
                  {meal.storage === 'freezer' ? <Snowflake size={14} /> : <Refrigerator size={14} />}
                  {meal.storage === 'freezer' ? 'Freezer' : 'Fridge'}
                </button>
              </div>

              {meal.ingredients.length > 0 && <p className="mt-2 text-sm text-zinc-300">{meal.ingredients.join(' · ')}</p>}

              {warning && (
                <p className={`mt-2 flex items-center gap-1.5 text-sm ${warning.level === 'bad' ? 'text-red-300' : 'text-amber-300'}`}>
                  <AlertTriangle size={15} /> {warning.text}
                </p>
              )}

              <div className="mt-3 flex items-center gap-2">
                <div className="flex-1 text-sm">
                  <span className="text-2xl font-bold">{meal.servingsLeft}</span> <span className="text-zinc-400">left</span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => confirm(`Delete ${meal.name}?`) && update('meals', (all) => all.filter((m) => m.id !== meal.id))}
                  aria-label="Delete meal"
                >
                  <Trash2 size={16} />
                </Button>
                <Button onClick={() => eatOne(meal)}>Eat one</Button>
              </div>
            </Card>
          )
        })
      )}

      <Tip icon={Utensils} title="Working at Red Rooster?">
        Convenience wins when you’re hungry and tired, so make your own food the convenient option: pack a prepped meal for every
        shift. If you do eat there, go for roast chicken with salad or veg over burgers, chips and soft drinks.
      </Tip>

      <MealForm
        open={formOpen}
        draft={draft}
        onClose={closeForm}
        onSave={(meal) => {
          update('meals', (all) => [...all, meal])
          update('habits', (habits) => ({ ...habits, [meal.prepDate]: { ...habits[meal.prepDate], mealPrep: true } }))
        }}
      />
    </>
  )
}

function emptyForm(draft) {
  return {
    name: draft?.name ?? '',
    ingredients: draft?.ingredients?.join('\n') ?? '',
    protein: draft?.protein ?? '',
    calories: draft?.calories ?? '',
    prepDate: todayKey(),
    servings: 4,
    storage: 'fridge',
  }
}

function MealForm({ open, draft, onClose, onSave }) {
  const [form, setForm] = useState(() => emptyForm(draft))
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  useEffect(() => {
    if (open) setForm(emptyForm(draft))
  }, [open, draft])

  const save = () => {
    if (!form.name.trim()) return alert('Give the meal a name.')
    const servings = Math.max(1, Number(form.servings) || 1)
    onSave({
      id: uid(),
      name: form.name.trim(),
      ingredients: form.ingredients
        .split(/[\n,]/)
        .map((s) => s.trim())
        .filter(Boolean),
      protein: Number(form.protein) || 0,
      calories: Number(form.calories) || 0,
      prepDate: form.prepDate || todayKey(),
      servings,
      servingsLeft: servings,
      storage: form.storage,
    })
    onClose()
  }

  return (
    <Sheet open={open} title="Add meal prep" onClose={onClose}>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Meal name" className="col-span-2" value={form.name} onChange={set('name')} placeholder="Chicken rice bowl" />
        <TextArea
          label="Ingredients (one per line)"
          className="col-span-2"
          value={form.ingredients}
          onChange={set('ingredients')}
          placeholder={'Chicken breast\nRice\nVegetables\nSauce'}
        />
        <Field label="Protein per meal (g)" type="number" inputMode="decimal" value={form.protein} onChange={set('protein')} />
        <Field label="Calories per meal" type="number" inputMode="numeric" value={form.calories} onChange={set('calories')} />
        <Field label="Prep date" type="date" value={form.prepDate} onChange={set('prepDate')} />
        <Field label="Meals made" type="number" inputMode="numeric" min="1" value={form.servings} onChange={set('servings')} />
        <Select
          label="Storage"
          className="col-span-2"
          value={form.storage}
          onChange={set('storage')}
          options={[
            { value: 'fridge', label: 'Fridge (eat within 3-4 days)' },
            { value: 'freezer', label: 'Freezer (up to ~3 months)' },
          ]}
        />
      </div>
      <Button size="lg" className="mt-4 w-full" onClick={save}>
        Save meal prep
      </Button>
    </Sheet>
  )
}
