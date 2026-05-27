import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, CheckCircle } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'

const moods = [
  { emoji: '😄', label: 'Great', value: 5, color: '#10B981' },
  { emoji: '😊', label: 'Good', value: 4, color: '#34D399' },
  { emoji: '😐', label: 'Okay', value: 3, color: '#F59E0B' },
  { emoji: '😔', label: 'Low', value: 2, color: '#F97316' },
  { emoji: '😢', label: 'Bad', value: 1, color: '#EF4444' },
]

const factors = ['Exams', 'Loneliness', 'Family', 'Sleep', 'Finances', 'Relationships', 'Health', 'Future']

function getRisk(mood, selected) {
  if (mood <= 1 || (mood <= 2 && selected.length >= 3)) return 'high'
  if (mood <= 2 || selected.length >= 2) return 'medium'
  return 'low'
}

const riskInfo = {
  low: { label: 'Low Risk', color: '#10B981', bg: '#D1FAE5', msg: "You're doing well! Keep up the good habits.", action: null },
  medium: { label: 'Moderate Stress', color: '#F59E0B', bg: '#FEF3C7', msg: "You seem a bit stressed. A quick chat might help.", action: 'Talk to AI' },
  high: { label: 'High Distress', color: '#EF4444', bg: '#FEE2E2', msg: "We're here for you. Please consider talking to a counselor.", action: 'Book Counselor' },
}

export default function MoodCheckin() {
  const [step, setStep] = useState(1) // 1: mood, 2: factors, 3: note, 4: result
  const [selectedMood, setSelectedMood] = useState(null)
  const [selectedFactors, setSelectedFactors] = useState([])
  const [note, setNote] = useState('')
  const navigate = useNavigate()

  const toggleFactor = (f) =>
    setSelectedFactors(prev => {
      sounds.tap()
      return prev.includes(f) ? prev.filter(x => x !== f) : [...prev, f]
    })

  const risk = selectedMood ? getRisk(selectedMood.value, selectedFactors) : null
  const info = risk ? riskInfo[risk] : null

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '50px 24px 28px' }}>
        <button onClick={() => step > 1 ? setStep(step - 1) : navigate('/home')} style={{
          background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 16,
        }}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>Daily Check-in</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 }}>आज आप कैसा महसूस कर रहे हैं?</p>

        {/* Progress */}
        <div style={{ display: 'flex', gap: 6, marginTop: 20 }}>
          {[1, 2, 3, 4].map(s => (
            <div key={s} style={{
              flex: 1, height: 4, borderRadius: 2,
              background: s <= step ? 'white' : 'rgba(255,255,255,0.3)',
              transition: 'background 0.3s',
            }} />
          ))}
        </div>
      </div>

      <div style={{ padding: '28px 24px' }}>
        {/* Step 1: Mood */}
        {step === 1 && (
          <div className="fade-in">
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>How are you feeling?</h2>
            <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 28 }}>Tap the emoji that best describes your mood</p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 32 }}>
              {moods.map((m) => (
                <button key={m.value} onClick={() => { setSelectedMood(m); sounds.mood() }} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  background: selectedMood?.value === m.value ? m.color + '20' : '#F9FAFB',
                  border: selectedMood?.value === m.value ? `2px solid ${m.color}` : '2px solid transparent',
                  borderRadius: 16, padding: '14px 10px', cursor: 'pointer', transition: 'all 0.2s',
                  transform: selectedMood?.value === m.value ? 'scale(1.1)' : 'scale(1)',
                }}>
                  <span style={{ fontSize: 32 }}>{m.emoji}</span>
                  <span style={{ fontSize: 11, fontWeight: 500, color: selectedMood?.value === m.value ? m.color : '#9CA3AF' }}>{m.label}</span>
                </button>
              ))}
            </div>
            <button className="btn-primary" onClick={() => { setStep(2); sounds.tap() }} disabled={!selectedMood}>
              Continue
            </button>
          </div>
        )}

        {/* Step 2: Factors */}
        {step === 2 && (
          <div className="fade-in">
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>What's affecting you?</h2>
            <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 24 }}>Select all that apply (optional)</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 32 }}>
              {factors.map(f => (
                <button key={f} onClick={() => toggleFactor(f)} style={{
                  padding: '10px 18px', borderRadius: 20, border: 'none', cursor: 'pointer',
                  background: selectedFactors.includes(f) ? '#6C63FF' : '#F3F4F6',
                  color: selectedFactors.includes(f) ? 'white' : '#374151',
                  fontWeight: 500, fontSize: 14, transition: 'all 0.2s',
                }}>
                  {f}
                </button>
              ))}
            </div>
            <button className="btn-primary" onClick={() => { setStep(3); sounds.tap() }}>Continue</button>
          </div>
        )}

        {/* Step 3: Note */}
        {step === 3 && (
          <div className="fade-in">
            <h2 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Anything on your mind?</h2>
            <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 24 }}>Write freely - this is just for you</p>
            <textarea
              className="input-field"
              rows={5}
              placeholder="I've been feeling... (optional)"
              value={note}
              onChange={e => setNote(e.target.value)}
              style={{ resize: 'none', lineHeight: 1.6 }}
            />
            <div style={{ background: '#F0FDF4', borderRadius: 12, padding: '12px 16px', margin: '16px 0', fontSize: 13, color: '#166534' }}>
              🔒 This note is private and never shared with anyone.
            </div>
            <button className="btn-primary" onClick={() => { setStep(4); sounds.success() }}>Submit Check-in</button>
          </div>
        )}

        {/* Step 4: Result */}
        {step === 4 && info && (
          <div className="fade-in" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: 64, marginBottom: 16 }}>{selectedMood.emoji}</div>
            <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Check-in Complete!</h2>

            <div style={{
              background: info.bg, borderRadius: 16, padding: '20px',
              marginBottom: 24, border: `1px solid ${info.color}30`,
            }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, marginBottom: 8 }}>
                <span className={`risk-badge risk-${risk}`}>{info.label}</span>
              </div>
              <p style={{ color: '#374151', fontSize: 14, lineHeight: 1.6 }}>{info.msg}</p>
            </div>

            {selectedFactors.length > 0 && (
              <div style={{ textAlign: 'left', marginBottom: 24 }}>
                <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 8 }}>Stressors identified:</p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {selectedFactors.map(f => (
                    <span key={f} style={{ background: '#EDE9FE', color: '#7C3AED', padding: '4px 12px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{f}</span>
                  ))}
                </div>
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {info.action && (
                <button className="btn-primary" onClick={() => navigate(risk === 'high' ? '/counselor' : '/chat')}>
                  {info.action}
                </button>
              )}
              <button className="btn-secondary" onClick={() => navigate('/chat')}>
                Talk to NeuroEase AI
              </button>
              <button onClick={() => navigate('/home')} style={{
                background: 'none', border: 'none', color: '#9CA3AF', fontSize: 14, cursor: 'pointer', padding: 8,
              }}>
                Back to Home
              </button>
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
