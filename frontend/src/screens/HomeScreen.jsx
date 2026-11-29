import { useRef } from 'react'
import { Check, ChevronRight, FileText, Home as HomeIcon, Mic, Upload } from 'lucide-react'
import Logo from '../components/Logo'
import { formatWhen } from '../utils/format'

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
