import { Home, FileText, User } from 'lucide-react'
import Logo from './Logo'

const items = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'reports', label: 'Reports', Icon: FileText },
  { id: 'profile', label: 'Profile', Icon: User },
]

export function DesktopNav({ active, onChange }) {
  return (
    <aside className="hidden md:flex md:w-60 md:shrink-0 md:flex-col md:border-r md:border-[var(--fv-line)] md:bg-[var(--fv-surface)]">
      <div className="flex items-center gap-3 px-5 py-6">
        <Logo size={36} />
        <div>
          <p className="text-sm font-semibold text-white">FieldVoice</p>
          <p className="text-[11px] text-[var(--fv-muted)]">Field reports</p>
        </div>
      </div>
      <nav className="flex flex-1 flex-col gap-1 px-3">
        {items.map(({ id, label, Icon }) => {
          const on = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                on
                  ? 'bg-[var(--fv-red)]/15 text-[var(--fv-red)]'
                  : 'text-[var(--fv-muted)] hover:bg-[var(--fv-card)] hover:text-white'
              }`}
            >
              <Icon size={20} strokeWidth={on ? 2.4 : 1.8} />
              {label}
            </button>
          )
        })}
      </nav>
      <p className="px-5 py-4 text-[11px] text-[var(--fv-muted)]">v1.0 · Ethiopia</p>
    </aside>
  )
}

export function MobileBottomNav({ active, onChange }) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[var(--fv-line)] bg-[rgba(11,11,13,0.94)] backdrop-blur-md md:hidden px-4 pb-[max(0.55rem,env(safe-area-inset-bottom))] pt-2">
      <div className="mx-auto flex max-w-lg items-center justify-between">
        {items.map(({ id, label, Icon }) => {
          const on = active === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              className={`flex flex-1 flex-col items-center gap-1 py-1 text-xs transition ${
                on ? 'text-[var(--fv-red)]' : 'text-[var(--fv-muted)]'
              }`}
            >
              <Icon size={22} strokeWidth={on ? 2.4 : 1.8} />
              <span>{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
