import { Bell, Download, HeartHandshake, Smartphone, Trash2, Upload } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button, Card, Field, Page, SectionTitle } from '../components/ui'
import { PARTNER_FEATURE_ENABLED } from '../features/partner/partnerService'
import { todayKey } from '../lib/dates'
import { notificationPermission, notificationsSupported, REMINDERS, requestNotificationPermission, showNotification } from '../lib/notifications'
import { useStore } from '../store/StoreContext'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Settings() {
  const { state, update } = useStore()
  const { profile, settings } = state
  const setProfile = (key, value) => update('profile', (p) => ({ ...p, [key]: value }))
  const setSetting = (key, value) => update('settings', (s) => ({ ...s, [key]: value }))

  return (
    <Page title="Settings">
      <Card>
        <SectionTitle>Profile</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Name" className="col-span-2" value={profile.name} onChange={(e) => setProfile('name', e.target.value)} placeholder="Your first name" />
          <NumberField label="Age" value={profile.age} onCommit={(v) => setProfile('age', v)} />
          <NumberField label="Height (cm)" value={profile.heightCm} onCommit={(v) => setProfile('heightCm', v)} />
          <NumberField label="Weight (kg)" value={profile.weightKg} onCommit={(v) => setProfile('weightKg', v)} hint="Log weigh-ins in Progress" />
        </div>
      </Card>

      <Card>
        <SectionTitle>Daily targets</SectionTitle>
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Protein (g)" value={settings.proteinTarget} onCommit={(v) => setSetting('proteinTarget', v)} hint="Suggested 150-170g" />
          <NumberField label="Calories" value={settings.calorieTarget} onCommit={(v) => setSetting('calorieTarget', v)} hint="Suggested 2300-2600" />
          <NumberField label="Carbs (g)" value={settings.carbTarget} onCommit={(v) => setSetting('carbTarget', v)} />
          <NumberField label="Fats (g)" value={settings.fatTarget} onCommit={(v) => setSetting('fatTarget', v)} />
          <NumberField label="Fiber (g)" value={settings.fiberTarget} onCommit={(v) => setSetting('fiberTarget', v)} />
          <NumberField label="Water (ml)" value={settings.waterTargetMl} onCommit={(v) => setSetting('waterTargetMl', v)} />
          <NumberField label="Sleep (hours)" value={settings.sleepTargetHours} onCommit={(v) => setSetting('sleepTargetHours', v)} />
          <NumberField label="Creatine (g)" value={settings.creatineGrams} onCommit={(v) => setSetting('creatineGrams', v)} />
          <NumberField label="Rest timer (sec)" value={settings.restSeconds} onCommit={(v) => setSetting('restSeconds', v)} />
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          Starting estimates for a 16 year old, 183cm, 85-90kg lad training 3x a week. Adjust after 3-4 weeks based on your weight trend.
        </p>
      </Card>

      <Card>
        <SectionTitle>Gym days</SectionTitle>
        <div className="grid grid-cols-7 gap-1.5">
          {WEEKDAYS.map((label, day) => {
            const on = settings.gymDays.includes(day)
            return (
              <button
                key={label}
                type="button"
                onClick={() => setSetting('gymDays', on ? settings.gymDays.filter((d) => d !== day) : [...settings.gymDays, day].sort())}
                className={`h-11 rounded-xl text-sm font-semibold ${on ? 'bg-forge-500 text-zinc-950' : 'bg-zinc-800 text-zinc-400'}`}
              >
                {label}
              </button>
            )
          })}
        </div>
      </Card>

      <RemindersCard />
      <PartnerCard />
      <DataCard />

      <Card className="flex gap-3">
        <Smartphone className="shrink-0 text-zinc-400" size={22} />
        <div className="text-sm text-zinc-400">
          <p className="font-semibold text-zinc-200">Install Forge on your phone</p>
          iPhone: open in Safari → Share → <b>Add to Home Screen</b>. Android: Chrome menu → <b>Install app</b>. Works offline once installed.
        </div>
      </Card>
    </Page>
  )
}

/** Number input that lets you clear and retype freely, saving when you leave the field. */
function NumberField({ value, onCommit, ...props }) {
  const [text, setText] = useState(String(value ?? ''))
  useEffect(() => {
    setText(String(value ?? ''))
  }, [value])
  return (
    <Field
      type="number"
      inputMode="decimal"
      value={text}
      onChange={(e) => setText(e.target.value)}
      onBlur={() => {
        const n = Number(text)
        if (text !== '' && Number.isFinite(n) && n >= 0) onCommit(n)
        else setText(String(value ?? ''))
      }}
      {...props}
    />
  )
}

function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative h-7 w-12 shrink-0 rounded-full transition ${checked ? 'bg-forge-500' : 'bg-zinc-700'}`}
    >
      <span className={`absolute top-1 size-5 rounded-full bg-white transition-all ${checked ? 'left-6' : 'left-1'}`} />
    </button>
  )
}

function RemindersCard() {
  const { state, update } = useStore()
  const reminders = state.settings.reminders
  const [permission, setPermission] = useState(notificationPermission())

  const setReminders = (change) => update('settings', (s) => ({ ...s, reminders: change(s.reminders) }))

  const toggleEnabled = async (on) => {
    if (on && permission !== 'granted') {
      const result = await requestNotificationPermission()
      setPermission(result)
      if (result !== 'granted') return alert('Notifications are blocked. Allow them for this site in your browser or phone settings.')
    }
    setReminders((r) => ({ ...r, enabled: on }))
  }

  return (
    <Card>
      <SectionTitle>
        <span className="flex items-center gap-2">
          <Bell size={14} /> Reminders
        </span>
      </SectionTitle>
      {!notificationsSupported() ? (
        <p className="text-sm text-zinc-400">This browser doesn’t support notifications. On iPhone, add Forge to your Home Screen first.</p>
      ) : (
        <>
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-medium">Enable reminders</p>
              <p className="text-xs text-zinc-500">Shown while Forge is open or running in the background.</p>
            </div>
            <Toggle label="Enable reminders" checked={reminders.enabled && permission === 'granted'} onChange={toggleEnabled} />
          </div>

          {reminders.enabled && permission === 'granted' && (
            <div className="mt-4 space-y-3">
              {Object.entries(REMINDERS).map(([id, info]) => (
                <div key={id} className="flex items-center gap-3 rounded-xl bg-zinc-950/60 p-3">
                  <div className="flex-1">
                    <p className="font-medium">{info.label}</p>
                    <p className="text-xs text-zinc-500">“{info.body}”</p>
                  </div>
                  <input
                    type="time"
                    value={reminders[id].time}
                    onChange={(e) => setReminders((r) => ({ ...r, [id]: { ...r[id], time: e.target.value } }))}
                    className="h-10 rounded-lg border border-zinc-800 bg-zinc-900 px-2 text-sm"
                  />
                  <Toggle label={info.label} checked={reminders[id].on} onChange={(on) => setReminders((r) => ({ ...r, [id]: { ...r[id], on } }))} />
                </div>
              ))}
              <Button variant="secondary" className="w-full" onClick={() => showNotification('Forge', 'Notifications are working. Let’s go!')}>
                Send test notification
              </Button>
            </div>
          )}
        </>
      )}
    </Card>
  )
}

function PartnerCard() {
  const { state, update } = useStore()
  const { partner } = state
  return (
    <Card>
      <SectionTitle>
        <span className="flex items-center gap-2">
          <HeartHandshake size={14} /> Partner {PARTNER_FEATURE_ENABLED ? '' : '(coming soon)'}
        </span>
      </SectionTitle>
      <Field
        label="Training partner’s name"
        value={partner.partnerName}
        onChange={(e) => update('partner', (p) => ({ ...p, partnerName: e.target.value }))}
        placeholder="Who are you building habits with?"
      />
      <p className="mt-3 text-sm text-zinc-400">Coming in a future update: share goals, see each other’s workouts, send encouragement and share meal ideas.</p>
      <p className="mt-1 text-xs text-zinc-500">{partner.activityFeed.length} activities saved and ready to share once partner sync launches.</p>
    </Card>
  )
}

function DataCard() {
  const { state, replaceAll, resetAll } = useStore()
  const fileRef = useRef(null)

  const exportData = () => {
    const blob = new Blob([JSON.stringify({ app: 'forge', version: 1, exportedAt: new Date().toISOString(), data: state }, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `forge-backup-${todayKey()}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  const importData = async (e) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    try {
      const parsed = JSON.parse(await file.text())
      if (parsed.app !== 'forge' || !parsed.data) throw new Error('Not a Forge backup')
      if (confirm('Replace all current data with this backup?')) replaceAll(parsed.data)
    } catch {
      alert('That file isn’t a valid Forge backup.')
    }
  }

  return (
    <Card>
      <SectionTitle>Your data</SectionTitle>
      <p className="mb-3 text-sm text-zinc-400">
        Everything is saved on this device only. Export a backup now and then, especially before changing phones.
      </p>
      <input ref={fileRef} type="file" accept="application/json,.json" className="hidden" onChange={importData} />
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={exportData}>
          <Download size={16} /> Export
        </Button>
        <Button variant="secondary" onClick={() => fileRef.current?.click()}>
          <Upload size={16} /> Import
        </Button>
      </div>
      <Button
        variant="danger"
        className="mt-2 w-full"
        onClick={() => confirm('Delete ALL Forge data on this device? This cannot be undone.') && resetAll()}
      >
        <Trash2 size={16} /> Reset all data
      </Button>
    </Card>
  )
}
