import { useState } from 'react'
import { ChevronLeft } from 'lucide-react'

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
