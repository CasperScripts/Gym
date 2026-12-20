import { Camera, Dumbbell, Lock, Ruler, Scale, Trash2, TrendingUp } from 'lucide-react'
import { useRef, useState } from 'react'
import LineChart from '../components/LineChart'
import { Button, Card, EmptyState, Field, Page, SectionTitle, Tabs, Tip } from '../components/ui'
import { formatDate, todayKey } from '../lib/dates'
import { uid } from '../lib/id'
import { compressImage } from '../lib/image'
import { useStore } from '../store/StoreContext'
import { strengthProgress } from '../store/workoutLogic'

export default function Progress() {
  const [tab, setTab] = useState('weight')
  return (
    <Page title="Progress" subtitle="Proof that it’s working">
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: 'weight', label: 'Weight' },
          { value: 'strength', label: 'Strength' },
          { value: 'body', label: 'Measurements' },
          { value: 'photos', label: 'Photos' },
        ]}
      />
      {tab === 'weight' && <WeightTab />}
      {tab === 'strength' && <StrengthTab />}
      {tab === 'body' && <MeasurementsTab />}
      {tab === 'photos' && <PhotosTab />}
    </Page>
  )
}

/** Helper for the progress slice: progress.weights / measurements / photos. */
function useProgressList(listName) {
  const { state, update } = useStore()
  const list = state.progress[listName]
  const add = (item) =>
    update('progress', (p) => ({ ...p, [listName]: [...p[listName], { id: uid(), ...item }].sort((a, b) => a.date.localeCompare(b.date)) }))
  const remove = (id) => update('progress', (p) => ({ ...p, [listName]: p[listName].filter((i) => i.id !== id) }))
  return { list, add, remove, update }
}

function WeightTab() {
  const { list, add, remove, update } = useProgressList('weights')
  const [kg, setKg] = useState('')
  const [date, setDate] = useState(todayKey())

  const log = () => {
    const value = Number(kg)
    if (!value || value < 30 || value > 250) return alert('Enter your weight in kg, e.g. 87.4')
    add({ date, kg: value })
    if (date === todayKey()) update('profile', (p) => ({ ...p, weightKg: value }))
    setKg('')
  }

  const first = list[0]
  const latest = list.at(-1)
  const change = first && latest ? Math.round((latest.kg - first.kg) * 10) / 10 : 0

  return (
    <>
      <Card>
        <div className="grid grid-cols-[1fr_auto] items-end gap-3">
          <Field label="Weight (kg)" type="number" inputMode="decimal" step="0.1" value={kg} onChange={(e) => setKg(e.target.value)} placeholder="87.0" />
          <Button size="lg" onClick={log}>
            Log
          </Button>
          <Field label="Date" type="date" className="col-span-2" value={date} max={todayKey()} onChange={(e) => setDate(e.target.value)} />
        </div>
      </Card>

      {latest ? (
        <Card>
          <div className="flex justify-between">
            <div>
              <p className="text-sm text-zinc-400">Current</p>
              <p className="text-3xl font-bold">{latest.kg}kg</p>
            </div>
            <div className="text-right">
              <p className="text-sm text-zinc-400">Since {formatDate(first.date)}</p>
              <p className={`text-xl font-bold ${change < 0 ? 'text-emerald-400' : 'text-zinc-200'}`}>
                {change > 0 ? '+' : ''}
                {change}kg
              </p>
            </div>
          </div>
          <div className="mt-3">
            <LineChart unit="kg" points={list.map((w) => ({ label: formatDate(w.date, { day: 'numeric', month: 'short' }), value: w.kg }))} />
          </div>
        </Card>
      ) : (
        <EmptyState icon={Scale} title="No weigh-ins yet">
          Weigh yourself first thing in the morning, after the toilet, once or twice a week.
        </EmptyState>
      )}

      <Tip icon={TrendingUp} title="Don’t stress the scale">
        When you’re building muscle while losing fat, the scale moves slowly and bounces around day to day. Watch the trend over
        weeks, plus your lifts, photos and waist measurement.
      </Tip>

      {list.length > 0 && (
        <Card>
          <SectionTitle>History</SectionTitle>
          <ul className="divide-y divide-zinc-800">
            {[...list].reverse().map((w) => (
              <li key={w.id} className="flex items-center justify-between py-2">
                <span className="text-zinc-400">{formatDate(w.date)}</span>
                <span className="flex items-center gap-2 font-semibold">
                  {w.kg}kg
                  <button type="button" onClick={() => remove(w.id)} className="p-1 text-zinc-600 hover:text-zinc-300" aria-label="Delete">
                    <Trash2 size={14} />
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </>
  )
}

function StrengthTab() {
  const { sessions } = useStore().state
  const progress = strengthProgress(sessions)

  if (!progress.length) {
    return (
      <EmptyState icon={Dumbbell} title="No lifts logged yet">
        After a few workouts you’ll see how much stronger you’ve got on every exercise.
      </EmptyState>
    )
  }

  return (
    <Card>
      <SectionTitle>Strength increases</SectionTitle>
      <ul className="divide-y divide-zinc-800">
        {progress.map(({ exercise, from, to, sessions: count }) => {
          const gain = Math.round((to - from) * 100) / 100
          return (
            <li key={exercise.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium">{exercise.name}</p>
                <p className="text-xs text-zinc-500">
                  {count} session{count === 1 ? '' : 's'}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold tabular-nums">
                  {from}kg → {to}kg
                </p>
                {gain > 0 && <p className="text-sm font-semibold text-emerald-400">+{gain}kg</p>}
              </div>
            </li>
          )
        })}
      </ul>
    </Card>
  )
}

const MEASUREMENTS = [
  { key: 'waist', label: 'Waist' },
  { key: 'chest', label: 'Chest' },
  { key: 'arms', label: 'Arms' },
  { key: 'thighs', label: 'Thighs' },
]

function MeasurementsTab() {
  const { list, add, remove } = useProgressList('measurements')
  const [form, setForm] = useState({ waist: '', chest: '', arms: '', thighs: '' })

  const save = () => {
    const values = Object.fromEntries(MEASUREMENTS.map(({ key }) => [key, Number(form[key]) || null]))
    if (!Object.values(values).some(Boolean)) return alert('Enter at least one measurement.')
    add({ date: todayKey(), ...values })
    setForm({ waist: '', chest: '', arms: '', thighs: '' })
  }

  const first = list[0]

  return (
    <>
      <Card>
        <SectionTitle>New measurements (cm)</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          {MEASUREMENTS.map(({ key, label }) => (
            <Field
              key={key}
              label={label}
              type="number"
              inputMode="decimal"
              step="0.5"
              value={form[key]}
              onChange={(e) => setForm((f) => ({ ...f, [key]: e.target.value }))}
            />
          ))}
        </div>
        <Button size="lg" className="mt-4 w-full" onClick={save}>
          Save measurements
        </Button>
        <p className="mt-2 text-xs text-zinc-500">Measure every 2-4 weeks, same time of day. Waist at belly button height, arms flexed.</p>
      </Card>

      {list.length === 0 ? (
        <EmptyState icon={Ruler} title="No measurements yet" />
      ) : (
        [...list].reverse().map((m) => (
          <Card key={m.id}>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-semibold">{formatDate(m.date)}</p>
              <button type="button" onClick={() => remove(m.id)} className="p-1 text-zinc-600 hover:text-zinc-300" aria-label="Delete">
                <Trash2 size={16} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {MEASUREMENTS.map(({ key, label }) => {
                const diff = m[key] && first[key] && m.id !== first.id ? Math.round((m[key] - first[key]) * 10) / 10 : null
                return (
                  <div key={key} className="rounded-lg bg-zinc-950/60 p-2">
                    <p className="text-xs text-zinc-500">{label}</p>
                    <p className="font-semibold">{m[key] ?? '–'}</p>
                    {diff !== null && diff !== 0 && <p className="text-xs text-zinc-400">{diff > 0 ? `+${diff}` : diff}</p>}
                  </div>
                )
              })}
            </div>
          </Card>
        ))
      )}
    </>
  )
}

function PhotosTab() {
  const { list, add, remove } = useProgressList('photos')
  const inputRef = useRef(null)
  const [pendingType, setPendingType] = useState('current')
  const [busy, setBusy] = useState(false)

  const before = list.find((p) => p.type === 'before')
  const current = [...list].reverse().find((p) => p.type === 'current')

  const pick = (type) => {
    setPendingType(type)
    inputRef.current?.click()
  }

  const onFile = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      add({ date: todayKey(), type: pendingType, dataUrl: await compressImage(file) })
    } catch {
      alert('Could not read that photo. Try a different one.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={onFile} />

      <div className="grid grid-cols-2 gap-3">
        {[
          { label: 'Before', photo: before, type: 'before' },
          { label: 'Current', photo: current, type: 'current' },
        ].map(({ label, photo, type }) => (
          <div key={type}>
            <p className="mb-1 text-sm font-semibold text-zinc-400">{label}</p>
            {photo ? (
              <div className="relative">
                <img src={photo.dataUrl} alt={`${label} photo`} className="aspect-[3/4] w-full rounded-2xl object-cover" />
                <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-xs">{formatDate(photo.date)}</span>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => pick(type)}
                className="grid aspect-[3/4] w-full place-items-center rounded-2xl border border-dashed border-zinc-700 text-zinc-500"
              >
                <Camera size={28} />
              </button>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={busy} onClick={() => pick('before')}>
          <Camera size={16} /> Before photo
        </Button>
        <Button disabled={busy} onClick={() => pick('current')}>
          <Camera size={16} /> Current photo
        </Button>
      </div>

      <Tip icon={Lock} title="Private to this device" tone="blue">
        Photos stay on this phone. They aren’t uploaded anywhere. Use the same spot, lighting and pose each time (every 2-4 weeks) so
        the comparison is fair.
      </Tip>

      {list.length > 0 && (
        <Card>
          <SectionTitle>All photos</SectionTitle>
          <div className="grid grid-cols-3 gap-2">
            {[...list].reverse().map((p) => (
              <div key={p.id} className="relative">
                <img src={p.dataUrl} alt={`${p.type} photo ${p.date}`} className="aspect-[3/4] w-full rounded-xl object-cover" />
                <span className="absolute left-1 top-1 rounded-full bg-black/60 px-1.5 text-[10px] capitalize">{p.type}</span>
                <button
                  type="button"
                  onClick={() => confirm('Delete this photo?') && remove(p.id)}
                  className="absolute right-1 top-1 rounded-full bg-black/60 p-1"
                  aria-label="Delete photo"
                >
                  <Trash2 size={12} />
                </button>
                <p className="mt-0.5 text-center text-[10px] text-zinc-500">{formatDate(p.date, { day: 'numeric', month: 'short' })}</p>
              </div>
            ))}
          </div>
        </Card>
      )}
    </>
  )
}
