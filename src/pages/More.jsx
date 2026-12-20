import { BookOpen, ChevronRight, LineChart, Settings, Soup } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Card, Page } from '../components/ui'

const LINKS = [
  { to: '/meal-prep', label: 'Meal Prep', detail: 'Prepped meals, meal ideas & inspiration', icon: Soup, color: 'bg-emerald-500/15 text-emerald-300' },
  { to: '/progress', label: 'Progress', detail: 'Weight, strength, measurements & photos', icon: LineChart, color: 'bg-sky-500/15 text-sky-300' },
  { to: '/education', label: 'Learn', detail: 'Beginner guides to training & nutrition', icon: BookOpen, color: 'bg-forge-500/15 text-forge-300' },
  { to: '/settings', label: 'Settings', detail: 'Profile, targets, reminders & data', icon: Settings, color: 'bg-zinc-700/40 text-zinc-300' },
]

export default function More() {
  return (
    <Page title="More">
      {LINKS.map(({ to, label, detail, icon: Icon, color }) => (
        <Link key={to} to={to} className="block">
          <Card className="flex items-center gap-4 transition hover:border-zinc-700">
            <div className={`grid size-12 place-items-center rounded-2xl ${color}`}>
              <Icon size={22} />
            </div>
            <div className="flex-1">
              <p className="text-lg font-semibold">{label}</p>
              <p className="text-sm text-zinc-400">{detail}</p>
            </div>
            <ChevronRight className="text-zinc-600" size={20} />
          </Card>
        </Link>
      ))}
      <p className="pt-4 text-center text-sm text-zinc-600">Forge · Building yourself through consistency.</p>
    </Page>
  )
}
