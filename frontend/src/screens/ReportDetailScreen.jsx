import { ChevronLeft, MessageSquare } from 'lucide-react'
import { formatWhen } from '../utils/format'

export function ReportDetailScreen({ report, onBack, onOpenChat }) {
  if (!report) return null
  return (
    <div className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
      <div className="mb-4 flex items-center justify-between gap-2">
        <button type="button" onClick={onBack} className="flex items-center gap-1 text-sm text-[var(--fv-muted)]">
          <ChevronLeft size={18} /> Back
        </button>
        <button
          type="button"
          onClick={() => onOpenChat?.(report)}
          className="flex items-center gap-1.5 rounded-xl bg-[var(--fv-red)] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 md:text-sm"
        >
          <MessageSquare size={15} />
          Ask About This Report
        </button>
      </div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-semibold md:text-3xl">{report.household_ref || 'Report'}</h2>
          <p className="text-xs text-[var(--fv-muted)] md:text-sm">{formatWhen(report.created_at)}</p>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-400">
          Completed
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)] md:p-6">
          <p className="mb-3 text-sm font-semibold md:text-base">Household Information</p>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-3"><dt className="text-[var(--fv-muted)]">Members</dt><dd>{report.household_members_count ?? '—'}</dd></div>
            <div className="flex justify-between gap-3"><dt className="text-[var(--fv-muted)]">Children</dt><dd>{report.children_count ?? '—'}</dd></div>
            <div><dt className="text-[var(--fv-muted)]">Water & Sanitation</dt><dd className="amharic mt-1">{report.water_sanitation_notes || '—'}</dd></div>
            <div><dt className="text-[var(--fv-muted)]">Observations</dt><dd className="amharic mt-1">{report.additional_observations || '—'}</dd></div>
          </dl>
        </section>
        <section className="rounded-2xl bg-[var(--fv-card)] p-4 ring-1 ring-[var(--fv-line)] md:p-6">
          <p className="mb-2 text-sm font-semibold md:text-base">Original Transcript</p>
          <p className="amharic text-sm text-[var(--fv-muted)]">
            {report.edited_transcript || report.raw_transcript || '—'}
          </p>
        </section>
      </div>
    </div>
  )
}
