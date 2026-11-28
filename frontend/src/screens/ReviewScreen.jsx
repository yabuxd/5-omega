import { useMemo, useRef, useState } from 'react'
import { Baby, Check, ChevronLeft, ClipboardList, Droplets, Pause, Play, Users } from 'lucide-react'
import StatusBadge from '../components/StatusBadge'

const FIELD_META = [
  { key: 'household_members_count', label: 'Household Members', Icon: Users },
  { key: 'children_count', label: 'Children', Icon: Baby },
  { key: 'water_sanitation_notes', label: 'Water & Sanitation', Icon: Droplets },
  { key: 'additional_observations', label: 'Observations', Icon: ClipboardList },
]

export function ReviewScreen({
  draft,
  setDraft,
  fieldStatus,
  warnings,
  audioUrl,
  busy,
  error,
  onReextract,
  onSave,
  onBack,
}) {
  const [editingTranscript, setEditingTranscript] = useState(false)
  const [editingFields, setEditingFields] = useState(false)
  const audioRef = useRef(null)
  const [playing, setPlaying] = useState(false)

  const confidence = useMemo(() => {
    const values = Object.values(fieldStatus || {})
    if (!values.length) return 'Review needed'
    if (values.includes('uncertain')) return 'Needs check'
    if (values.filter((s) => s === 'extracted' || s === 'defaulted').length >= 3) {
      return 'High confidence'
    }
    return 'Review needed'
  }, [fieldStatus])

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-5 sm:px-6 md:px-8 md:py-8">
      <div className="mb-4 flex items-center gap-2 md:mb-6">
        <button type="button" onClick={onBack} className="text-[var(--fv-muted)]">
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-lg font-semibold md:text-2xl">Review & Edit</h2>
      </div>

      <div className="grid flex-1 gap-4 pb-28 md:grid-cols-2 md:gap-6 md:pb-24 lg:gap-8">
        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)] md:p-6">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-white md:text-base">Original Transcript</p>
            <button
              type="button"
              onClick={() => setEditingTranscript((v) => !v)}
              className="text-xs font-medium text-[var(--fv-red)]"
            >
              {editingTranscript ? 'Done' : 'Edit Transcript'}
            </button>
          </div>
          {audioUrl && (
            <div className="mb-3 flex items-center gap-2">
              <button
                type="button"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--fv-red)] text-white"
                onClick={() => {
                  const a = audioRef.current
                  if (!a) return
                  if (a.paused) {
                    a.play()
                    setPlaying(true)
                  } else {
                    a.pause()
                    setPlaying(false)
                  }
                }}
              >
                {playing ? <Pause size={16} /> : <Play size={16} />}
              </button>
              <audio
                ref={audioRef}
                src={audioUrl}
                onEnded={() => setPlaying(false)}
                className="hidden"
              />
              <span className="text-xs text-[var(--fv-muted)]">Play recording</span>
            </div>
          )}
          {editingTranscript ? (
            <textarea
              className="amharic min-h-28 w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-bg)] p-3 text-sm text-white outline-none focus:border-[var(--fv-red)] md:min-h-48"
              value={draft.edited_transcript}
              onChange={(e) =>
                setDraft((d) => ({ ...d, edited_transcript: e.target.value }))
              }
            />
          ) : (
            <p className="amharic text-sm text-[var(--fv-muted)] md:text-base">
              {draft.edited_transcript || '—'}
            </p>
          )}
          <button
            type="button"
            disabled={busy}
            onClick={onReextract}
            className="mt-3 text-xs font-semibold text-[var(--fv-red)] disabled:opacity-50"
          >
            Re-extract Fields
          </button>
        </section>

        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)] md:p-6">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-white md:text-base">Extracted Information</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
              <Check size={12} /> {confidence}
            </span>
          </div>

          <div className="mb-3 grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[var(--fv-muted)]">Household Ref</label>
              <div className="flex items-center gap-2">
                <input
                  disabled={!editingFields}
                  className="w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-bg)] px-3 py-2 text-sm disabled:opacity-80"
                  value={draft.household_ref || ''}
                  onChange={(e) => setDraft((d) => ({ ...d, household_ref: e.target.value }))}
                />
                <StatusBadge status={fieldStatus.household_ref} />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--fv-muted)]">Visit Date</label>
              <div className="flex items-center gap-2">
                <input
                  disabled={!editingFields}
                  type="date"
                  className="w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-bg)] px-3 py-2 text-sm disabled:opacity-80"
                  value={draft.visit_date || ''}
                  onChange={(e) => setDraft((d) => ({ ...d, visit_date: e.target.value }))}
                />
                <StatusBadge status={fieldStatus.visit_date} />
              </div>
            </div>
          </div>

          <ul className="grid gap-3 sm:grid-cols-2">
            {FIELD_META.map(({ key, label, Icon }) => (
              <li key={key} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--fv-bg)] text-[var(--fv-red)]">
                  <Icon size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <p className="text-xs text-[var(--fv-muted)]">{label}</p>
                    <StatusBadge status={fieldStatus[key]} />
                  </div>
                  {key.includes('count') ? (
                    <input
                      disabled={!editingFields}
                      type="number"
                      min="0"
                      className="w-full rounded-lg border border-[var(--fv-line)] bg-[var(--fv-bg)] px-2 py-1.5 text-sm disabled:opacity-80"
                      value={draft[key] ?? ''}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          [key]: e.target.value === '' ? null : Number(e.target.value),
                        }))
                      }
                    />
                  ) : (
                    <textarea
                      disabled={!editingFields}
                      className="amharic min-h-14 w-full rounded-lg border border-[var(--fv-line)] bg-[var(--fv-bg)] px-2 py-1.5 text-sm disabled:opacity-80"
                      value={draft[key] || ''}
                      onChange={(e) => setDraft((d) => ({ ...d, [key]: e.target.value }))}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </section>

        {!!warnings?.length && (
          <div className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-500/30 md:col-span-2">
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-300 ring-1 ring-amber-500/30 md:col-span-2">
            {error}
          </div>
        )}
      </div>

      <div className="sticky bottom-0 z-20 -mx-4 mt-auto border-t border-[var(--fv-line)] bg-[rgba(11,11,13,0.96)] px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 md:static md:mx-0 md:mt-6 md:rounded-2xl md:border md:px-0 md:py-0 md:backdrop-blur-none">
        <div className="mx-auto grid max-w-6xl grid-cols-2 gap-2 md:gap-3 md:p-4">
          <button
            type="button"
            onClick={() => setEditingFields((v) => !v)}
            className="rounded-2xl border border-[var(--fv-red)] py-3 text-sm font-semibold text-[var(--fv-red)]"
          >
            {editingFields ? 'Lock Fields' : 'Edit Fields'}
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={onSave}
            className="rounded-2xl bg-[var(--fv-red)] py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {busy ? 'Saving…' : 'Save Report'}
          </button>
        </div>
      </div>
    </div>
  )
}
