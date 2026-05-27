import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { X } from 'lucide-react'
import sounds from '../hooks/useSounds'
import { playBreathingAmbient, stopMusic } from '../hooks/useMusic'

// Clean text for TTS — strip emojis so speech sounds natural
function cleanForSpeech(text) {
  return text.replace(/[\u{1F300}-\u{1FFFF}]/gu, '').replace(/[🫁⏸️💨👁️✋👂👃👅💙🌟]/g, '').trim()
}

function speak(text, onEnd) {
  if (!window.speechSynthesis) { onEnd?.(); return }
  window.speechSynthesis.cancel()
  const utt = new SpeechSynthesisUtterance(cleanForSpeech(text))
  utt.lang = 'hi-IN'
  utt.rate = 0.88
  utt.pitch = 1.05
  utt.volume = 1
  const voices = window.speechSynthesis.getVoices()
  const preferred = voices.find(v => v.lang === 'hi-IN' && v.name.toLowerCase().includes('female'))
    || voices.find(v => v.lang === 'hi-IN')
    || voices.find(v => v.lang.startsWith('hi'))
    || voices.find(v => v.name.toLowerCase().includes('female'))
  if (preferred) utt.voice = preferred
  utt.onend = onEnd
  utt.onerror = onEnd
  window.speechSynthesis.speak(utt)
}

// Voices load async on some browsers — prime them
if (window.speechSynthesis) {
  window.speechSynthesis.getVoices()
  window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
}

// The entire 1-minute reset flow — no nav, full screen immersive
const steps = [
  {
    id: 'breathe',
    duration: 19, // seconds
    phases: [
      { label: 'Breathe In 🫁', sub: 'Naak se dheere saans lo...', duration: 4, scale: 1.35, color: '#6C63FF' },
      { label: 'Hold ⏸️', sub: 'Rok lo...', duration: 7, scale: 1.35, color: '#F59E0B' },
      { label: 'Breathe Out 💨', sub: 'Dheere dheere chodo...', duration: 8, scale: 0.75, color: '#10B981' },
    ],
  },
  {
    id: 'ground',
    duration: 20,
    items: [
      { n: 5, sense: 'see', emoji: '👁️', label: '5 cheezein dekho', color: '#6C63FF' },
      { n: 4, sense: 'touch', emoji: '✋', label: '4 cheezein chuo', color: '#F59E0B' },
      { n: 3, sense: 'hear', emoji: '👂', label: '3 awaazein suno', color: '#10B981' },
      { n: 2, sense: 'smell', emoji: '👃', label: '2 smells notice karo', color: '#3B82F6' },
      { n: 1, sense: 'taste', emoji: '👅', label: '1 taste feel karo', color: '#EC4899' },
    ],
  },
  {
    id: 'affirmation',
    duration: 10,
    messages: [
      "Ye feeling temporary hai. 💙",
      "Aap bahut strong ho.",
      "Ek ek step. Bas itna kaafi hai.",
    ],
  },
]

export default function ResetButton() {
  const [phase, setPhase] = useState('intro') // intro | running | done
  const [stepIdx, setStepIdx] = useState(0)
  const [breathPhase, setBreathPhase] = useState(0)
  const [breathCount, setBreathCount] = useState(4)
  const [groundIdx, setGroundIdx] = useState(0)
  const [affirmIdx, setAffirmIdx] = useState(0)
  const [totalTime, setTotalTime] = useState(60)
  const timerRef = useRef(null)
  const breathRef = useRef(null)
  const navigate = useNavigate()

  // Countdown timer
  useEffect(() => {
    if (phase !== 'running') return
    timerRef.current = setInterval(() => {
      setTotalTime(t => {
        if (t <= 1) {
          clearInterval(timerRef.current)
          setPhase('done')
          stopMusic()
          sounds.success()
          setTimeout(() => speak('Reset complete! Ek minute mein aapne apne aap ko sambhala. Aap bahut strong hain.'), 400)
          return 0
        }
        return t - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [phase])

  // Breathing cycle — speak each phase instruction
  useEffect(() => {
    if (phase !== 'running' || stepIdx !== 0) return
    const bPhases = steps[0].phases
    const dur = bPhases[breathPhase].duration * 1000
    if (breathPhase === 0) sounds.inhale()
    else if (breathPhase === 2) sounds.exhale()
    // Speak the instruction for this breath phase
    speak(bPhases[breathPhase].sub)
    setBreathCount(bPhases[breathPhase].duration)
    const countInterval = setInterval(() => setBreathCount(c => Math.max(0, c - 1)), 1000)
    breathRef.current = setTimeout(() => {
      clearInterval(countInterval)
      setBreathPhase(p => (p + 1) % 3)
    }, dur)
    return () => { clearTimeout(breathRef.current); clearInterval(countInterval) }
  }, [phase, stepIdx, breathPhase])

  // Auto-advance steps — announce each new step
  useEffect(() => {
    if (phase !== 'running') return
    const elapsed = 60 - totalTime
    if (elapsed >= 19 && stepIdx === 0) {
      setStepIdx(1)
      speak('Bahut achha! Ab grounding. Apne aas-paas dhyan do.')
    }
    if (elapsed >= 39 && stepIdx === 1) {
      setStepIdx(2)
      speak('Aur ab, Neuro ke saath kuch positive suniye.')
    }
  }, [totalTime, phase, stepIdx])

  // Ground step auto-advance items — speak each one
  useEffect(() => {
    if (phase !== 'running' || stepIdx !== 1) return
    // Speak the current grounding instruction
    speak(steps[1].items[groundIdx].label)
    const iv = setInterval(() => setGroundIdx(i => Math.min(i + 1, 4)), 4000)
    return () => clearInterval(iv)
  }, [phase, stepIdx, groundIdx])

  // Affirmation cycle — speak each affirmation
  useEffect(() => {
    if (phase !== 'running' || stepIdx !== 2) return
    speak(steps[2].messages[affirmIdx])
    const iv = setInterval(() => setAffirmIdx(i => (i + 1) % 3), 3500)
    return () => clearInterval(iv)
  }, [phase, stepIdx, affirmIdx])

  const start = () => {
    sounds.tap()
    window.speechSynthesis?.cancel()
    setPhase('running')
    setTotalTime(60)
    setStepIdx(0)
    setBreathPhase(0)
    setGroundIdx(0)
    setAffirmIdx(0)
    // Start ambient music + opening speech
    playBreathingAmbient()
    setTimeout(() => speak('Chaliye shuru karte hain. Pehle breathing.'), 300)
  }

  const bPhase = steps[0].phases[breathPhase]
  const groundItem = steps[1].items[groundIdx]
  const affirmMsg = steps[2].messages[affirmIdx]

  const bgColors = {
    intro: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    running: stepIdx === 0
      ? `linear-gradient(135deg, ${bPhase.color}30, ${bPhase.color}10)`
      : stepIdx === 1
        ? `linear-gradient(135deg, ${groundItem.color}20, #F7F8FC)`
        : 'linear-gradient(135deg, #FEF3C7, #FFF7ED)',
    done: 'linear-gradient(135deg, #D1FAE5, #F0FDF4)',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      background: bgColors[phase], transition: 'background 1s ease',
      padding: '0 24px',
    }}>
      {/* Close */}
      <div style={{ paddingTop: 56, display: 'flex', justifyContent: 'flex-end' }}>
        <button onClick={() => { stopMusic(); window.speechSynthesis?.cancel(); sounds.navigate(); navigate(-1) }} style={{
          background: 'rgba(0,0,0,0.1)', border: 'none', borderRadius: 20,
          padding: '8px 16px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
          color: phase === 'intro' ? 'white' : '#374151', fontSize: 13, fontWeight: 600,
        }}>
          <X size={16} /> Close
        </button>
      </div>

      {/* Timer ring */}
      {phase === 'running' && (
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
          <div style={{
            background: 'rgba(0,0,0,0.08)', borderRadius: 20, padding: '6px 18px',
            fontSize: 13, fontWeight: 700, color: '#374151',
          }}>
            ⏱ {totalTime}s remaining
          </div>
        </div>
      )}

      {/* INTRO */}
      {phase === 'intro' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 24 }}>
          <div style={{ fontSize: 80, animation: 'pulse 2s infinite' }}>🧘</div>
          <div>
            <h1 style={{ color: 'white', fontSize: 28, fontWeight: 800, marginBottom: 8 }}>1-Minute Reset</h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 16, lineHeight: 1.7 }}>
              Jab sab kuch overwhelming lage —<br />ek minute. Bas itna kaafi hai.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, width: '100%', maxWidth: 280 }}>
            {[
              { icon: '🌬️', text: '20s — Breathing exercise' },
              { icon: '🌍', text: '20s — 5-4-3-2-1 Grounding' },
              { icon: '💛', text: '20s — Positive affirmations' },
            ].map(({ icon, text }) => (
              <div key={text} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '10px 16px', display: 'flex', gap: 10, alignItems: 'center' }}>
                <span style={{ fontSize: 20 }}>{icon}</span>
                <span style={{ color: 'white', fontSize: 14 }}>{text}</span>
              </div>
            ))}
          </div>
          <button onClick={start} style={{
            background: 'white', border: 'none', borderRadius: 20, padding: '16px 48px',
            fontSize: 17, fontWeight: 800, color: '#6C63FF', cursor: 'pointer',
            boxShadow: '0 8px 24px rgba(0,0,0,0.2)', marginTop: 8,
          }}>
            Start Reset ✨
          </button>
        </div>
      )}

      {/* STEP 1 — BREATHING */}
      {phase === 'running' && stepIdx === 0 && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1 }}>Step 1 — Breathing</p>
          <div style={{
            width: 200, height: 200, borderRadius: '50%',
            background: bPhase.color + '20',
            border: `5px solid ${bPhase.color}`,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            transform: `scale(${bPhase.scale})`,
            transition: `transform ${bPhase.duration}s ease-in-out`,
            boxShadow: `0 0 60px ${bPhase.color}40`,
          }}>
            <span style={{ fontSize: 40 }}>{breathPhase === 0 ? '🫁' : breathPhase === 1 ? '⏸️' : '💨'}</span>
            <span style={{ fontSize: 32, fontWeight: 800, color: bPhase.color, marginTop: 4 }}>{breathCount}</span>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 22, fontWeight: 700, color: bPhase.color }}>{bPhase.label}</p>
            <p style={{ fontSize: 15, color: '#6B7280', marginTop: 6 }}>{bPhase.sub}</p>
          </div>
        </div>
      )}

      {/* STEP 2 — GROUNDING */}
      {phase === 'running' && stepIdx === 1 && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1 }}>Step 2 — Grounding</p>
          <div style={{ fontSize: 72, animation: 'pulse 1.5s infinite' }}>{groundItem.emoji}</div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ background: groundItem.color, borderRadius: 20, padding: '6px 20px', display: 'inline-block', marginBottom: 12 }}>
              <span style={{ color: 'white', fontSize: 22, fontWeight: 800 }}>{groundItem.n}</span>
            </div>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#1A1A2E' }}>{groundItem.label}</p>
            <p style={{ fontSize: 14, color: '#9CA3AF', marginTop: 8 }}>Apne aas-paas dhyan do</p>
          </div>
          {/* Progress dots */}
          <div style={{ display: 'flex', gap: 8 }}>
            {steps[1].items.map((_, i) => (
              <div key={i} style={{ width: i <= groundIdx ? 20 : 8, height: 8, borderRadius: 4, background: i <= groundIdx ? groundItem.color : '#E5E7EB', transition: 'all 0.3s' }} />
            ))}
          </div>
        </div>
      )}

      {/* STEP 3 — AFFIRMATIONS */}
      {phase === 'running' && stepIdx === 2 && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 24, textAlign: 'center' }}>
          <p style={{ fontSize: 13, fontWeight: 600, color: '#6B7280', textTransform: 'uppercase', letterSpacing: 1 }}>Step 3 — Affirmations</p>
          <div style={{ fontSize: 64 }}>🧕</div>
          <div className="fade-in" key={affirmIdx} style={{
            background: 'white', borderRadius: 20, padding: '24px 28px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.08)', maxWidth: 300,
          }}>
            <p style={{ fontSize: 22, fontWeight: 700, color: '#1A1A2E', lineHeight: 1.5 }}>{affirmMsg}</p>
          </div>
          <p style={{ fontSize: 14, color: '#9CA3AF' }}>— Neuro 💙</p>
        </div>
      )}

      {/* DONE */}
      {phase === 'done' && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 20 }}>
          <div style={{ fontSize: 80 }}>🌟</div>
          <h2 style={{ fontSize: 26, fontWeight: 800, color: '#065F46' }}>Reset Complete!</h2>
          <p style={{ fontSize: 16, color: '#6B7280', lineHeight: 1.7, maxWidth: 280 }}>
            Ek minute mein aapne apne aap ko sambhala. Ye bahut badi baat hai. 💙
          </p>
          <div style={{ background: 'white', borderRadius: 16, padding: '16px 20px', width: '100%', maxWidth: 300 }}>
            <p style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 8 }}>You completed:</p>
            {['🌬️ Breathing exercise', '🌍 5-4-3-2-1 Grounding', '💛 Positive affirmations'].map(item => (
              <p key={item} style={{ fontSize: 14, color: '#10B981', fontWeight: 600, marginBottom: 4 }}>✓ {item}</p>
            ))}
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', maxWidth: 300 }}>
            <button onClick={start} style={{
              background: 'linear-gradient(135deg, #10B981, #059669)', border: 'none',
              borderRadius: 14, padding: '14px', color: 'white', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            }}>Do it again</button>
            <button onClick={() => navigate('/mitra')} style={{
              background: 'white', border: '2px solid #6C63FF', borderRadius: 14,
              padding: '14px', color: '#6C63FF', fontWeight: 700, fontSize: 15, cursor: 'pointer',
            }}>Talk to Neuro</button>
            <button onClick={() => navigate('/home')} style={{
              background: 'none', border: 'none', color: '#9CA3AF', fontSize: 14, cursor: 'pointer', padding: 8,
            }}>Back to Home</button>
          </div>
        </div>
      )}
    </div>
  )
}
