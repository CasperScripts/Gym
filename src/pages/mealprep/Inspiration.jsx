// Meal Inspiration: save meal ideas from TikTok / Instagram / YouTube.
// Links are stored as-is, never scraped. See lib/linkPreview.js for the
// future API integration point.

import { ExternalLink, Lightbulb, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Button, Card, EmptyState, Field, Select, Sheet, Tabs, TextArea } from '../../components/ui'
import { ACTIVITY_TYPES, recordActivity } from '../../features/partner/partnerService'
import { uid } from '../../lib/id'
import { detectPlatform, getPlatform, PLATFORMS, safeUrl } from '../../lib/linkPreview'
import { useStore } from '../../store/StoreContext'

const GOOD_FOR = ['Meal prep', 'Breakfast', 'Lunch', 'Dinner', 'Snack', 'Quick', 'Cheap', 'High protein']

export default function Inspiration() {
  const { state, update } = useStore()
  const [formOpen, setFormOpen] = useState(false)
  const [platform, setPlatform] = useState('all')

  const ideas = state.inspiration.filter((idea) => platform === 'all' || idea.platform === platform)

  const save = (idea) => {
    update('inspiration', (all) => [idea, ...all])
    recordActivity(update, ACTIVITY_TYPES.MEAL_IDEA_SHARED, { title: idea.title, platform: idea.platform })
  }

  return (
    <>
      <Button size="lg" className="w-full" onClick={() => setFormOpen(true)}>
        <Plus size={20} /> Save a meal idea
      </Button>

      <Tabs value={platform} onChange={setPlatform} tabs={[{ value: 'all', label: 'All' }, ...PLATFORMS]} />

      {ideas.length === 0 ? (
        <EmptyState icon={Lightbulb} title="No saved ideas yet">
          Seen a good high protein meal on TikTok, Instagram or YouTube? Paste the link here so you can find it on prep day.
        </EmptyState>
      ) : (
        ideas.map((idea) => {
          const p = getPlatform(idea.platform)
          return (
            <Card key={idea.id}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.color}`}>{p.label}</span>
                  <h3 className="mt-2 text-lg font-bold">{idea.title}</h3>
                  {idea.protein > 0 && <p className="text-sm font-semibold text-forge-300">{idea.protein}g protein</p>}
                </div>
                <button
                  type="button"
                  onClick={() => confirm('Delete this idea?') && update('inspiration', (all) => all.filter((i) => i.id !== idea.id))}
                  className="rounded-full p-2 text-zinc-500 hover:bg-zinc-800"
                  aria-label="Delete idea"
                >
                  <Trash2 size={16} />
                </button>
              </div>
              {idea.goodFor.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {idea.goodFor.map((tag) => (
                    <span key={tag} className="rounded-full bg-zinc-800 px-2.5 py-0.5 text-xs text-zinc-300">
                      {tag}
                    </span>
                  ))}
                </div>
              )}
              {idea.notes && <p className="mt-2 whitespace-pre-line text-sm text-zinc-400">{idea.notes}</p>}
              {idea.url && (
                <a
                  href={idea.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 flex h-11 items-center justify-center gap-2 rounded-xl bg-zinc-800 font-semibold hover:bg-zinc-700"
                >
                  <ExternalLink size={16} /> Open on {p.label}
                </a>
              )}
            </Card>
          )
        })
      )}

      <IdeaForm open={formOpen} onClose={() => setFormOpen(false)} onSave={save} />
    </>
  )
}

const EMPTY_IDEA = { title: '', url: '', platform: 'tiktok', protein: '', notes: '', goodFor: [] }

function IdeaForm({ open, onClose, onSave }) {
  const [form, setForm] = useState(EMPTY_IDEA)
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const onUrl = (e) => {
    const url = e.target.value
    setForm((f) => ({ ...f, url, platform: url ? detectPlatform(url) : f.platform }))
  }

  const toggleTag = (tag) =>
    setForm((f) => ({ ...f, goodFor: f.goodFor.includes(tag) ? f.goodFor.filter((t) => t !== tag) : [...f.goodFor, tag] }))

  const save = () => {
    if (!form.title.trim()) return alert('Give the idea a name, e.g. "Chicken burrito bowl".')
    const url = form.url.trim() ? safeUrl(form.url) : ''
    if (url === null) return alert('That link doesn’t look right. Copy it again from the app’s Share button.')
    onSave({
      id: uid(),
      title: form.title.trim(),
      url,
      platform: form.platform,
      protein: Number(form.protein) || 0,
      notes: form.notes.trim(),
      goodFor: form.goodFor,
      createdAt: Date.now(),
    })
    setForm(EMPTY_IDEA)
    onClose()
  }

  return (
    <Sheet open={open} title="Save meal idea" onClose={onClose}>
      <div className="space-y-3">
        <Field label="Meal name" value={form.title} onChange={set('title')} placeholder="Chicken burrito bowl" />
        <Field label="Link" type="url" inputMode="url" value={form.url} onChange={onUrl} placeholder="Paste a TikTok / Instagram / YouTube link" />
        <div className="grid grid-cols-2 gap-3">
          <Select label="Source" value={form.platform} onChange={set('platform')} options={PLATFORMS} />
          <Field label="Protein (g)" type="number" inputMode="decimal" value={form.protein} onChange={set('protein')} />
        </div>
        <div>
          <span className="mb-1 block text-sm text-zinc-400">Good for</span>
          <div className="flex flex-wrap gap-2">
            {GOOD_FOR.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => toggleTag(tag)}
                className={`rounded-full border px-3 py-1.5 text-sm ${
                  form.goodFor.includes(tag) ? 'border-forge-500 bg-forge-500/15 text-forge-300' : 'border-zinc-800 text-zinc-400'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>
        <TextArea label="Notes" value={form.notes} onChange={set('notes')} placeholder="Swap the sour cream for Greek yoghurt..." />
      </div>
      <Button size="lg" className="mt-4 w-full" onClick={save}>
        Save idea
      </Button>
    </Sheet>
  )
}
