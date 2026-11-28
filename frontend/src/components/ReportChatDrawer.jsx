import { useEffect, useState } from 'react'
import { MessageSquare, Send, X } from 'lucide-react'

export function ReportChatDrawer({ open, report, onClose, onAsk }) {
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [messages, setMessages] = useState([])

  useEffect(() => {
    if (!open) return
    const scopeLabel = report
      ? `ይህን ሪፖርት (${report.household_ref || 'ቁጥር የለውም'})`
      : 'ሁሉንም የተቀመጡ ሪፖርቶች'
    setMessages([
      {
        role: 'bot',
        text: `ሰላም! ስለ ${scopeLabel} በአማርኛ ማንኛውንም ጥያቄ ይጠይቁኝ። መልሶቼ በSupabase ውስጥ ከተቀመጡ ትክክለኛ መረጃዎች ብቻ የተወሰዱ ናቸው።`,
      },
    ])
  }, [open, report])

  if (!open) return null

  const quickPrompts = report
    ? ['ሙሉ ዝርዝር አሳይ', 'የጎደለ መረጃ አለ?', 'ውሃ እና ንጽህና']
    : ['ሁሉንም ሪፖርቶች አጠቃልል', 'ሁሉንም ሙሉ ዝርዝር አሳይ', 'የጎደሉ መረጃዎች', 'ውሃ እና ንጽህና']

  async function send(text) {
    const q = (text ?? input).trim()
    if (!q || busy) return
    setInput('')
    setMessages((m) => [...m, { role: 'user', text: q }])
    setBusy(true)
    try {
      const res = await onAsk(q, report?.id || null)
      setMessages((m) => [...m, { role: 'bot', text: res.answer || 'መልስ አልተገኘም።' }])
    } catch (err) {
      setMessages((m) => [...m, { role: 'bot', text: `ስህተት: ${err.message || 'ሪፖርቶችን መፈለግ አልተቻለም።'}` }])
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
      <div className="flex h-full w-full max-w-md flex-col border-l border-[var(--fv-line)] bg-[var(--fv-bg)]">
        <div className="flex items-center justify-between border-b border-[var(--fv-line)] px-4 py-3">
          <div className="flex items-center gap-2">
            <MessageSquare size={18} className="text-[var(--fv-red)]" />
            <div>
              <p className="amharic text-sm font-semibold text-white">የሪፖርት ረዳት (Chatbot)</p>
              <p className="amharic text-[11px] text-[var(--fv-muted)]">
                {report ? `ሪፖርት: ${report.household_ref || 'ቁጥር የለውም'}` : 'ሁሉም የSupabase ሪፖርቶች'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-1 text-[var(--fv-muted)] hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 border-b border-[var(--fv-line)] px-4 py-2">
          {quickPrompts.map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => send(p)}
              className="amharic rounded-full bg-[var(--fv-card)] px-2.5 py-1 text-[11px] text-[var(--fv-muted)] ring-1 ring-[var(--fv-line)] hover:text-white"
            >
              {p}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`amharic max-w-[90%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-xs leading-relaxed md:text-sm ${
                m.role === 'user'
                  ? 'ml-auto bg-[var(--fv-red)] text-white'
                  : 'bg-[var(--fv-card)] text-white ring-1 ring-[var(--fv-line)]'
              }`}
            >
              {m.text}
            </div>
          ))}
          {busy && <p className="amharic text-xs text-[var(--fv-muted)]">ሪፖርቶችን በመፈለግ ላይ…</p>}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            send()
          }}
          className="flex items-center gap-2 border-t border-[var(--fv-line)] p-3"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="ስለ ሪፖርቶቹ በአማርኛ ይጠይቁ…"
            className="amharic flex-1 rounded-xl border border-[var(--fv-line)] bg-[var(--fv-card)] px-3 py-2 text-xs text-white placeholder:text-[var(--fv-muted)] focus:border-[var(--fv-red)] focus:outline-none md:text-sm"
          />
          <button
            type="submit"
            disabled={busy || !input.trim()}
            className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--fv-red)] text-white disabled:opacity-40"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </div>
  )
}
