const STYLES = {
  extracted: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
  missing: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
  uncertain: 'bg-red-500/15 text-red-400 border-red-500/30',
  defaulted: 'bg-sky-500/15 text-sky-400 border-sky-500/30',
  check: 'bg-red-500/15 text-red-400 border-red-500/30',
}

const LABELS = {
  extracted: 'Extracted',
  missing: 'Missing',
  uncertain: 'Check',
  defaulted: 'Defaulted',
  check: 'Check',
}

export default function StatusBadge({ status }) {
  const key = status || 'missing'
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${STYLES[key] || STYLES.missing}`}
    >
      {LABELS[key] || key}
    </span>
  )
}
