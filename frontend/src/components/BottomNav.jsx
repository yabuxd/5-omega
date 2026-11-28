import { Home, FileText, User } from 'lucide-react'

const items = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'reports', label: 'Reports', Icon: FileText },
  { id: 'profile', label: 'Profile', Icon: User },
]

export default function BottomNav({ active, onChange }) {
  return (
    <nav className="absolute inset-x-0 bottom-0 z-20 border-t border-[var(--fv-line)] bg-[rgba(11,11,13,0.92)] backdrop-blur-md px-6 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2">
      <div className="flex items-center justify-between">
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
