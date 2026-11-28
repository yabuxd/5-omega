import { useMemo, useState } from 'react'
import { Check, ChevronLeft, ChevronRight, Download, MessageSquare, Search } from 'lucide-react'
import { formatWhen } from '../utils/format'

export function ReportsScreen({ reports, filter, setFilter, onOpen, onBack, onOpenChat }) {
  const [query, setQuery] = useState('')
  const [nowMs] = useState(() => Date.now())

  const filtered = useMemo(() => {
    const week = 7 * 24 * 3600 * 1000
    const month = 30 * 24 * 3600 * 1000
    const q = query.trim().toLowerCase()
    return reports.filter((r) => {
      if (filter !== 'all') {
        const t = new Date(r.created_at).getTime()
        if (Number.isNaN(t)) return false
        if (filter === 'week' && nowMs - t > week) return false
        if (filter === 'month' && nowMs - t > month) return false
      }
      if (!q) return true
      return [
        r.household_ref,
        r.water_sanitation_notes,
        r.additional_observations,
        r.edited_transcript,
      ].some((v) => String(v || '').toLowerCase().includes(q))
    })
  }, [reports, filter, query, nowMs])

  function exportCsv() {
    const cols = [
      'household_ref',
      'visit_date',
      'household_members_count',
      'children_count',
      'water_sanitation_notes',
      'additional_observations',
      'edited_transcript',
      'created_at',
    ]
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
    const rows = [
      cols.join(','),
      ...filtered.map((r) => cols.map((c) => esc(r[c])).join(',')),
    ].join('\n')
    const blob = new Blob(['\uFEFF' + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `fieldvoice-reports-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="mx-auto w-full max-w-5xl flex-1 px-4 py-6 sm:px-6 md:px-8 md:py-10">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 md:mb-6">
        <div className="flex items-center gap-2">
          <button type="button" onClick={onBack} className="text-[var(--fv-muted)] md:hidden">
            <ChevronLeft size={20} />
          </button>
          <h2 className="text-xl font-semibold md:text-3xl">My Reports</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onOpenChat?.(null)}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--fv-red)] px-3 py-1.5 text-xs font-semibold text-white transition hover:brightness-110 md:text-sm"
          >
            <MessageSquare size={15} />
            Report Chatbot
          </button>
          <button
            type="button"
            disabled={!filtered.length}
            onClick={exportCsv}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--fv-card)] px-3 py-1.5 text-xs font-semibold text-white ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)] disabled:opacity-40 md:text-sm"
          >
            <Download size={15} />
            Export CSV
          </button>
        </div>
      </div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {[
            ['all', 'All'],
            ['week', 'This Week'],
            ['month', 'This Month'],
          ].map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold md:px-4 md:text-sm ${
                filter === id
                  ? 'bg-[var(--fv-red)] text-white'
                  : 'bg-[var(--fv-card)] text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--fv-muted)]"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search household or notes…"
            className="w-full rounded-xl border border-[var(--fv-line)] bg-[var(--fv-card)] py-1.5 pl-8 pr-3 text-xs text-white placeholder:text-[var(--fv-muted)] focus:border-[var(--fv-red)] focus:outline-none md:text-sm"
          />
        </div>
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => onOpen(r)}
            className="flex w-full items-center gap-3 rounded-2xl bg-[var(--fv-card)] p-4 text-left ring-1 ring-[var(--fv-line)] transition hover:bg-[var(--fv-card-2)]"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-white">{r.household_ref || 'Untitled'}</p>
              <p className="text-xs text-[var(--fv-muted)]">{formatWhen(r.created_at)}</p>
            </div>
            <ChevronRight size={18} className="text-[var(--fv-muted)]" />
          </button>
        ))}
        {!filtered.length && (
          <p className="rounded-2xl bg-[var(--fv-card)] p-4 text-sm text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)] sm:col-span-2 lg:col-span-3">
            No reports in this filter.
          </p>
        )}
      </div>
    </div>
  )
}
