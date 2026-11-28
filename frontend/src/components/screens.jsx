import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  FileText,
  Home as HomeIcon,
  Mic,
  Pause,
  Play,
  Upload,
  Users,
  Baby,
  ClipboardList,
  AlertTriangle,
} from 'lucide-react'
import Logo from './Logo'
import StatusBadge from './StatusBadge'

function formatTimer(sec) {
  const s = Math.max(0, Math.floor(sec))
  const m = String(Math.floor(s / 60)).padStart(2, '0')
  const r = String(s % 60).padStart(2, '0')
  return `${m}:${r}`
}

function formatWhen(iso) {
  if (!iso) return '—'
  try {
    const d = new Date(iso)
    return d.toLocaleString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

export function SplashScreen({ onStart }) {
  return (
    <div className="relative flex h-full flex-col items-center justify-between overflow-hidden bg-[var(--fv-bg)] px-8 pb-10 pt-16 text-center">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.14]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 20%, #e11d2e55, transparent 55%), linear-gradient(180deg, transparent, #0b0b0d), url("data:image/svg+xml,%3Csvg width=\'160\' height=\'80\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M10 60 L40 30 L70 60 Z M90 65 L115 40 L140 65 Z\' fill=\'%23333\'/%3E%3C/svg%3E") bottom/contain no-repeat',
        }}
      />
      <div className="relative z-10 mt-10 flex flex-col items-center gap-5">
        <Logo size={96} className="drop-shadow-[0_12px_30px_rgba(225,29,46,0.35)]" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">FieldVoice</h1>
          <p className="mt-2 text-sm text-[var(--fv-muted)]">
            Speak naturally. Record intelligently.
          </p>
        </div>
      </div>
      <div className="relative z-10 w-full space-y-4">
        <button
          type="button"
          onClick={onStart}
          className="w-full rounded-2xl bg-[var(--fv-red)] py-3.5 text-base font-semibold text-white shadow-[0_10px_30px_rgba(225,29,46,0.35)] transition hover:brightness-110 active:scale-[0.99]"
        >
          Get Started
        </button>
        <p className="text-[11px] leading-relaxed text-[var(--fv-muted)]">
          Powered by Open Source AI for a Healthier Ethiopia
        </p>
      </div>
    </div>
  )
}

export function HomeScreen({ recent, onRecord, onUpload, onOpenReports }) {
  const fileRef = useRef(null)
  return (
    <div className="flex h-full flex-col bg-[var(--fv-bg)] px-5 pb-24 pt-8">
      <header className="mb-6 flex items-center gap-3">
        <Logo size={40} />
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--fv-red)]">
            FieldVoice
          </p>
          <h2 className="text-xl font-semibold text-white">Selam! Let&apos;s record your household visit.</h2>
        </div>
      </header>

      <button
        type="button"
        onClick={onRecord}
        className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-br from-[#2a1216] to-[var(--fv-card)] p-5 text-left ring-1 ring-[var(--fv-red)]/40 transition hover:ring-[var(--fv-red)]"
      >
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--fv-red)]/20 text-[var(--fv-red)]">
          <HomeIcon size={28} />
        </div>
        <div>
          <p className="text-lg font-semibold text-white">New Household Report</p>
          <p className="text-sm text-[var(--fv-muted)]">Start a voice report</p>
        </div>
      </button>

      <div className="mb-6 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onRecord}
          className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--fv-card)] px-3 py-5 ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)]"
        >
          <Mic className="text-[var(--fv-red)]" size={26} />
          <span className="text-sm font-medium">Record Voice</span>
        </button>
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--fv-card)] px-3 py-5 ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)]"
        >
          <Upload className="text-[var(--fv-red)]" size={26} />
          <span className="text-sm font-medium">Upload Audio</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept="audio/*,.wav,.mp3,.webm,.m4a,.ogg"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) onUpload(f)
            e.target.value = ''
          }}
        />
      </div>

      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white">Your Reports</h3>
        <button type="button" onClick={onOpenReports} className="text-xs text-[var(--fv-red)]">
          See all
        </button>
      </div>
      {recent ? (
        <button
          type="button"
          onClick={onOpenReports}
          className="mt-3 flex items-center gap-3 rounded-2xl bg-[var(--fv-card)] p-4 text-left ring-1 ring-[var(--fv-line)]"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
            <Check size={18} />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-white">
              {recent.household_ref || 'Untitled report'}
            </p>
            <p className="text-xs text-[var(--fv-muted)]">{formatWhen(recent.created_at)}</p>
          </div>
          <ChevronRight size={18} className="text-[var(--fv-muted)]" />
        </button>
      ) : (
        <p className="mt-3 rounded-2xl bg-[var(--fv-card)] p-4 text-sm text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)]">
          No saved reports yet. Record a visit to get started.
        </p>
      )}
    </div>
  )
}

export function RecordScreen({ onBack, onStopBlob, busy, error }) {
  const [recording, setRecording] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [localError, setLocalError] = useState('')
  const mediaRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)

  useEffect(() => () => {
    if (timerRef.current) clearInterval(timerRef.current)
    mediaRef.current?.stream?.getTracks?.().forEach((t) => t.stop())
  }, [])

  async function start() {
    setLocalError('')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : 'audio/webm'
      const rec = new MediaRecorder(stream, { mimeType: mime })
      chunksRef.current = []
      rec.ondataavailable = (e) => {
        if (e.data.size) chunksRef.current.push(e.data)
      }
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: mime })
        stream.getTracks().forEach((t) => t.stop())
        onStopBlob(blob)
      }
      mediaRef.current = rec
      rec.start()
      setRecording(true)
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed((x) => x + 1), 1000)
    } catch {
      setLocalError('Microphone permission denied. You can still upload audio or type a transcript.')
    }
  }

  function stop() {
    if (timerRef.current) clearInterval(timerRef.current)
    setRecording(false)
    mediaRef.current?.stop()
  }

  const err = error || localError

  return (
    <div className="flex h-full flex-col bg-[var(--fv-bg)] px-5 pb-8 pt-6">
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-[var(--fv-muted)]">
        <ChevronLeft size={18} /> Back
      </button>
      <h2 className="mb-8 text-center text-xl font-semibold">Record Report</h2>

      <div className="relative mx-auto mb-6 flex h-44 w-44 items-center justify-center">
        {recording && (
          <>
            <span className="pulse-ring absolute inset-0 rounded-full bg-[var(--fv-red)]/30" />
            <span className="pulse-ring absolute inset-3 rounded-full bg-[var(--fv-red)]/20" style={{ animationDelay: '0.4s' }} />
          </>
        )}
        <button
          type="button"
          disabled={busy}
          onClick={() => (recording ? stop() : start())}
          className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-[var(--fv-red)] text-white shadow-[0_0_40px_rgba(225,29,46,0.45)] transition active:scale-95 disabled:opacity-60"
        >
          <Mic size={40} />
        </button>
      </div>

      <div className="mb-4 flex items-end justify-center gap-1.5 h-10">
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <span
            key={i}
            className={`wave-bar w-1.5 rounded-full bg-[var(--fv-red)] ${recording ? 'opacity-100' : 'opacity-30'}`}
            style={{
              height: `${14 + ((i * 7) % 22)}px`,
              animationDelay: `${i * 0.08}s`,
              animationPlayState: recording ? 'running' : 'paused',
            }}
          />
        ))}
      </div>

      <p className="mb-6 text-center font-mono text-2xl tracking-widest text-white">
        {formatTimer(elapsed)} <span className="text-[var(--fv-muted)]">/ 02:00</span>
      </p>

      <div className="mb-6 rounded-2xl bg-[var(--fv-card)] px-4 py-3 text-center text-sm text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)]">
        Speak naturally in Amharic about the household visit.
      </div>

      {err && (
        <div className="mb-4 flex items-start gap-2 rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-300 ring-1 ring-amber-500/30">
          <AlertTriangle size={16} className="mt-0.5 shrink-0" />
          <span>{err}</span>
        </div>
      )}

      <button
        type="button"
        disabled={!recording || busy}
        onClick={stop}
        className="mt-auto w-full rounded-2xl bg-[var(--fv-red)] py-3.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? 'Processing…' : 'Stop Recording'}
      </button>
    </div>
  )
}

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
    <div className="flex h-full flex-col overflow-hidden bg-[var(--fv-bg)]">
      <div className="flex items-center gap-2 px-4 pb-2 pt-5">
        <button type="button" onClick={onBack} className="text-[var(--fv-muted)]">
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-lg font-semibold">Review & Edit</h2>
      </div>

      <div className="flex-1 space-y-4 overflow-y-auto px-4 pb-36">
        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)]">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-sm font-semibold text-white">Original Transcript</p>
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
              className="amharic min-h-28 w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-bg)] p-3 text-sm text-white outline-none focus:border-[var(--fv-red)]"
              value={draft.edited_transcript}
              onChange={(e) =>
                setDraft((d) => ({ ...d, edited_transcript: e.target.value }))
              }
            />
          ) : (
            <p className="amharic text-sm text-[var(--fv-muted)]">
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

        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)]">
          <div className="mb-3 flex items-center justify-between gap-2">
            <p className="text-sm font-semibold text-white">Extracted Information</p>
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-emerald-400">
              <Check size={12} /> {confidence}
            </span>
          </div>

          <div className="mb-3 space-y-2">
            <label className="block text-xs text-[var(--fv-muted)]">Household Ref</label>
            <div className="flex items-center gap-2">
              <input
                disabled={!editingFields}
                className="w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-bg)] px-3 py-2 text-sm disabled:opacity-80"
                value={draft.household_ref || ''}
                onChange={(e) => setDraft((d) => ({ ...d, household_ref: e.target.value }))}
              />
              <StatusBadge status={fieldStatus.household_ref} />
            </div>
            <label className="block text-xs text-[var(--fv-muted)]">Visit Date</label>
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

          <ul className="space-y-3">
            {FIELD_META.map(({ key, label, Icon }) => (
              <li key={key} className="flex items-start gap-3">
                <div className="mt-0.5 flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--fv-bg)] text-[var(--fv-red)]">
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
          <div className="rounded-xl bg-red-500/10 px-3 py-2 text-sm text-red-300 ring-1 ring-red-500/30">
            {warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        )}
        {error && (
          <div className="rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-300 ring-1 ring-amber-500/30">
            {error}
          </div>
        )}
      </div>

      <div className="absolute inset-x-0 bottom-0 space-y-2 border-t border-[var(--fv-line)] bg-[rgba(11,11,13,0.95)] px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="grid grid-cols-2 gap-2">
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

export function ReportsScreen({ reports, filter, setFilter, onOpen, onBack }) {
  const filtered = useMemo(() => {
    if (filter === 'all') return reports
    const now = Date.now()
    const week = 7 * 24 * 3600 * 1000
    const month = 30 * 24 * 3600 * 1000
    return reports.filter((r) => {
      const t = new Date(r.created_at).getTime()
      if (Number.isNaN(t)) return false
      if (filter === 'week') return now - t <= week
      if (filter === 'month') return now - t <= month
      return true
    })
  }, [reports, filter])

  return (
    <div className="flex h-full flex-col bg-[var(--fv-bg)] px-5 pb-24 pt-6">
      <div className="mb-4 flex items-center gap-2">
        <button type="button" onClick={onBack} className="text-[var(--fv-muted)] md:hidden">
          <ChevronLeft size={20} />
        </button>
        <h2 className="text-xl font-semibold">My Reports</h2>
      </div>
      <div className="mb-4 flex gap-2">
        {[
          ['all', 'All'],
          ['week', 'This Week'],
          ['month', 'This Month'],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setFilter(id)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
              filter === id
                ? 'bg-[var(--fv-red)] text-white'
                : 'bg-[var(--fv-card)] text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="space-y-2 overflow-y-auto">
        {filtered.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onOpen(r)}
            className="flex w-full items-center gap-3 rounded-2xl bg-[var(--fv-card)] p-4 text-left ring-1 ring-[var(--fv-line)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-white">{r.household_ref || 'Untitled'}</p>
              <p className="text-xs text-[var(--fv-muted)]">{formatWhen(r.created_at)}</p>
            </div>
            <ChevronRight size={18} className="text-[var(--fv-muted)]" />
          </button>
        ))}
        {!filtered.length && (
          <p className="rounded-2xl bg-[var(--fv-card)] p-4 text-sm text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)]">
            No reports in this filter.
          </p>
        )}
      </div>
    </div>
  )
}

export function ReportDetailScreen({ report, onBack }) {
  if (!report) return null
  return (
    <div className="flex h-full flex-col overflow-y-auto bg-[var(--fv-bg)] px-5 pb-10 pt-6">
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-[var(--fv-muted)]">
        <ChevronLeft size={18} /> Back
      </button>
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-xl font-semibold">{report.household_ref || 'Report'}</h2>
          <p className="text-xs text-[var(--fv-muted)]">{formatWhen(report.created_at)}</p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
          Completed
        </span>
      </div>
      <section className="mb-4 rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)]">
        <p className="mb-3 text-sm font-semibold">Household Information</p>
        <dl className="space-y-2 text-sm">
          <div className="flex justify-between gap-3"><dt className="text-[var(--fv-muted)]">Members</dt><dd>{report.household_members_count ?? '—'}</dd></div>
          <div className="flex justify-between gap-3"><dt className="text-[var(--fv-muted)]">Children</dt><dd>{report.children_count ?? '—'}</dd></div>
          <div><dt className="text-[var(--fv-muted)]">Water & Sanitation</dt><dd className="amharic mt-1">{report.water_sanitation_notes || '—'}</dd></div>
          <div><dt className="text-[var(--fv-muted)]">Observations</dt><dd className="amharic mt-1">{report.additional_observations || '—'}</dd></div>
        </dl>
      </section>
      <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)]">
        <p className="mb-2 text-sm font-semibold">Original Transcript</p>
        <p className="amharic text-sm text-[var(--fv-muted)]">
          {report.edited_transcript || report.raw_transcript || '—'}
        </p>
      </section>
    </div>
  )
}

export function SuccessScreen({ onHome }) {
  const bits = Array.from({ length: 14 }, (_, i) => i)
  return (
    <div className="relative flex h-full flex-col items-center justify-center overflow-hidden bg-[var(--fv-bg)] px-8 text-center">
      {bits.map((i) => (
        <span
          key={i}
          className="confetti-bit absolute top-24 h-2 w-2 rounded-sm"
          style={{
            left: `${8 + ((i * 6.5) % 84)}%`,
            background: ['#e11d2e', '#22c55e', '#f59e0b', '#38bdf8', '#a78bfa'][i % 5],
            animationDelay: `${i * 0.05}s`,
          }}
        />
      ))}
      <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_40px_rgba(34,197,94,0.35)]">
        <Check size={48} strokeWidth={3} />
      </div>
      <h2 className="mb-2 text-2xl font-bold text-white">Report Saved!</h2>
      <p className="mb-8 text-sm text-[var(--fv-muted)]">
        Your household report has been successfully saved.
      </p>
      <button
        type="button"
        onClick={onHome}
        className="w-full max-w-xs rounded-2xl bg-[var(--fv-red)] py-3.5 font-semibold text-white"
      >
        Back to Home
      </button>
    </div>
  )
}

export function ProfileScreen() {
  const rows = [
    { label: 'Language', value: 'Amharic' },
    { label: 'About FieldVoice', value: '' },
    { label: 'Help & Support', value: '' },
    { label: 'Privacy Policy', value: '' },
    { label: 'Terms of Service', value: '' },
  ]
  return (
    <div className="flex h-full flex-col bg-[var(--fv-bg)] px-5 pb-24 pt-8">
      <div className="mb-6 flex items-center gap-3">
        <Logo size={48} />
        <div>
          <h2 className="text-xl font-semibold">Profile</h2>
          <p className="text-sm text-[var(--fv-muted)]">Settings & info</p>
        </div>
      </div>
      <div className="space-y-2">
        {rows.map((r) => (
          <div
            key={r.label}
            className="flex items-center justify-between rounded-2xl bg-[var(--fv-card)] px-4 py-3.5 ring-1 ring-[var(--fv-line)]"
          >
            <span className="text-sm">{r.label}</span>
            <span className="text-sm text-[var(--fv-muted)]">{r.value || <ChevronRight size={16} />}</span>
          </div>
        ))}
      </div>
      <div className="mt-auto rounded-2xl bg-[var(--fv-card)] p-4 text-center ring-1 ring-[var(--fv-line)]">
        <p className="text-sm font-semibold">FieldVoice v1.0.0</p>
        <p className="mt-1 text-xs text-[var(--fv-muted)]">Built for a healthier Ethiopia</p>
      </div>
    </div>
  )
}

export function ManualTranscriptFallback({ onSubmit, onBack, error }) {
  const [text, setText] = useState('')
  return (
    <div className="flex h-full flex-col bg-[var(--fv-bg)] px-5 pb-8 pt-6">
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-[var(--fv-muted)]">
        <ChevronLeft size={18} /> Back
      </button>
      <h2 className="mb-2 text-xl font-semibold">Paste Transcript</h2>
      <p className="mb-4 text-sm text-[var(--fv-muted)]">
        ASR is unavailable. Paste or type the Amharic visit notes, then extract fields.
      </p>
      <textarea
        className="amharic mb-4 min-h-48 w-full flex-1 rounded-2xl border border-[var(--fv-line)] bg-[var(--fv-card)] p-4 text-sm outline-none focus:border-[var(--fv-red)]"
        placeholder="የቤተሰብ አባላት…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      {error && <p className="mb-3 text-sm text-amber-300">{error}</p>}
      <button
        type="button"
        disabled={!text.trim()}
        onClick={() => onSubmit(text.trim())}
        className="w-full rounded-2xl bg-[var(--fv-red)] py-3.5 font-semibold text-white disabled:opacity-40"
      >
        Extract Fields
      </button>
    </div>
  )
}
