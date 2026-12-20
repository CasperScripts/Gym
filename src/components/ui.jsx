// Small reusable UI pieces so every screen looks consistent.

import { X } from 'lucide-react'
import { useEffect } from 'react'

export function Page({ title, subtitle, action, children }) {
  return (
    <div className="mx-auto max-w-xl px-4 pb-28 pt-6 safe-top">
      {(title || action) && (
        <header className="mb-5 flex items-end justify-between gap-3">
          <div>
            {subtitle && <p className="text-sm text-zinc-400">{subtitle}</p>}
            <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          </div>
          {action}
        </header>
      )}
      <div className="space-y-4">{children}</div>
    </div>
  )
}

export function Card({ className = '', children, ...props }) {
  return (
    <section className={`rounded-2xl border border-zinc-800/80 bg-zinc-900/70 p-4 ${className}`} {...props}>
      {children}
    </section>
  )
}

export function SectionTitle({ children, action }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-400">{children}</h2>
      {action}
    </div>
  )
}

const BUTTON_VARIANTS = {
  primary: 'bg-forge-500 text-zinc-950 hover:bg-forge-400 active:bg-forge-600',
  secondary: 'bg-zinc-800 text-zinc-100 hover:bg-zinc-700 active:bg-zinc-700',
  ghost: 'text-zinc-300 hover:bg-zinc-800',
  danger: 'bg-red-500/15 text-red-300 hover:bg-red-500/25',
}
const BUTTON_SIZES = {
  sm: 'h-9 px-3 text-sm rounded-xl',
  md: 'h-11 px-4 rounded-xl',
  lg: 'h-14 px-5 text-lg rounded-2xl',
}

export function Button({ variant = 'primary', size = 'md', className = '', children, ...props }) {
  return (
    <button
      type="button"
      className={`inline-flex items-center justify-center gap-2 font-semibold transition disabled:opacity-40 ${BUTTON_VARIANTS[variant]} ${BUTTON_SIZES[size]} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}

export function ProgressBar({ value, max, color = 'bg-forge-500', className = '' }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className={`h-2.5 overflow-hidden rounded-full bg-zinc-800 ${className}`}>
      <div className={`h-full rounded-full transition-all duration-500 ${pct >= 100 ? 'bg-emerald-500' : color}`} style={{ width: `${pct}%` }} />
    </div>
  )
}

export function Field({ label, hint, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm text-zinc-400">{label}</span>
      <input
        className="h-12 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-base text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-forge-500"
        {...props}
      />
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
    </label>
  )
}

export function TextArea({ label, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      {label && <span className="mb-1 block text-sm text-zinc-400">{label}</span>}
      <textarea
        rows={3}
        className="w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3 text-base text-zinc-100 outline-none placeholder:text-zinc-600 focus:border-forge-500"
        {...props}
      />
    </label>
  )
}

export function Select({ label, options, className = '', ...props }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-sm text-zinc-400">{label}</span>
      <select
        className="h-12 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 text-base text-zinc-100 outline-none focus:border-forge-500"
        {...props}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  )
}

/** Horizontal pill tabs. */
export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={`h-10 shrink-0 rounded-full px-4 text-sm font-semibold transition ${
            value === tab.value ? 'bg-zinc-100 text-zinc-950' : 'bg-zinc-900 text-zinc-400 hover:text-zinc-200'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

/** Bottom sheet modal (slides up from the bottom on mobile). */
export function Sheet({ open, title, onClose, children }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center" onClick={onClose}>
      <div
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-zinc-800 bg-zinc-900 p-5 safe-bottom sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold">{title}</h2>
          <button type="button" onClick={onClose} className="rounded-full p-2 text-zinc-400 hover:bg-zinc-800" aria-label="Close">
            <X size={20} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}

export function EmptyState({ icon: Icon, title, children }) {
  return (
    <div className="rounded-2xl border border-dashed border-zinc-800 p-6 text-center">
      {Icon && <Icon className="mx-auto mb-2 text-zinc-600" size={28} />}
      <p className="font-semibold text-zinc-300">{title}</p>
      {children && <div className="mt-1 text-sm text-zinc-500">{children}</div>}
    </div>
  )
}

/** Tinted info box for coaching tips and explanations. */
export function Tip({ icon: Icon, title, children, tone = 'forge' }) {
  const tones = {
    forge: 'border-forge-500/30 bg-forge-500/10 text-forge-300',
    blue: 'border-sky-500/30 bg-sky-500/10 text-sky-300',
    green: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
  }
  return (
    <div className={`rounded-2xl border p-4 ${tones[tone]}`}>
      <div className="flex items-center gap-2 font-semibold">
        {Icon && <Icon size={18} />}
        {title}
      </div>
      <div className="mt-1 text-sm leading-relaxed text-zinc-300">{children}</div>
    </div>
  )
}

/** Big tappable check row (used by the daily checklist and habits). */
export function CheckRow({ checked, label, detail, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-3 py-2 text-left transition ${
        checked ? 'bg-emerald-500/10' : 'bg-zinc-950/60 hover:bg-zinc-800/60'
      }`}
    >
      <span
        className={`grid size-7 shrink-0 place-items-center rounded-lg border-2 text-sm font-bold transition ${
          checked ? 'border-emerald-500 bg-emerald-500 text-zinc-950' : 'border-zinc-600'
        }`}
      >
        {checked ? '✓' : ''}
      </span>
      <span className="flex-1">
        <span className={`block font-medium ${checked ? 'text-zinc-400 line-through decoration-zinc-600' : ''}`}>{label}</span>
        {detail && <span className="block text-xs text-zinc-500">{detail}</span>}
      </span>
    </button>
  )
}
