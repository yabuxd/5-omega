import Logo from '../components/Logo'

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
