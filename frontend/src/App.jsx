import { useCallback, useEffect, useState } from 'react'
import BottomNav from './components/BottomNav'
import {
  HomeScreen,
  ManualTranscriptFallback,
  ProfileScreen,
  RecordScreen,
  ReportDetailScreen,
  ReportsScreen,
  ReviewScreen,
  SplashScreen,
  SuccessScreen,
} from './components/screens'
import {
  extractTranscript,
  listReports,
  saveReport,
  transcribeAndExtract,
} from './api'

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

  const showNav = ['home', 'reports', 'profile'].includes(screen)

  const refreshReports = useCallback(async () => {
    try {
      const rows = await listReports()
      setReports(Array.isArray(rows) ? rows : [])
    } catch {
      // Supabase may be unset during UI-only demos
    }
  }, [])

  useEffect(() => {
    if (screen === 'home' || screen === 'reports') refreshReports()
  }, [screen, refreshReports])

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

  async function processAudioFile(file) {
    setBusy(true)
    setError('')
    if (audioUrl) URL.revokeObjectURL(audioUrl)
    setAudioUrl(URL.createObjectURL(file))
    try {
      const data = await transcribeAndExtract(file)
      applyExtraction(data, data.raw_transcript || '')
      setScreen('review')
    } catch (err) {
      setError(err.message || 'Transcription failed')
      if (err.status === 503) {
        setScreen('manual')
      } else {
        setScreen('manual')
      }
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
    <div className="flex min-h-svh items-center justify-center bg-[#050506] p-3 sm:p-6">
      <div className="relative h-[min(860px,100svh)] w-full max-w-[420px] overflow-hidden rounded-[2rem] border border-[var(--fv-line)] bg-[var(--fv-bg)] shadow-[0_30px_80px_rgba(0,0,0,0.55)]">
        {screen === 'splash' && (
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
            onRecord={() => {
              setError('')
              setScreen('record')
            }}
            onUpload={processAudioFile}
            onOpenReports={() => goNav('reports')}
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
          />
        )}
        {screen === 'detail' && (
          <ReportDetailScreen report={selected} onBack={() => setScreen('reports')} />
        )}
        {screen === 'profile' && <ProfileScreen />}

        {showNav && <BottomNav active={nav} onChange={goNav} />}
      </div>
    </div>
  )
}
