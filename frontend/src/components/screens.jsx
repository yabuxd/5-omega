import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Droplets,
  Download,
  FileText,
  Home as HomeIcon,
  MessageSquare,
  Mic,
  Pause,
  Play,
  Search,
  Send,
  Upload,
  X,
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
    <div className="relative flex min-h-svh flex-1 flex-col items-center justify-center overflow-hidden bg-[var(--fv-bg)] px-6 py-12 text-center md:px-10">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.16]"
        style={{
          background:
            'radial-gradient(ellipse at 50% 18%, #e11d2e55, transparent 55%), linear-gradient(180deg, transparent 40%, #0b0b0d), url("data:image/svg+xml,%3Csvg width=\'160\' height=\'80\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M10 60 L40 30 L70 60 Z M90 65 L115 40 L140 65 Z\' fill=\'%23333\'/%3E%3C/svg%3E") bottom/min(900px,100%) no-repeat',
        }}
      />
      <div className="relative z-10 flex w-full max-w-md flex-col items-center gap-8 md:max-w-lg md:gap-10">
        <div className="flex flex-col items-center gap-5">
          <Logo size={96} className="drop-shadow-[0_12px_30px_rgba(225,29,46,0.35)] md:scale-110" />
          <div>
            <h1 className="text-3xl font-bold tracking-tight text-white md:text-5xl">FieldVoice</h1>
            <p className="mt-2 text-sm text-[var(--fv-muted)] md:text-base">
              Speak naturally. Record intelligently.
            </p>
          </div>
        </div>
        <div className="w-full space-y-4">
          <button
            type="button"
            onClick={onStart}
            className="w-full rounded-2xl bg-[var(--fv-red)] py-3.5 text-base font-semibold text-white shadow-[0_10px_30px_rgba(225,29,46,0.35)] transition hover:brightness-110 active:scale-[0.99] md:mx-auto md:max-w-xs"
          >
            Get Started
          </button>
          <p className="text-[11px] leading-relaxed text-[var(--fv-muted)] md:text-xs">
            Powered by Open Source AI for a Healthier Ethiopia
          </p>
        </div>
      </div>
    </div>
  )
}

export function HomeScreen({ recent, onRecord, onUpload, onOpenReports, onPaste, asrReady }) {
  const fileRef = useRef(null)
  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
      <header className="mb-6 flex items-center gap-3 md:mb-10">
        <Logo size={40} className="md:hidden" />
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--fv-red)] md:hidden">
            FieldVoice
          </p>
          <h2 className="text-xl font-semibold text-white md:text-3xl">
            Selam! Let&apos;s record your household visit.
          </h2>
          <p className="mt-1 hidden text-sm text-[var(--fv-muted)] md:block">
            Capture Amharic field notes, extract structured fields, and confirm before saving.
          </p>
          {!asrReady && (
            <p className="mt-2 text-xs text-amber-300/90">
              Voice ASR offline — use <span className="font-semibold">Paste Transcript</span> for the demo.
            </p>
          )}
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <button
            type="button"
            onClick={onRecord}
            className="mb-4 flex w-full items-center gap-4 rounded-3xl bg-gradient-to-br from-[#2a1216] to-[var(--fv-card)] p-5 text-left ring-1 ring-[var(--fv-red)]/40 transition hover:ring-[var(--fv-red)] md:p-7"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--fv-red)]/20 text-[var(--fv-red)] md:h-16 md:w-16">
              <HomeIcon size={28} />
            </div>
            <div>
              <p className="text-lg font-semibold text-white md:text-xl">New Household Report</p>
              <p className="text-sm text-[var(--fv-muted)]">Start a voice report</p>
            </div>
          </button>

          <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-3">
            <button
              type="button"
              onClick={onRecord}
              className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--fv-card)] px-3 py-5 ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)] md:flex-row md:justify-center md:gap-3 md:py-6"
            >
              <Mic className="text-[var(--fv-red)]" size={26} />
              <span className="text-sm font-medium">{asrReady ? 'Record Voice' : 'Record (ASR off)'}</span>
            </button>
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="flex flex-col items-center gap-2 rounded-2xl bg-[var(--fv-card)] px-3 py-5 ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)] md:flex-row md:justify-center md:gap-3 md:py-6"
            >
              <Upload className="text-[var(--fv-red)]" size={26} />
              <span className="text-sm font-medium">Upload Audio</span>
            </button>
            <button
              type="button"
              onClick={onPaste}
              className="col-span-2 flex flex-col items-center gap-2 rounded-2xl bg-[var(--fv-card)] px-3 py-5 ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)] md:col-span-1 md:flex-row md:justify-center md:gap-3 md:py-6"
            >
              <FileText className="text-[var(--fv-red)]" size={26} />
              <span className="text-sm font-medium">Paste Transcript</span>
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
        </div>

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold text-white md:text-base">Your Reports</h3>
            <button type="button" onClick={onOpenReports} className="text-xs text-[var(--fv-red)] md:text-sm">
              See all
            </button>
          </div>
          {recent ? (
            <button
              type="button"
              onClick={onOpenReports}
              className="flex w-full items-center gap-3 rounded-2xl bg-[var(--fv-card)] p-4 text-left ring-1 ring-[var(--fv-line)] md:p-5"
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
            <p className="rounded-2xl bg-[var(--fv-card)] p-4 text-sm text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)] md:p-5">
              No saved reports yet. Record a visit to get started.
            </p>
          )}
        </div>
      </div>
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
      // timeslice so chunks flush on stop (avoids empty blobs in Chromium)
      rec.start(250)
      setRecording(true)
      setElapsed(0)
      timerRef.current = setInterval(() => setElapsed((x) => x + 1), 1000)
    } catch (err) {
      const msg = err?.message || 'Microphone permission denied'
      setLocalError(`${msg}. Allow mic access, or use Upload / Paste Transcript.`)
    }
  }

  function stop() {
    if (timerRef.current) clearInterval(timerRef.current)
    setRecording(false)
    const rec = mediaRef.current
    if (!rec) return
    try {
      if (rec.state !== 'inactive') rec.requestData?.()
      rec.stop()
    } catch {
      // ignore double-stop
    }
  }

  const err = error || localError

  return (
    <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-6 sm:px-6 md:py-10">
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-[var(--fv-muted)]">
        <ChevronLeft size={18} /> Back
      </button>
      <h2 className="mb-8 text-center text-xl font-semibold md:text-2xl">Record Report</h2>

      <div className="relative mx-auto mb-6 flex h-44 w-44 items-center justify-center md:h-52 md:w-52">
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
          className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-[var(--fv-red)] text-white shadow-[0_0_40px_rgba(225,29,46,0.45)] transition active:scale-95 disabled:opacity-60 md:h-32 md:w-32"
        >
          <Mic size={40} />
        </button>
      </div>

      <div className="mb-4 flex h-10 items-end justify-center gap-1.5">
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
        className="mt-auto w-full rounded-2xl bg-[var(--fv-red)] py-3.5 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-40 md:mt-8"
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

export function ReportsScreen({ reports, filter, setFilter, onOpen, onBack, onOpenChat }) {
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const now = Date.now()
    const week = 7 * 24 * 3600 * 1000
    const month = 30 * 24 * 3600 * 1000
    const q = query.trim().toLowerCase()
    return reports.filter((r) => {
      if (filter !== 'all') {
        const t = new Date(r.created_at).getTime()
        if (Number.isNaN(t)) return false
        if (filter === 'week' && now - t > week) return false
        if (filter === 'month' && now - t > month) return false
      }
      if (!q) return true
      return [
        r.household_ref,
        r.water_sanitation_notes,
        r.additional_observations,
        r.edited_transcript,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    })
  }, [reports, filter, query])

  function exportCsv() {
    const cols = [
      'household_ref',
      'visit_date',
      'household_members_count',
      'children_count',
      'water_sanitation_notes',
      'additional_observations',
      'edited_transcript',
      'created_at',
    ]
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = [
      cols.join(','),
      ...filtered.map((r) => cols.map((c) => esc(r[c])).join(',')),
    ].join('\n')
    const blob = new Blob(['\uFEFF' + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fieldvoice-reports-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 md:mb-6">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBack} className="text-[var(--fv-muted)] md:hidden">
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-xl font-semibold md:text-3xl">My Reports</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenChat?.(null)}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--fv-red)] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 md:text-sm"
          >
            <MessageSquare size={15} />
            Report Chatbot
          </button>
          <button
            type="button"
            disabled={!filtered.length}
            onClick={exportCsv}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--fv-card)] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)] disabled:opacity-40 md:text-sm"
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All'],
            ['week', 'This Week'],
            ['month', 'This Month'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold md:px-4 md:text-sm ${
                filter === id
                  ? 'bg-[var(--fv-red)] text-white'
                  : 'bg-[var(--fv-card)] text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fv-muted)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search household or notes…"
            className="w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-card)] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-[var(--fv-muted)] focus:border-[var(--fv-red)] focus:outline-none md:text-sm"
          />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onOpen(r)}
            className="flex w-full items-center gap-3 rounded-2xl bg-[var(--fv-card)] p-4 text-left ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)]"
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
          <p className="rounded-2xl bg-[var(--fv-card)] p-4 text-sm text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)] sm:col-span-2 lg:col-span-3">
            No reports in this filter.
          </p>
        )}
      </div>
    </div>
  )
}

export function ReportDetailScreen({ report, onBack, onOpenChat }) {
  if (!report) return null
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
      <div className="mb-4 flex items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm text-[var(--fv-muted)]">
          <ChevronLeft size={18} /> Back
        </button>
        <button
          type="button"
          onClick={() => onOpenChat?.(report)}
          className="flex items-center gap-1.5 rounded-xl bg-[var(--fv-red)] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 md:text-sm"
        >
          <MessageSquare size={15} />
          Ask About This Report
        </button>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold md:text-3xl">{report.household_ref || 'Report'}</h2>
          <p className="text-xs text-[var(--fv-muted)] md:text-sm">{formatWhen(report.created_at)}</p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
          Completed
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)] md:p-6">
          <p className="mb-3 text-sm font-semibold md:text-base">Household Information</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-[var(--fv-muted)]">Members</dt><dd>{report.household_members_count ?? '—'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[var(--fv-muted)]">Children</dt><dd>{report.children_count ?? '—'}</dd></div>
            <div><dt className="text-[var(--fv-muted)]">Water & Sanitation</dt><dd className="amharic mt-1">{report.water_sanitation_notes || '—'}</dd></div>
            <div><dt className="text-[var(--fv-muted)]">Observations</dt><dd className="amharic mt-1">{report.additional_observations || '—'}</dd></div>
          </dl>
        </section>
        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)] md:p-6">
          <p className="mb-2 text-sm font-semibold md:text-base">Original Transcript</p>
          <p className="amharic text-sm text-[var(--fv-muted)]">
            {report.edited_transcript || report.raw_transcript || '—'}
          </p>
        </section>
      </div>
    </div>
  )
}

export function ReportChatDrawer({ open, report, onClose, onAsk }) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!open) return
    const scopeLabel = report
      ? `ይህን ሪፖርት (${report.household_ref || 'ቁጥር የለውም'})`
      : 'ሁሉንም የተቀመጡ ሪፖርቶች'
    setMessages([
      {
        role: 'bot',
        text: `ሰላም! ስለ ${scopeLabel} በአማርኛ ማንኛውንም ጥያቄ ይጠይቁኝ። መልሶቼ በSupabase ውስጥ ከተቀመጡ ትክክለኛ መረጃዎች ብቻ የተወሰዱ ናቸው።`,
      },
    ])
  }, [open, report])

  if (!open) return null

  const quickPrompts = report
    ? ['ሙሉ ዝርዝር አሳይ', 'የጎደለ መረጃ አለ?', 'ውሃ እና ንጽህና']
    : ['ሁሉንም ሪፖርቶች አጠቃልል', 'ሁሉንም ሙሉ ዝርዝር አሳይ', 'የጎደሉ መረጃዎች', 'ውሃ እና ንጽህና']

  async function send(text) {
    const q = (text ?? input).trim()
    if (!q || busy) return
    setInput('')
    setMessages((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const res = await onAsk(q, report?.id || null)
      setMessages((m) => [...m, { role: 'bot', text: res.answer || 'መልስ አልተገኘም።' }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'bot', text: `ስህተት: ${err.message || 'ሪፖርቶችን መፈለግ አልተቻለም።'}` }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--fv-line)] bg-[var(--fv-bg)]">
        <div className="flex items-center justify-between border-b border-[var(--fv-line)] px-4 py-3">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-[var(--fv-red)]" />
            <div>
              <p className="amharic text-sm font-semibold text-white">የሪፖርት ረዳት (Chatbot)</p>
              <p className="amharic text-[11px] text-[var(--fv-muted)]">
                {report ? `ሪፖርት: ${report.household_ref || 'ቁጥር የለውም'}` : 'ሁሉም የSupabase ሪፖርቶች'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[var(--fv-muted)] hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[var(--fv-line)] px-4 py-2">
          {quickPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => send(p)}
              className="amharic rounded-full bg-[var(--fv-card)] px-2.5 py-1 text-[11px] text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)] hover:text-white"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`amharic max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs leading-relaxed md:text-sm ${
                m.role === 'user'
                  ? 'ml-auto bg-[var(--fv-red)] text-white'
                  : 'bg-[var(--fv-card)] text-white ring-1 ring-[var(--fv-line)]'
              }`}
            >
              {m.text}
            </div>
          ))}
          {busy && <p className="amharic text-xs text-[var(--fv-muted)]">ሪፖርቶችን በመፈለግ ላይ…</p>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
          className="flex items-center gap-2 border-t border-[var(--fv-line)] p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ስለ ሪፖርቶቹ በአማርኛ ይጠይቁ…"
            className="amharic flex-1 rounded-xl border border-[var(--fv-line)] bg-[var(--fv-card)] px-3 py-2 text-xs text-white placeholder:text-[var(--fv-muted)] focus:border-[var(--fv-red)] focus:outline-none md:text-sm"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--fv-red)] text-white disabled:opacity-40"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  )
}

export function SuccessScreen({ onHome }) {
  const bits = Array.from({ length: 14 }, (_, i) => i)
  return (
    <div className="relative flex min-h-svh flex-1 flex-col items-center justify-center overflow-hidden px-6 py-12 text-center md:px-10">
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
      <div className="relative z-10 w-full max-w-md">
        <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-emerald-500 text-white shadow-[0_0_40px_rgba(34,197,94,0.35)]">
          <Check size={48} strokeWidth={3} />
        </div>
        <h2 className="mb-2 text-2xl font-bold text-white md:text-3xl">Report Saved!</h2>
        <p className="mb-8 text-sm text-[var(--fv-muted)] md:text-base">
          Your household report has been successfully saved.
        </p>
        <button
          type="button"
          onClick={onHome}
          className="w-full max-w-xs rounded-2xl bg-[var(--fv-red)] py-3.5 font-semibold text-white md:mx-auto md:block"
        >
          Back to Home
        </button>
      </div>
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
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:px-6 md:px-8 md:py-10">
      <div className="mb-6 flex items-center gap-3 md:mb-8">
        <Logo size={48} />
        <div>
          <h2 className="text-xl font-semibold md:text-3xl">Profile</h2>
          <p className="text-sm text-[var(--fv-muted)]">Settings & info</p>
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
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
      <div className="mt-8 rounded-2xl bg-[var(--fv-card)] p-4 text-center ring-1 ring-[var(--fv-line)] md:mt-10">
        <p className="text-sm font-semibold">FieldVoice v1.0.0</p>
        <p className="mt-1 text-xs text-[var(--fv-muted)]">Built for a healthier Ethiopia</p>
      </div>
    </div>
  )
}

export function ManualTranscriptFallback({ onSubmit, onBack, error, demoText = '' }) {
  const [text, setText] = useState('')
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-6 sm:px-6 md:py-10">
      <button type="button" onClick={onBack} className="mb-4 flex items-center gap-1 text-sm text-[var(--fv-muted)]">
        <ChevronLeft size={18} /> Back
      </button>
      <h2 className="mb-2 text-xl font-semibold md:text-2xl">Paste Transcript</h2>
      <p className="mb-4 text-sm text-[var(--fv-muted)]">
        Paste or type Amharic visit notes, then extract fields. (Voice ASR needs a Colab tunnel in
        <code className="mx-1 text-[var(--fv-red)]">ASR_ENDPOINT_URL</code>.)
      </p>
      {error && (
        <div className="mb-3 rounded-xl bg-amber-500/10 px-3 py-2 text-sm text-amber-300 ring-1 ring-amber-500/30">
          {error}
        </div>
      )}
      {demoText && (
        <button
          type="button"
          onClick={() => setText(demoText)}
          className="mb-3 self-start text-xs font-semibold text-[var(--fv-red)]"
        >
          Insert demo Amharic sample
        </button>
      )}
      <textarea
        className="amharic mb-4 min-h-48 w-full flex-1 rounded-2xl border border-[var(--fv-line)] bg-[var(--fv-card)] p-4 text-sm outline-none focus:border-[var(--fv-red)] md:min-h-72"
        placeholder="የቤተሰብ አባላት…"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <button
        type="button"
        disabled={!text.trim()}
        onClick={() => onSubmit(text.trim())}
        className="w-full rounded-2xl bg-[var(--fv-red)] py-3.5 font-semibold text-white disabled:opacity-40 md:max-w-xs"
      >
        Extract Fields
      </button>
    </div>
  )
}
