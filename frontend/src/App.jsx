import { useCallback, useEffect, useState } from 'react'
import { DesktopNav, MobileBottomNav } from './components/AppNav'
import { ReportChatDrawer } from './components/ReportChatDrawer'
import { HomeScreen } from './screens/HomeScreen'
import { ManualTranscriptFallback } from './screens/ManualTranscriptScreen'
import { ProfileScreen } from './screens/ProfileScreen'
import { RecordScreen } from './screens/RecordScreen'
import { ReportDetailScreen } from './screens/ReportDetailScreen'
import { ReportsScreen } from './screens/ReportsScreen'
import { ReviewScreen } from './screens/ReviewScreen'
import { SplashScreen } from './screens/SplashScreen'
import { SuccessScreen } from './screens/SuccessScreen'
import {
  chatReports,
  extractTranscript,
  getHealth,
  listReports,
  saveReport,
  transcribeAndExtract,
} from './api'

const DEMO_SCENARIOS = [
  'ቤት ቁጥር 1042። የቤተሰብ አባላት አምስት ናቸው። ልጆች ሁለት አሉ። ውሃ ከቧንቧ ይገኛል እና ሽንት ቤት አለ።',
  'የቤት ቁጥር ሃያ አንድ። ቤተሰብ አባላት ስምንት ናቸው። ህጻናት ሦስት አሉ።',
  'ቤት ቁጥር 901። ውሃ አቅርቦት ተቋርጧል። መጸዳጃ ቤት አልተገኘም።',
]
const DEMO_AMHARIC = DEMO_SCENARIOS[0]

const emptyDraft = () => ({
  household_ref: '',
  visit_date: '',
  household_members_count: null,
  children_count: null,
  water_sanitation_notes: '',
  additional_observations: '',
  raw_transcript: '',
  edited_transcript: '',
})

const emptyStatus = () => ({
  household_ref: 'missing',
  visit_date: 'missing',
  household_members_count: 'missing',
  children_count: 'missing',
  water_sanitation_notes: 'missing',
  additional_observations: 'missing',
})

export default function App() {
  const [screen, setScreen] = useState('splash')
  const [nav, setNav] = useState('home')
  const [reports, setReports] = useState([])
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const [draft, setDraft] = useState(emptyDraft)
  const [fieldStatus, setFieldStatus] = useState(emptyStatus)
  const [warnings, setWarnings] = useState([])
  const [audioUrl, setAudioUrl] = useState(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [asrReady, setAsrReady] = useState(false)
  const [demoIdx, setDemoIdx] = useState(0)
  const [chatOpen, setChatOpen] = useState(false)
  const [chatReport, setChatReport] = useState(null)

  const showNav = ['home', 'reports', 'profile'].includes(screen)
  const isSplash = screen === 'splash'

  const refreshReports = useCallback(async () => {
    try {
      const rows = await listReports()
      setReports(Array.isArray(rows) ? rows : [])
    } catch {
      // Supabase may be unset during UI-only demos
    }
  }, [])

  useEffect(() => {
    getHealth()
      .then((h) => setAsrReady(Boolean(h?.asr_configured)))
      .catch(() => setAsrReady(false))
  }, [screen])

  useEffect(() => {
    if (screen !== 'home' && screen !== 'reports') return
    let active = true
    listReports()
      .then((rows) => {
        if (active) setReports(Array.isArray(rows) ? rows : [])
      })
      .catch(() => {
        // Supabase may be unset during UI-only demos
      })
    return () => {
      active = false
    }
  }, [screen])

  useEffect(() => {
    return () => {
      if (audioUrl) URL.revokeObjectURL(audioUrl)
    }
  }, [audioUrl])

  function applyExtraction(payload, rawTranscript) {
    const fields = payload.fields || {}
    setDraft((d) => ({
      ...d,
      ...fields,
      household_ref: fields.household_ref || '',
      visit_date: fields.visit_date || '',
      water_sanitation_notes: fields.water_sanitation_notes || '',
      additional_observations: fields.additional_observations || '',
      raw_transcript: rawTranscript,
      edited_transcript: rawTranscript,
    }))
    setFieldStatus(payload.field_status || emptyStatus())
    setWarnings(payload.warnings || [])
  }

  function goManual(message) {
    setError(
      message ||
        'Voice ASR is offline. Paste Amharic text (or use the demo sample), then extract.',
    )
    setScreen('manual')
  }

  async function runDemoVoiceFallback(reason) {
    const sample = DEMO_SCENARIOS[demoIdx % DEMO_SCENARIOS.length]
    setDemoIdx((i) => i + 1)
    setBusy(true)
    try {
      const data = await extractTranscript(sample)
      applyExtraction(data, sample)
      setError(
        reason ||
          'Demo Mode (ASR offline): Your voice clip was kept for playback and a synthetic Amharic demo transcript was extracted into the form.',
      )
      setScreen('review')
    } catch (err) {
      goManual(err.message || reason)
    } finally {
      setBusy(false)
    }
  }

  async function processAudioFile(file) {
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(URL.createObjectURL(file))

    if (!asrReady) {
      await runDemoVoiceFallback(
        'Demo Mode (ASR offline): Voice clip recorded for playback; synthetic Amharic demo transcript extracted into the form. Edit before saving.',
      )
      return
    }

    setBusy(true)
    setError('')
    try {
      const data = await transcribeAndExtract(file)
      applyExtraction(data, data.raw_transcript || '')
      setScreen('review')
    } catch (err) {
      await runDemoVoiceFallback(
        `${err.message || 'Live ASR unavailable'} — switched to Demo Mode with synthetic Amharic transcript.`,
      )
    } finally {
      setBusy(false)
    }
  }

  async function onStopBlob(blob) {
    const file = new File([blob], `recording-${Date.now()}.webm`, {
      type: blob.type || 'audio/webm',
    })
    await processAudioFile(file)
  }

  function startVoiceFlow() {
    setError('')
    setScreen('record')
  }

  async function onManualExtract(text) {
    setBusy(true)
    setError('')
    try {
      const data = await extractTranscript(text)
      applyExtraction(data, text)
      setScreen('review')
    } catch (err) {
      setError(err.message || 'Extraction failed')
    } finally {
      setBusy(false)
    }
  }

  async function onReextract() {
    setBusy(true)
    setError('')
    try {
      const data = await extractTranscript(draft.edited_transcript || '')
      const fields = data.fields || {}
      setDraft((d) => ({
        ...d,
        ...fields,
        household_ref: fields.household_ref || '',
        visit_date: fields.visit_date || '',
        water_sanitation_notes: fields.water_sanitation_notes || '',
        additional_observations: fields.additional_observations || '',
      }))
      setFieldStatus(data.field_status || emptyStatus())
      setWarnings(data.warnings || [])
    } catch (err) {
      setError(err.message || 'Re-extract failed')
    } finally {
      setBusy(false)
    }
  }

  async function onSave() {
    setBusy(true)
    setError('')
    try {
      await saveReport({
        household_ref: draft.household_ref || '',
        visit_date: draft.visit_date || '',
        household_members_count: draft.household_members_count,
        children_count: draft.children_count,
        water_sanitation_notes: draft.water_sanitation_notes || '',
        additional_observations: draft.additional_observations || '',
        raw_transcript: draft.raw_transcript || '',
        edited_transcript: draft.edited_transcript || '',
      })
      await refreshReports()
      setScreen('success')
    } catch (err) {
      setError(err.message || 'Save failed')
    } finally {
      setBusy(false)
    }
  }

  function goNav(id) {
    setNav(id)
    setScreen(id === 'home' ? 'home' : id === 'reports' ? 'reports' : 'profile')
    setError('')
  }

  return (
    <div className="flex min-h-svh bg-[var(--fv-bg)] text-[var(--fv-text)]">
      {showNav && <DesktopNav active={nav} onChange={goNav} />}

      <div className="flex min-h-svh min-w-0 flex-1 flex-col">
        <main
          className={`relative flex min-h-0 flex-1 flex-col ${
            showNav ? 'pb-[4.75rem] md:pb-0' : ''
          }`}
        >
          {isSplash && (
            <SplashScreen
              onStart={() => {
                setScreen('home')
                setNav('home')
              }}
            />
          )}
          {screen === 'home' && (
            <HomeScreen
              recent={reports[0]}
              asrReady={asrReady}
              onRecord={startVoiceFlow}
              onPaste={() => goManual('')}
              onUpload={processAudioFile}
              onOpenReports={() => goNav('reports')}
              onOpenProfile={() => goNav('profile')}
            />
          )}
          {screen === 'record' && (
            <RecordScreen
              onBack={() => setScreen('home')}
              onStopBlob={onStopBlob}
              busy={busy}
              error={error}
            />
          )}
          {screen === 'manual' && (
            <ManualTranscriptFallback
              onBack={() => setScreen('home')}
              onSubmit={onManualExtract}
              error={error}
              demoText={DEMO_AMHARIC}
            />
          )}
          {screen === 'review' && (
            <ReviewScreen
              draft={draft}
              setDraft={setDraft}
              fieldStatus={fieldStatus}
              warnings={warnings}
              audioUrl={audioUrl}
              busy={busy}
              error={error}
              onReextract={onReextract}
              onSave={onSave}
              onBack={() => setScreen('home')}
            />
          )}
          {screen === 'success' && (
            <SuccessScreen
              onHome={() => {
                setDraft(emptyDraft())
                setFieldStatus(emptyStatus())
                setWarnings([])
                setScreen('home')
                setNav('home')
              }}
            />
          )}
          {screen === 'reports' && (
            <ReportsScreen
              reports={reports}
              filter={filter}
              setFilter={setFilter}
              onOpen={(r) => {
                setSelected(r)
                setScreen('detail')
              }}
              onBack={() => goNav('home')}
              onOpenChat={(r) => {
                setChatReport(r || null)
                setChatOpen(true)
              }}
            />
          )}
          {screen === 'detail' && (
            <ReportDetailScreen
              report={selected}
              onBack={() => setScreen('reports')}
              onOpenChat={(r) => {
                setChatReport(r || null)
                setChatOpen(true)
              }}
            />
          )}
          {screen === 'profile' && <ProfileScreen />}
        </main>

        {showNav && <MobileBottomNav active={nav} onChange={goNav} />}
      </div>

      <ReportChatDrawer
        open={chatOpen}
        report={chatReport}
        onClose={() => setChatOpen(false)}
        onAsk={chatReports}
      />
    </div>
  )
}
