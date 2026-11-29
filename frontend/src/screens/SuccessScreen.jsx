import { Check } from 'lucide-react'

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
