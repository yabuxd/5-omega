import { useEffect, useRef, useState } from 'react'
import { AlertTriangle, ChevronLeft, Mic } from 'lucide-react'
import { formatTimer } from '../utils/format'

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
      // Timeslice ensures chunks flush on stop (avoids empty blobs in Chromium).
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
      // Ignore double-stop.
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
