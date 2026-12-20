// Meal recommendations: browse by meal time and filter by what matters today.

import { ChefHat, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, EmptyState, Tabs } from '../../components/ui'
import { RECIPE_TAGS, RECIPES } from '../../data/recipes'

const CATEGORY_TABS = [
  { value: 'all', label: 'All' },
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snacks' },
]

// Coloured "photo" placeholders until real photos are added.
const PLACEHOLDER_COLORS = {
  breakfast: 'from-amber-500/40 to-orange-700/30',
  lunch: 'from-emerald-500/40 to-teal-700/30',
  dinner: 'from-rose-500/40 to-red-800/30',
  snack: 'from-sky-500/40 to-indigo-700/30',
}

export default function MealIdeas({ onPrep }) {
  const [category, setCategory] = useState('all')
  const [tag, setTag] = useState(null)

  const recipes = RECIPES.filter((r) => (category === 'all' || r.category === category) && (!tag || r.tags.includes(tag)))

  return (
    <>
      <Tabs tabs={CATEGORY_TABS} value={category} onChange={setCategory} />
      <div className="flex flex-wrap gap-2">
        {RECIPE_TAGS.map((t) => (
          <button
            key={t.value}
            type="button"
            onClick={() => setTag(tag === t.value ? null : t.value)}
            className={`rounded-full border px-3 py-1.5 text-sm font-medium transition ${
              tag === t.value ? 'border-forge-500 bg-forge-500/15 text-forge-300' : 'border-zinc-800 text-zinc-400'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {recipes.length === 0 && <EmptyState icon={ChefHat} title="No meals match those filters" />}

      {recipes.map((recipe) => (
        <Card key={recipe.id} className="overflow-hidden p-0">
          <div className={`flex h-28 items-center justify-center bg-gradient-to-br ${PLACEHOLDER_COLORS[recipe.category]}`}>
            <ChefHat size={36} className="text-white/60" />
          </div>
          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-lg font-bold">{recipe.name}</h3>
              <span className="shrink-0 text-sm font-semibold text-emerald-400">{'$'.repeat(recipe.cost)}</span>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 text-sm text-zinc-400">
              <span className="font-semibold text-forge-300">{recipe.protein}g protein</span>
              <span>~{recipe.calories} kcal</span>
              <span>{recipe.difficulty}</span>
              <span className="capitalize">{recipe.category}</span>
            </div>
            <ul className="mt-3 list-inside list-disc text-sm text-zinc-300">
              {recipe.ingredients.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            {recipe.tip && <p className="mt-2 text-sm text-zinc-500">💡 {recipe.tip}</p>}
            <Button variant="secondary" className="mt-3 w-full" onClick={() => onPrep(recipe)}>
              <Plus size={16} /> Prep this meal
            </Button>
          </div>
        </Card>
      ))}
    </>
  )
}
