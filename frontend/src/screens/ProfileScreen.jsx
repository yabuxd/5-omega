import { ChevronRight } from 'lucide-react'
import Logo from '../components/Logo'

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
