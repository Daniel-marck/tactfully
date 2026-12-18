"use client"

import React, { useState, useEffect, useRef } from 'react'
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

const supabase = createClient()

const SITUATIONS = [
  'Chasing a late payment',
  'Pushing back on scope creep',
  'Responding to a lowball offer',
  'Following up on no response',
  'Saying no / declining the ask',
  'A general difficult message',
]

const SITUATION_LABELS: Record<string, string> = {
  'Chasing a late payment': 'Late payment',
  'Pushing back on scope creep': 'Scope creep',
  'Responding to a lowball offer': 'Lowball offer',
  'Following up on no response': 'No response',
  'Saying no / declining the ask': 'Saying no',
  'A general difficult message': 'Something else',
}

const TONES = [
  { label: 'Diplomatic', value: 'Diplomatic and warm, but clear' },
  { label: 'Firm', value: 'Firm and direct, no fluff' },
  { label: 'Formal', value: 'Formal and businesslike' },
]

const OPTIONS_SEPARATOR = '\n\n---\n\n'
const FREE_DAILY_LIMIT = 3

type AgreementComparison = {
  changeStatus: 'no_clear_change' | 'possible_change' | 'clear_change' | 'cannot_determine'
  agreedTerms: string[]
  changes: { term: string; agreed: string; requested: string; evidence: string; impact: string; certainty: 'explicit' | 'inferred' | 'unclear' }[]
  missingInformation: string[]
}

type SavedDraft = {
  id: string
  user_id: string
  original_message: string
  user_context: string | null
  situation: string
  tone: string
  generated_reply: string
  analysis: {
    summary: string
    situation: string
    riskFlags: string[]
    recommendedStrategy: string
    boundaryToProtect: string
    agreementComparison?: AgreementComparison
    replyOptions?: { approach: string; bestWhen: string }[]
  } | null
  created_at: string
}


const QUICK_START_STEPS = [
  'Paste the client message',
  'Add the agreed terms (optional)',
  'Choose the situation and tone',
  'Review, edit, and copy',
]

function SealIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5">
      <path
        d="M12 2L14.5 8.5L21 9.5L16 14L17.5 21L12 17.5L6.5 21L8 14L3 9.5L9.5 8.5L12 2Z"
        fill="#F5EFE1"
        opacity="0.9"
      />
    </svg>
  )
}

function Postmark({ label }: { label: string }) {
  return (
    <div
      className="absolute -top-4 -right-3 w-16 h-16 rounded-full flex flex-col items-center justify-center rotate-[8deg] select-none"
      style={{
        border: '1.5px solid rgba(184,114,42,0.55)',
        background: 'rgba(245,239,225,0.9)',
        boxShadow: '0 4px 10px rgba(27,42,58,0.15)',
      }}
    >
      <span
        className="uppercase leading-none"
        style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 7, letterSpacing: '0.1em', color: '#B8722A' }}
      >
        Tactfully
      </span>
      <span
        className="leading-none mt-0.5"
        style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 9, color: '#1B2A3A' }}
      >
        {label}
      </span>
    </div>
  )
}

function InfoIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" className="w-3.5 h-3.5">
      <circle cx="10" cy="10" r="9" stroke="currentColor" strokeWidth="1.4" />
      <path d="M10 9v5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="10" cy="6.3" r="1" fill="currentColor" />
    </svg>
  )
}

function InfoPopover({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLSpanElement>(null)


  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <span className="relative inline-flex items-center" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label="More information"
        className="inline-flex items-center justify-center rounded-full"
        style={{ color: '#B8722A', opacity: 0.75 }}
      >
        <InfoIcon />
      </button>
      {open && (
        <div
          className="absolute z-20 top-full left-0 mt-2 w-56 rounded-md p-3 text-[12px] leading-relaxed shadow-lg"
          style={{ background: '#1B2A3A', color: '#F5EFE1', fontFamily: "var(--font-work-sans), sans-serif" }}
        >
          {text}
        </div>
      )}
    </span>
  )
}

function EyeIcon({ open }: { open: boolean }) {
  return open ? (
    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
      <path
        d="M1 10s3-6 9-6 9 6 9 6-3 6-9 6-9-6-9-6Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  ) : (
    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4">
      <path
        d="M2.5 2.5l15 15M8.3 8.4a2.5 2.5 0 0 0 3.4 3.4M5.6 5.7C3.3 7 1 10 1 10s3 6 9 6c1.6 0 3-.4 4.2-1M15 14c1.9-1.3 3-3 3-3s-3-6-9-6c-.7 0-1.4.1-2 .3"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function DraftForm() {
  const [incomingMessage, setIncomingMessage] = useState('')
  const [userContext, setUserContext] = useState('')
  const [selectedDraftId, setSelectedDraftId] = useState<string | null>(null)
  const [savingDraft, setSavingDraft] = useState(false)
  const [deletingDraftId, setDeletingDraftId] = useState<string | null>(null)
  const [situation, setSituation] = useState(SITUATIONS[0])
  const [tone, setTone] = useState(TONES[0].value)
  const [draftOptions, setDraftOptions] = useState<string[]>([])
  const [analysis, setAnalysis] = useState<{
    summary: string
    situation: string
    riskFlags: string[]
    recommendedStrategy: string
    boundaryToProtect: string
    agreementComparison?: AgreementComparison
    replyOptions?: { approach: string; bestWhen: string }[]
  } | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saveNotice, setSaveNotice] = useState<string | null>(null)
  const [limitReached, setLimitReached] = useState(false)
  const [draftsRemaining, setDraftsRemaining] = useState<number | null>(null)
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null)

  const [user, setUser] = useState<User | null>(null)
  const [plan, setPlan] = useState<'free' | 'pro'>('free')
  const [draftsList, setDraftsList] = useState<SavedDraft[]>([])

  const [showAuthModal, setShowAuthModal] = useState(false)
  const [authEmail, setAuthEmail] = useState('')
  const [authPassword, setAuthPassword] = useState('')
  const [showAuthPassword, setShowAuthPassword] = useState(false)
  const [isSignUpMode, setIsSignUpMode] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [authLoading, setAuthLoading] = useState(false)


  useEffect(() => {
    const handleUserChange = async (currentUser: User | null) => {
      setUser(currentUser)
      if (currentUser) {
        const { data: profile } = await supabase
          .from('profiles')
           .select('plan, draft_count, last_draft_date')
          .eq('id', currentUser.id)
          .single()
        const currentPlan = profile?.plan === 'pro' ? 'pro' : 'free'
        setPlan(currentPlan)
        if (currentPlan === 'pro') {
          setDraftsRemaining(null)
          setLimitReached(false)
        } else {
          const todayUtc = new Date().toISOString().slice(0, 10)
          const usedToday = profile?.last_draft_date === todayUtc ? (profile?.draft_count ?? 0) : 0
          const remaining = Math.max(0, FREE_DAILY_LIMIT - usedToday)
          setDraftsRemaining(remaining)
          setLimitReached(remaining === 0)
        }

        const { data: drafts } = await supabase
          .from('drafts')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(20)
        setDraftsList(drafts || [])
      } else {
        setPlan('free')
        setDraftsList([])
        setDraftsRemaining(null)
        setLimitReached(false)
      }
    }

    async function initUser() {
      const { data: { session } } = await supabase.auth.getSession()
      handleUserChange(session?.user || null)
    }
    initUser()

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user || null
      window.setTimeout(() => {
        void handleUserChange(currentUser)
      }, 0)
    })

    return () => subscription.unsubscribe()
  }, [])

  const handleSelectDraft = (draft: SavedDraft) => {
    setSelectedDraftId(draft.id)
    setIncomingMessage(draft.original_message)
    setUserContext(draft.user_context || '')
    setSituation(draft.situation)
    setTone(draft.tone)
    setAnalysis(draft.analysis || null)
    setDraftOptions(
      draft.generated_reply.includes(OPTIONS_SEPARATOR)
        ? draft.generated_reply.split(OPTIONS_SEPARATOR)
        : [draft.generated_reply]
    )
    setLimitReached(false)
    setError(null)
    setSaveNotice(null)
  }

  const handleNewDraft = () => {
    setSelectedDraftId(null)
    setIncomingMessage('')
    setUserContext('')
    setSituation(SITUATIONS[0])
    setTone(TONES[0].value)
    setDraftOptions([])
    setAnalysis(null)
    setLimitReached(false)
    setError(null)
    setSaveNotice(null)
  }

  const handleAuthAction = async (e: React.FormEvent) => {
    e.preventDefault()
    setAuthError(null)
    setAuthLoading(true)
    try {
      if (isSignUpMode) {
        const { error } = await supabase.auth.signUp({ email: authEmail, password: authPassword })
        if (error) throw error
        alert('Check your inbox to verify your email.')
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: authEmail, password: authPassword })
        if (error) throw error
      }
      setShowAuthModal(false)
      setAuthEmail('')
      setAuthPassword('')
      setShowAuthPassword(false)
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    handleNewDraft()
  }

  const handleDraftReply = async () => {
    if (!incomingMessage.trim()) {
      setError('Paste the client message first.')
      return
    }
    if (!user) {
      setShowAuthModal(true)
      return
    }

    setLoading(true)
    setError(null)
    setSaveNotice(null)
    setLimitReached(false)
    setDraftOptions([])
    setAnalysis(null)

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: incomingMessage, tone, situation, userContext }),
      })
      const data = await response.json()

      if (response.status === 403 && data.error === 'limit_reached') {
        setLimitReached(true)
        return
      }
      if (!response.ok) throw new Error(data.message || data.error || 'Server returned an error')

      const replies: string[] = Array.isArray(data.replies) && data.replies.length > 0
        ? data.replies
        : [data.reply]

      const conversationAnalysis = {
        ...data.analysis,
        replyOptions: Array.isArray(data.replyOptions)
          ? data.replyOptions.map((option: { approach: string; bestWhen: string }) => ({
              approach: option.approach,
              bestWhen: option.bestWhen,
            }))
          : [],
      }
      setDraftOptions(replies)
      setAnalysis(conversationAnalysis)
      setDraftsRemaining(typeof data.draftsRemaining === 'number' ? data.draftsRemaining : null)

      const { data: savedDraft, error: saveError } = await supabase.from('drafts').insert({
        user_id: user.id,
        original_message: incomingMessage,
        user_context: userContext,
        situation,
        tone,
        generated_reply: replies.join(OPTIONS_SEPARATOR),
        analysis: conversationAnalysis,
      }).select('id').single()
      if (saveError) {
        console.error('Could not save Tactfully conversation:', saveError)
        setError('Your replies are ready, but this conversation could not be saved. Copy the reply before leaving this page.')
        return
      }

      setSelectedDraftId(savedDraft.id)
      const { data: updatedDrafts } = await supabase
        .from('drafts')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(20)
      setDraftsList(updatedDrafts || [])
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong drafting that. Try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleSaveEdits = async () => {
    if (!user || !selectedDraftId) return
    setSavingDraft(true)
    setError(null)
    setSaveNotice(null)
    const { error: updateError } = await supabase
      .from('drafts')
      .update({ generated_reply: draftOptions.join(OPTIONS_SEPARATOR) })
      .eq('id', selectedDraftId)
      .eq('user_id', user.id)
    if (updateError) {
      setError('Could not save your edits. Please try again.')
    } else {
      setSaveNotice('Your edited replies have been saved.')
      const { data } = await supabase.from('drafts').select('*').order('created_at', { ascending: false }).limit(20)
      setDraftsList(data || [])
    }
    setSavingDraft(false)
  }

  const handleDeleteDraft = async (draftId: string) => {
    if (!user || deletingDraftId || !window.confirm('Delete this saved conversation? This cannot be undone.')) return
    setDeletingDraftId(draftId)
    const { error: deleteError } = await supabase
      .from('drafts').delete().eq('id', draftId).eq('user_id', user.id)
    if (deleteError) {
      setError('Could not delete that conversation. Please try again.')
    } else {
      setDraftsList((items) => items.filter((item) => item.id !== draftId))
      if (selectedDraftId === draftId) handleNewDraft()
    }
    setDeletingDraftId(null)
  }

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text)
    setCopiedIndex(index)
    setTimeout(() => setCopiedIndex((current) => (current === index ? null : current)), 1800)
  }

  const todayStamp = new Date().toLocaleDateString('en-US', { month: 'short', day: '2-digit' })

  return (
    <div
      className="min-h-screen w-full"
      style={{ background: '#1B2A3A', color: '#F5EFE1' }}
    >
      <style jsx global>{`
        @keyframes stamp {
          from { transform: scale(0) rotate(-25deg); }
          to { transform: scale(1) rotate(8deg); }
        }
        @keyframes rise {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .seal-anim { animation: stamp 0.5s cubic-bezier(.2,1.4,.4,1) forwards; }
        .rise-anim { animation: rise 0.4s ease forwards; }
        .paper-scroll::-webkit-scrollbar { width: 6px; height: 6px; }
        .paper-scroll::-webkit-scrollbar-thumb { background: rgba(36,48,59,0.25); border-radius: 3px; }
      `}</style>

      <header
        className="h-14 px-5 sm:px-6 flex items-center justify-between shrink-0 border-b"
        style={{ borderColor: 'rgba(245,239,225,0.1)', background: 'rgba(0,0,0,0.15)' }}
      >
        <span
          className="font-bold tracking-widest"
          style={{ fontFamily: "var(--font-plex-mono), monospace", color: '#B8722A', fontSize: 15, letterSpacing: '0.12em' }}
        >
          TACTFULLY
        </span>
        <div className="flex items-center gap-3">
          <span
            className="uppercase px-2 py-1 rounded"
            style={{
              fontFamily: "var(--font-plex-mono), monospace",
              fontSize: 9,
              letterSpacing: '0.1em',
              color: plan === 'pro' ? '#1B2A3A' : '#B8C2CE',
              background: plan === 'pro' ? '#B8722A' : 'rgba(245,239,225,0.08)',
            }}
          >
            {plan === 'pro' ? 'Pro' : 'Free'}
          </span>
          {user ? (
            <button
              onClick={handleSignOut}
              className="text-[13px] hover:underline"
              style={{ color: '#B8C2CE', fontFamily: "var(--font-work-sans), sans-serif" }}
            >
              Sign out
            </button>
          ) : (
            <button
              onClick={() => { setIsSignUpMode(false); setShowAuthModal(true) }}
              className="text-[13px] px-3 py-1.5 rounded-md font-semibold"
              style={{ background: '#B8722A', color: '#fff', fontFamily: "var(--font-work-sans), sans-serif" }}
            >
              Sign in
            </button>
          )}
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 lg:flex lg:gap-6 lg:items-start">
        <aside className="lg:w-56 lg:shrink-0 mb-5 lg:mb-0">
          <div className="flex items-center justify-between mb-2.5">
            <span
              className="uppercase"
              style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 10, letterSpacing: '0.12em', color: '#B8C2CE' }}
            >
              Filed letters
            </span>
            {user && (
              <button
                onClick={handleNewDraft}
                className="text-[11px] font-semibold"
                style={{ color: '#B8722A', fontFamily: "var(--font-work-sans), sans-serif" }}
              >
                + New
              </button>
            )}
          </div>

          {!user ? (
            <div
              className="rounded-md p-4 text-[12px]"
              style={{ background: 'rgba(245,239,225,0.06)', color: '#B8C2CE', fontFamily: "var(--font-work-sans), sans-serif" }}
            >
              Sign in to analyze a client message, understand the situation, and prepare a considered response.
            </div>
          ) : draftsList.length === 0 ? (
            <div
              className="rounded-md p-4 text-[12px]"
              style={{ background: 'rgba(245,239,225,0.06)', color: '#B8C2CE', fontFamily: "var(--font-work-sans), sans-serif" }}
            >
              Your saved conversations will appear here. Analyze a message to create your first one.
            </div>
          ) : (
            <div className="flex lg:flex-col gap-2 overflow-x-auto lg:overflow-x-visible lg:max-h-[70vh] lg:overflow-y-auto paper-scroll pb-1">
              {draftsList.map((draft) => (
                <div key={draft.id} className="flex shrink-0 w-52 lg:w-full items-stretch gap-1 rounded-md" style={{ background: 'rgba(245,239,225,0.06)' }}>
                  <button
                    onClick={() => handleSelectDraft(draft)}
                    className="min-w-0 flex-1 text-left px-3 py-2.5 transition-colors"
                  >
                  <span
                    className="block uppercase mb-0.5"
                    style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 9, letterSpacing: '0.08em', color: '#B8722A' }}
                  >
                    {SITUATION_LABELS[draft.situation] || draft.situation}
                  </span>
                  <span className="block text-[12px] truncate" style={{ color: '#F5EFE1', fontFamily: "var(--font-work-sans), sans-serif" }}>
                    {draft.original_message}
                  </span>
                  <span className="block text-[10px] mt-1" style={{ color: '#6B7A8C', fontFamily: "var(--font-plex-mono), monospace" }}>
                    {new Date(draft.created_at).toLocaleDateString()}
                  </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteDraft(draft.id)}
                    disabled={deletingDraftId === draft.id}
                    aria-label="Delete saved conversation"
                    title="Delete saved conversation"
                    className="px-2 text-[11px] self-stretch"
                    style={{ color: '#D99A79' }}
                  >
                    {deletingDraftId === draft.id ? '…' : 'Delete'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </aside>

        <div className="flex-1 lg:grid lg:grid-cols-2 lg:gap-6 lg:items-start">
          <div className="lg:col-span-2 mb-4">
            <div
              className="rounded-md border px-4 py-3 text-sm"
              style={{
                background: 'rgba(184,114,42,0.08)',
                borderColor: 'rgba(184,114,42,0.35)',
                color: '#F5EFE1',
                fontFamily: "var(--font-work-sans), sans-serif",
              }}
            >
              <div className="mb-2 font-semibold" style={{ color: '#F5EFE1' }}>
                Quick start
              </div>
              <div className="flex flex-wrap gap-2">
                {QUICK_START_STEPS.map((step, index) => (
                  <span
                    key={step}
                    className="rounded-full border px-2.5 py-1 text-[11px]"
                    style={{
                      borderColor: 'rgba(255,255,255,0.12)',
                      background: 'rgba(255,255,255,0.02)',
                      color: '#E8E0D4',
                    }}
                  >
                    {index + 1}. {step}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div
            className="relative rounded-md p-5 sm:p-6 shadow-2xl w-full max-h-[70vh] lg:max-h-[80vh] overflow-y-auto paper-scroll lg:sticky lg:top-6"
            style={{ background: '#F5EFE1', color: '#24303B', transform: 'rotate(-0.4deg)' }}
          >
            <div
              className="absolute -top-2.5 left-6 w-11 h-5 -rotate-3"
              style={{ background: 'rgba(184,114,42,0.35)', border: '1px solid rgba(184,114,42,0.5)' }}
            />

            <span className="block mb-3.5 uppercase" style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 10, letterSpacing: '0.14em', color: '#B8722A' }}>
              The message
            </span>
            <textarea
              value={incomingMessage}
              maxLength={8000}
              onChange={(e) => setIncomingMessage(e.target.value)}
              placeholder={`Paste what the client actually said... e.g. "Hey, can you just knock the price down a bit?"`}
              className="w-full min-h-[120px] sm:min-h-[150px] bg-transparent border-none outline-none resize-y"
              style={{ fontFamily: "var(--font-work-sans), sans-serif", fontSize: 15, lineHeight: 1.55, color: '#24303B' }}
            />

            <div className="mt-5">
              <label htmlFor="project-context" className="mb-2 block uppercase" style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 10, letterSpacing: '0.14em', color: '#B8722A' }}>
                Agreed terms & project context (optional)
              </label>
              <textarea
                id="project-context"
                value={userContext}
                maxLength={2000}
                onChange={(e) => setUserContext(e.target.value)}
                placeholder="What was agreed? Add scope, deliverables, price, deadline, revision limit, or payment terms. Include only details relevant to this client message."
                className="w-full min-h-[76px] rounded-md p-3 outline-none resize-y"
                style={{ background: 'rgba(255,255,255,0.55)', border: '1px solid rgba(36,48,59,0.15)', color: '#24303B', fontFamily: "var(--font-work-sans), sans-serif", fontSize: 13, lineHeight: 1.5 }}
              />
              <p className="mt-1 text-[11px] leading-relaxed" style={{ color: '#6B7A8C' }}>Tactfully compares the client’s request only against the details you enter here. If terms are missing, it will say it cannot determine whether the request changes the agreement.</p>
              <p className="mt-1 text-[10px] text-right" style={{ color: '#6B7A8C' }}>{userContext.length}/2,000</p>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-1.5 mb-3.5">
                <span className="uppercase" style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 10, letterSpacing: '0.14em', color: '#B8722A' }}>
                  Situation
                </span>
                <InfoPopover text="Situation tells the AI what kind of conversation this is -- a late payment, a lowball offer, and so on -- so it can shape the reply around the right context." />
              </div>
              <div className="flex flex-wrap gap-2">
                {SITUATIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSituation(s)}
                    className="rounded-full px-3.5 py-1.5 text-[13px] transition-all"
                    style={situation === s
                      ? { background: '#1B2A3A', color: '#F5EFE1', border: '1px solid #1B2A3A' }
                      : { background: 'transparent', color: '#24303B', border: '1px solid rgba(36,48,59,0.18)' }}
                  >
                    {SITUATION_LABELS[s]}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-5">
              <div className="flex items-center gap-1.5 mb-3.5">
                <span className="uppercase" style={{ fontFamily: "var(--font-plex-mono), monospace", fontSize: 10, letterSpacing: '0.14em', color: '#B8722A' }}>
                  Tone
                </span>
                <InfoPopover text="Tone sets how the reply should sound -- Diplomatic keeps it warm, Firm is direct with no fluff, Formal keeps it strictly businesslike." />
              </div>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.value}
                    type="button"
                    onClick={() => setTone(t.value)}
                    className="rounded-full px-3.5 py-1.5 text-[13px] transition-all"
                    style={tone === t.value
                      ? { background: '#1B2A3A', color: '#F5EFE1', border: '1px solid #1B2A3A' }
                      : { background: 'transparent', color: '#24303B', border: '1px solid rgba(36,48,59,0.18)' }}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={handleDraftReply}
              disabled={loading}
              className="mt-6 w-full py-[15px] rounded-md font-semibold text-[15px] text-white transition-all active:scale-[0.99] disabled:cursor-not-allowed"
              style={{ background: loading ? '#8a8a8a' : '#B8722A', fontFamily: "var(--font-work-sans), sans-serif" }}
            >
              {loading ? 'Comparing terms...' : user ? 'Compare terms & draft replies' : 'Sign in to analyze a message'}
            </button>

            {error && (
              <div className="text-center mt-4 text-[13px]" style={{ color: '#6B7A8C', fontFamily: "var(--font-work-sans), sans-serif" }}>
                {error}
              </div>
            )}
            {saveNotice && (
              <div role="status" className="text-center mt-3 text-[12px]" style={{ color: '#9FC6A5', fontFamily: "var(--font-work-sans), sans-serif" }}>
                {saveNotice}
              </div>
            )}

            {draftsRemaining !== null && !limitReached && plan !== 'pro' && (
              <div className="text-center mt-3 text-[12px]" style={{ color: '#6B7A8C', fontFamily: "var(--font-work-sans), sans-serif" }}>
                {draftsRemaining} free {draftsRemaining === 1 ? 'analysis' : 'analyses'} remaining
              </div>
            )}
          </div>

          {(draftOptions.length > 0 || limitReached) && (
            <div className="mt-5 lg:mt-0 flex flex-col gap-4">
              {limitReached && plan !== 'pro' && (
                <div className="rise-anim relative rounded-md p-6 text-center lg:sticky lg:top-6" style={{ background: '#24303B', color: '#F5EFE1' }}>
                  <div className="mb-2 font-semibold" style={{ fontFamily: "var(--font-newsreader), serif", fontSize: 18 }}>
                    You've used today's free analyses
                  </div>
                  <p className="mb-5 text-[14px]" style={{ fontFamily: "var(--font-work-sans), sans-serif", color: '#B8C2CE' }}>
                    Your free allowance resets daily at 00:00 UTC. Paid plans are not available yet.
                  </p>

                  <p className="text-[13px] leading-relaxed" style={{ color: '#B8C2CE', fontFamily: "var(--font-work-sans), sans-serif" }}>
                    Paid plans are being prepared. We will open upgrades only when recurring billing and account controls are ready. Your saved conversations remain available.
                  </p>
                </div>
              )}

              {analysis && (
                <section className="mb-4 rounded-md p-5 sm:p-6" style={{ background: '#E9E3D5', color: '#24303B' }}>
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-xs font-bold uppercase tracking-[0.12em]" style={{ color: '#B8722A' }}>Conversation intelligence</span>
                    <span className="rounded-full px-2.5 py-1 text-[10px] uppercase tracking-wide" style={{ background: '#1B2A3A', color: '#F5EFE1' }}>{analysis.situation}</span>
                  </div>
                  <p className="text-sm leading-relaxed">{analysis.summary}</p>
                  {analysis.agreementComparison && (
                    <div className="mt-4 rounded-md p-4" style={{ background: 'rgba(255,255,255,0.72)', border: '1px solid rgba(36,48,59,0.12)' }}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-xs font-bold uppercase tracking-wide">Agreement check</h3>
                        <span className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide" style={{
                          background: analysis.agreementComparison.changeStatus === 'clear_change' ? '#F5D9CF' : '#E8E2D6',
                          color: '#24303B',
                        }}>
                          {{
                            clear_change: 'Clear change',
                            possible_change: 'Possible change',
                            no_clear_change: 'No clear change',
                            cannot_determine: 'Cannot determine',
                          }[analysis.agreementComparison.changeStatus]}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed" style={{ color: '#59636B' }}>
                        {analysis.agreementComparison.changeStatus === 'cannot_determine'
                          ? 'There is not enough agreement information to compare this request. Add the relevant agreed terms before treating it as a scope or commercial change.'
                          : analysis.agreementComparison.changeStatus === 'no_clear_change'
                            ? 'The supplied context does not show a material change. Check that the context includes the latest agreed terms.'
                            : analysis.agreementComparison.changeStatus === 'possible_change'
                              ? 'The request may differ from the supplied terms, but the available evidence is incomplete.'
                              : 'The supplied context explicitly conflicts with part of the client request. Review the evidence below before responding.'}
                      </p>
                      {analysis.agreementComparison.changes.length > 0 && (
                        <div className="mt-3 space-y-3">
                          {analysis.agreementComparison.changes.map((change, index) => (
                            <div key={index} className="border-t pt-3" style={{ borderColor: 'rgba(36,48,59,0.12)' }}>
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-sm font-semibold">{change.term}</span>
                                <span className="text-[10px] uppercase tracking-wide" style={{ color: '#8A5A32' }}>{change.certainty}</span>
                              </div>
                              <div className="mt-2 grid gap-2 sm:grid-cols-2 text-xs">
                                <div><span className="font-semibold">Context supplied</span><p className="mt-1">{change.agreed || 'Not provided'}</p></div>
                                <div><span className="font-semibold">Client request</span><p className="mt-1">{change.requested || 'Not clear'}</p></div>
                              </div>
                              <p className="mt-2 text-xs"><span className="font-semibold">Evidence:</span> {change.evidence}</p>
                              <p className="mt-1 text-xs"><span className="font-semibold">Potential impact:</span> {change.impact}</p>
                            </div>
                          ))}
                        </div>
                      )}
                      {analysis.agreementComparison.agreedTerms.length > 0 && (
                        <div className="mt-3">
                          <h4 className="text-[10px] font-bold uppercase tracking-wide">Terms found in your context</h4>
                          <ul className="mt-1 list-disc pl-4 text-xs space-y-1">
                            {analysis.agreementComparison.agreedTerms.map((term, index) => <li key={index}>{term}</li>)}
                          </ul>
                        </div>
                      )}
                      {analysis.agreementComparison.missingInformation.length > 0 && (
                        <div className="mt-3">
                          <h4 className="text-[10px] font-bold uppercase tracking-wide">What still needs confirming</h4>
                          <ul className="mt-1 list-disc pl-4 text-xs space-y-1">
                            {analysis.agreementComparison.missingInformation.map((item, index) => <li key={index}>{item}</li>)}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                  {Array.isArray(analysis.riskFlags) && analysis.riskFlags.length > 0 && (
                    <div className="mt-4">
                      <h3 className="text-xs font-bold uppercase tracking-wide">Watch for</h3>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
                        {analysis.riskFlags.map((flag: string, index: number) => <li key={index}>{flag}</li>)}
                      </ul>
                    </div>
                  )}
                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-md p-3" style={{ background: 'rgba(255,255,255,0.65)' }}>
                      <h3 className="text-xs font-bold uppercase tracking-wide">Recommended approach</h3>
                      <p className="mt-1 text-sm leading-relaxed">{analysis.recommendedStrategy}</p>
                    </div>
                    <div className="rounded-md p-3" style={{ background: 'rgba(255,255,255,0.65)' }}>
                      <h3 className="text-xs font-bold uppercase tracking-wide">Protect this boundary</h3>
                      <p className="mt-1 text-sm leading-relaxed">{analysis.boundaryToProtect}</p>
                    </div>
                  </div>
                </section>
              )}

              {draftOptions.length > 0 && (!limitReached || plan === 'pro') && (
                <div className="flex flex-col gap-4 lg:sticky lg:top-6 lg:max-h-[80vh] lg:overflow-y-auto paper-scroll pr-0.5">
                  {draftOptions.map((option, index) => (
                    <div
                      key={index}
                      className="rise-anim relative rounded-md p-5 sm:p-6"
                      style={{ background: '#F5EFE1', color: '#24303B' }}
                    >
                      {index === 0 && (
                        <div
                          className="seal-anim absolute -top-4 right-5 w-11 h-11 rounded-full flex items-center justify-center"
                          style={{ background: 'radial-gradient(circle at 32% 30%, #D98A3B, #B8722A 60%, #8a541f 100%)', boxShadow: '0 6px 14px rgba(0,0,0,0.4)' }}
                        >
                          <SealIcon />
                        </div>
                      )}
                      {index === 0 && <Postmark label={todayStamp} />}

                      <div className="flex items-center justify-between mb-3">
                        <span style={{ fontFamily: "var(--font-newsreader), serif", fontStyle: 'italic', fontSize: 15, color: '#B8722A' }}>
                          {analysis?.replyOptions?.[index]?.approach || (draftOptions.length > 1 ? `Option ${index + 1}` : 'Your reply')}
                        </span>
                      </div>
                      {analysis?.replyOptions?.[index]?.bestWhen && <p className="mb-3 text-xs italic" style={{ color: '#6B7A8C' }}>{analysis.replyOptions[index].bestWhen}</p>}
                      <textarea
                        aria-label={`Edit ${analysis?.replyOptions?.[index]?.approach || `reply option ${index + 1}`}`}
                        value={option}
                        onChange={(e) => setDraftOptions((items) => items.map((item, itemIndex) => itemIndex === index ? e.target.value : item))}
                        rows={Math.max(4, Math.min(12, option.split('\n').length + 2))}
                        className="w-full resize-y rounded-md p-3 outline-none"
                        style={{ background: 'rgba(255,255,255,0.55)', border: '1px solid rgba(36,48,59,0.15)', color: '#24303B', fontFamily: "var(--font-work-sans), sans-serif", fontSize: 15, lineHeight: 1.6 }}
                      />
                      {selectedDraftId && index === draftOptions.length - 1 && (
                        <button
                          type="button"
                          onClick={handleSaveEdits}
                          disabled={savingDraft}
                          className="mt-4 mr-2 uppercase text-[11px] px-3.5 py-2 rounded"
                          style={{ fontFamily: "var(--font-plex-mono), monospace", letterSpacing: '0.08em', border: '1px solid rgba(36,48,59,0.25)', color: '#24303B' }}
                        >
                          {savingDraft ? 'Saving...' : 'Save edits'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleCopy(option, index)}
                        className="mt-4 uppercase text-[11px] px-3.5 py-2 rounded"
                        style={{ fontFamily: "var(--font-plex-mono), monospace", letterSpacing: '0.08em', border: '1px solid rgba(36,48,59,0.25)', color: '#24303B', background: '#F5EFE1' }}
                      >
                        {copiedIndex === index ? 'Copied!' : 'Copy reply'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {showAuthModal && (
        <div className="fixed inset-0 flex items-center justify-center z-50 p-4" style={{ background: 'rgba(0,0,0,0.55)' }}>
          <div
            className="rounded-md shadow-2xl p-6 max-w-sm w-full relative"
            style={{ background: '#F5EFE1', color: '#24303B' }}
          >
            <button
              onClick={() => setShowAuthModal(false)}
              className="absolute top-4 right-4 font-bold text-lg"
              style={{ color: '#6B7A8C' }}
            >
              ×
            </button>

            <div className="text-center mb-5">
              <h2 style={{ fontFamily: "var(--font-newsreader), serif", fontStyle: 'italic', fontSize: 20, color: '#1B2A3A' }}>
                {isSignUpMode ? 'Open an account' : 'Welcome back'}
              </h2>
              <p className="text-[12px] mt-1" style={{ color: '#6B7A8C', fontFamily: "var(--font-work-sans), sans-serif" }}>
                {isSignUpMode ? 'Save every letter you draft.' : 'Sign in to pick up where you left off.'}
              </p>
            </div>

            <form onSubmit={handleAuthAction} className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: '#6B7A8C', fontFamily: "var(--font-plex-mono), monospace" }}>Email</label>
                <input
                  type="email"
                  required
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full rounded-md p-2.5 outline-none text-sm"
                  style={{ border: '1px solid rgba(36,48,59,0.18)', background: '#fff' }}
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase mb-1" style={{ color: '#6B7A8C', fontFamily: "var(--font-plex-mono), monospace" }}>Password</label>
                <div className="relative">
                  <input
                    type={showAuthPassword ? 'text' : 'password'}
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-md p-2.5 pr-10 outline-none text-sm"
                    style={{ border: '1px solid rgba(36,48,59,0.18)', background: '#fff' }}
                  />
                  <button
                    type="button"
                    onClick={() => setShowAuthPassword((v) => !v)}
                    aria-label={showAuthPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2"
                    style={{ color: '#6B7A8C' }}
                  >
                    <EyeIcon open={showAuthPassword} />
                  </button>
                </div>
              </div>

              {authError && (
                <div className="text-[11px] text-center" style={{ color: '#B8722A' }}>{authError}</div>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-2.5 rounded-md font-bold text-sm mt-2"
                style={{ background: '#1B2A3A', color: '#F5EFE1' }}
              >
                {authLoading ? 'One moment...' : isSignUpMode ? 'Create account' : 'Sign in'}
              </button>
            </form>

            <div className="text-center mt-5 pt-3 text-[12px]" style={{ borderTop: '1px solid rgba(36,48,59,0.1)', color: '#6B7A8C' }}>
              {isSignUpMode ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button
                onClick={() => { setIsSignUpMode(!isSignUpMode); setAuthError(null) }}
                className="font-semibold"
                style={{ color: '#B8722A' }}
              >
                {isSignUpMode ? 'Sign in' : 'Sign up free'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
