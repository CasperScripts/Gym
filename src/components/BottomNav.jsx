// Bottom tab bar. The 4 most used sections get a tab; the rest live under "More".

import { Dumbbell, Home, LayoutGrid, ListChecks, UtensilsCrossed } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'

const TABS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/workouts', label: 'Train', icon: Dumbbell },
  { to: '/nutrition', label: 'Fuel', icon: UtensilsCrossed },
  { to: '/habits', label: 'Habits', icon: ListChecks },
  { to: '/more', label: 'More', icon: LayoutGrid, also: ['/meal-prep', '/progress', '/education', '/settings'] },
]

export default function BottomNav() {
  const { pathname } = useLocation()

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-zinc-800 bg-zinc-950/95 backdrop-blur safe-bottom">
      <div className="mx-auto grid max-w-xl grid-cols-5">
        {TABS.map(({ to, label, icon: Icon, end, also = [] }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => {
              const active = isActive || also.some((path) => pathname.startsWith(path))
              return `flex h-16 flex-col items-center justify-center gap-1 text-xs font-medium transition ${
                active ? 'text-forge-400' : 'text-zinc-500 hover:text-zinc-300'
              }`
            }}
          >
            <Icon size={22} />
            {label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
