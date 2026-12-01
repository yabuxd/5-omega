import { useRef } from 'react'
import { BarChart2, ChevronRight, CloudUpload, FileText, Mic, Settings } from 'lucide-react'
import { formatWhen } from '../utils/format'

function WaveformMark({ className = '', color = 'currentColor' }) {
  const bars = [
    { x: 2, y: 10, h: 4 },
    { x: 6, y: 6, h: 12 },
    { x: 10, y: 2, h: 20 },
    { x: 14, y: 5, h: 14 },
    { x: 18, y: 8, h: 8 },
    { x: 22, y: 10, h: 4 },
  ]
  return (
    <svg viewBox="0 0 26 24" className={className} fill="none" aria-hidden="true">
      {bars.map((b) => (
        <rect key={b.x} x={b.x} y={b.y} width="2.5" height={b.h} rx="1.25" fill={color} />
      ))}
    </svg>
  )
}

export function HomeScreen({
  recent,
  onRecord,
  onUpload,
  onOpenReports,
  onOpenProfile,
  onPaste,
  asrReady,
}) {
  const fileRef = useRef(null)

  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col px-5 pb-6 pt-5 md:max-w-2xl md:px-8 md:py-10">
      {/* Top header */}
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <WaveformMark className="h-7 w-7 shrink-0" color="#e11d2e" />
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-none">
              Field<span className="text-[#e11d2e]">Voice</span>
            </h1>
            <p className="mt-1 text-[11px] tracking-wide text-[var(--fv-muted)]">
              Record • Transcribe • Analyze
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Profile and settings"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-[#16161b] text-white/85 ring-1 ring-white/10 transition hover:bg-[#1f1f26] hover:text-white"
        >
          <Settings size={18} />
        </button>
      </header>

      {/* Hero glowing waveform + mic */}
      <div className="relative my-6 flex flex-col items-center justify-center py-2 md:my-8">
        <svg
          viewBox="0 0 420 140"
          className="pointer-events-none absolute inset-x-0 top-1/2 h-36 w-full -translate-y-1/2 opacity-80"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="fv-wave-grad" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#e11d2e" stopOpacity="0.05" />
              <stop offset="30%" stopColor="#e11d2e" stopOpacity="0.45" />
              <stop offset="50%" stopColor="#ff2b3a" stopOpacity="0.8" />
              <stop offset="70%" stopColor="#e11d2e" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#e11d2e" stopOpacity="0.05" />
            </linearGradient>
          </defs>
          <path
            d="M0,78 C55,22 105,112 160,72 C205,40 235,104 285,68 C335,32 375,92 420,58"
            fill="none"
            stroke="url(#fv-wave-grad)"
            strokeWidth="2"
          />
          <path
            d="M0,62 C65,108 115,34 175,74 C225,106 255,34 315,74 C360,104 390,46 420,76"
            fill="none"
            stroke="url(#fv-wave-grad)"
            strokeWidth="1.5"
            opacity="0.7"
          />
          <path
            d="M0,70 C80,45 130,96 210,70 C290,44 345,92 420,66"
            fill="none"
            stroke="url(#fv-wave-grad)"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </svg>

        <button
          type="button"
          onClick={onRecord}
          aria-label="Start voice recording"
          className="relative z-10 flex h-28 w-28 items-center justify-center rounded-full bg-[radial-gradient(circle_at_50%_40%,#381116_0%,#150a0c_70%)] ring-1 ring-[#e11d2e]/45 shadow-[0_0_55px_rgba(225,29,46,0.38)] transition hover:scale-[1.03] active:scale-[0.98]"
        >
          <span className="pointer-events-none absolute inset-2 rounded-full ring-1 ring-[#e11d2e]/25" />
          <Mic size={40} className="text-[#ff2b3a] drop-shadow-[0_0_14px_rgba(225,29,46,0.6)]" />
        </button>
      </div>

      {/* Welcome text */}
      <div className="mb-6 text-center">
        <h2 className="text-2xl font-bold tracking-tight text-white md:text-3xl">Welcome Back!</h2>
        <p className="mt-1.5 text-sm text-[var(--fv-muted)]">
          Turn your voice into text effortlessly
        </p>
      </div>

      {/* Primary red pill CTA */}
      <button
        type="button"
        onClick={onRecord}
        className="mb-4 flex w-full items-center justify-between rounded-full bg-gradient-to-r from-[#ff2b3a] via-[#e11d2e] to-[#9f111f] px-5 py-4 text-white shadow-[0_12px_34px_rgba(225,29,46,0.42)] ring-1 ring-white/15 transition hover:brightness-110 active:scale-[0.99]"
      >
        <div className="flex items-center gap-3.5">
          <WaveformMark className="h-5 w-5 shrink-0" color="#ffffff" />
          <span className="h-5 w-px bg-white/30" />
          <span className="text-base font-semibold tracking-tight">
            {asrReady ? 'Record Voice' : 'Record (ASR off)'}
          </span>
        </div>
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-black/25 ring-1 ring-white/20">
          <ChevronRight size={17} />
        </span>
      </button>

      {/* Secondary 2-column action cards */}
      <div className="mb-4 grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#141419] px-4 py-4 ring-1 ring-white/10 transition hover:bg-[#1a1a22]"
        >
          <CloudUpload size={28} className="text-white/90" />
          <div className="flex w-full items-center justify-between">
            <span className="text-sm font-medium text-white">Upload Audio</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/70">
              <ChevronRight size={13} />
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={onPaste}
          className="flex flex-col items-center justify-between gap-3 rounded-2xl bg-[#141419] px-4 py-4 ring-1 ring-white/10 transition hover:bg-[#1a1a22]"
        >
          <FileText size={28} className="text-white/90" />
          <div className="flex w-full items-center justify-between">
            <span className="text-sm font-medium text-white">Paste Transcript</span>
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-white/70">
              <ChevronRight size={13} />
            </span>
          </div>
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

      {/* Bottom Your Reports card */}
      <button
        type="button"
        onClick={onOpenReports}
        className="flex w-full items-center justify-between gap-3 rounded-2xl bg-[#141419] p-4 text-left ring-1 ring-white/10 transition hover:bg-[#1a1a22]"
      >
        <div className="flex min-w-0 items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#2a1216] text-[#e11d2e] ring-1 ring-[#e11d2e]/25">
            <BarChart2 size={20} />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-white">Your Reports</p>
            <p className="truncate text-xs text-[var(--fv-muted)]">
              {recent
                ? `${recent.household_ref || 'Untitled report'} · ${formatWhen(recent.created_at)}`
                : 'No saved reports yet.'}
            </p>
          </div>
        </div>
        <span className="flex shrink-0 items-center gap-1 text-xs font-medium text-[#e11d2e]">
          See all <ChevronRight size={14} />
        </span>
      </button>
    </div>
  )
}
