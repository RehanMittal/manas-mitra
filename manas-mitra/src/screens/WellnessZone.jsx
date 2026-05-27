import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Play, Pause, RotateCcw, Check } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'
import { playPlaylist, stopMusic, playBreathingAmbient } from '../hooks/useMusic'

// ── Breathing Game ──────────────────────────────────────────────
function BreathingGame({ onBack }) {
  const [phase, setPhase] = useState('idle') // idle | inhale | hold | exhale
  const [count, setCount] = useState(0)
  const [cycles, setCycles] = useState(0)
  const [running, setRunning] = useState(false)
  const timerRef = useRef(null)

  const phases = [
    { name: 'inhale', label: 'Breathe In 🫁', duration: 4, color: '#6C63FF', scale: 1.4 },
    { name: 'hold', label: 'Hold ⏸️', duration: 7, color: '#F59E0B', scale: 1.4 },
    { name: 'exhale', label: 'Breathe Out 💨', duration: 8, color: '#10B981', scale: 0.8 },
  ]
  const [phaseIdx, setPhaseIdx] = useState(0)
  const current = phases[phaseIdx]

  useEffect(() => {
    if (!running) return
    setPhase(phases[phaseIdx].name)
    setCount(phases[phaseIdx].duration)
    timerRef.current = setInterval(() => {
      setCount(c => {
        if (c <= 1) {
          clearInterval(timerRef.current)
          const next = (phaseIdx + 1) % 3
          if (next === 0) setCycles(cy => cy + 1)
          setPhaseIdx(next)
          if (phases[next].name === 'inhale') sounds.inhale()
          else if (phases[next].name === 'exhale') sounds.exhale()
          return 0
        }
        return c - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [running, phaseIdx])

  const toggle = () => { setRunning(r => !r); if (!running) { setPhaseIdx(0); setCycles(0) } }
  const reset = () => { setRunning(false); setPhase('idle'); setCount(0); setCycles(0); setPhaseIdx(0) }

  // Start/stop ambient music with breathing
  useEffect(() => {
    if (running) playBreathingAmbient()
    else stopMusic()
    return () => stopMusic()
  }, [running])

  return (
    <div style={{ padding: '24px 20px', textAlign: 'center' }}>
      <button onClick={() => { stopMusic(); onBack() }} style={{ background: 'none', border: 'none', color: '#6C63FF', cursor: 'pointer', fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
        <ArrowLeft size={16} /> Back
      </button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>4-7-8 Breathing</h2>
      <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 32 }}>Reduces anxiety in under 2 minutes</p>

      {/* Animated circle */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
        <div style={{
          width: 180, height: 180, borderRadius: '50%',
          background: running ? current.color + '20' : '#F3F4F6',
          border: `4px solid ${running ? current.color : '#E5E7EB'}`,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          transform: running ? `scale(${current.scale})` : 'scale(1)',
          transition: `transform ${running ? current.duration : 0.3}s ease-in-out, background 0.5s, border-color 0.5s`,
          boxShadow: running ? `0 0 40px ${current.color}40` : 'none',
        }}>
          <span style={{ fontSize: 36 }}>{running ? (phase === 'inhale' ? '🫁' : phase === 'hold' ? '⏸️' : '💨') : '🌬️'}</span>
          <p style={{ fontSize: 28, fontWeight: 700, color: running ? current.color : '#9CA3AF', marginTop: 4 }}>{running ? count : '–'}</p>
          <p style={{ fontSize: 12, color: running ? current.color : '#9CA3AF', fontWeight: 600 }}>{running ? current.label.split(' ')[0] + ' ' + current.label.split(' ')[1] : 'Press Start'}</p>
        </div>
      </div>

      <p style={{ fontSize: 15, fontWeight: 600, color: '#374151', marginBottom: 24 }}>
        {running ? current.label : 'Ready to calm your mind?'}
      </p>
      <p style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 28 }}>Cycles completed: {cycles} / 3</p>

      <div style={{ display: 'flex', gap: 12 }}>
        <button className="btn-primary" onClick={toggle} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {running ? <><Pause size={18} /> Pause</> : <><Play size={18} /> {cycles > 0 ? 'Resume' : 'Start'}</>}
        </button>
        <button onClick={reset} style={{ background: '#F3F4F6', border: 'none', borderRadius: 14, padding: '14px', cursor: 'pointer' }}>
          <RotateCcw size={18} color="#6B7280" />
        </button>
      </div>

      {cycles >= 3 && (
        <div className="fade-in" style={{ background: '#D1FAE5', borderRadius: 14, padding: '14px', marginTop: 20, color: '#065F46', fontSize: 14, fontWeight: 600 }}>
          🎉 Amazing! 3 cycles done. You should feel calmer now.
        </div>
      )}
    </div>
  )
}

// ── Bubble Pop Game ─────────────────────────────────────────────
function BubbleGame({ onBack }) {
  const [bubbles, setBubbles] = useState([])
  const [popped, setPopped] = useState(0)
  const [active, setActive] = useState(false)
  const intervalRef = useRef(null)

  const colors = ['#6C63FF', '#FF6584', '#43C6AC', '#F59E0B', '#10B981', '#3B82F6']

  const start = () => {
    setActive(true)
    setPopped(0)
    setBubbles([])
    intervalRef.current = setInterval(() => {
      setBubbles(prev => {
        const filtered = prev.filter(b => Date.now() - b.born < 4000)
        if (filtered.length < 12) {
          return [...filtered, {
            id: Math.random(),
            x: 10 + Math.random() * 75,
            y: 10 + Math.random() * 75,
            size: 36 + Math.random() * 32,
            color: colors[Math.floor(Math.random() * colors.length)],
            born: Date.now(),
          }]
        }
        return filtered
      })
    }, 600)
  }

  const stop = () => { setActive(false); clearInterval(intervalRef.current); setBubbles([]) }

  const pop = (id) => {
    setBubbles(prev => prev.filter(b => b.id !== id))
    setPopped(p => p + 1)
    sounds.pop()
  }

  useEffect(() => () => clearInterval(intervalRef.current), [])

  return (
    <div style={{ padding: '24px 20px' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#6C63FF', cursor: 'pointer', fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
        <ArrowLeft size={16} /> Back
      </button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Pop the Bubbles! 🫧</h2>
      <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 16 }}>Tap bubbles to release stress. Simple, effective.</p>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <span style={{ fontSize: 22, fontWeight: 700, color: '#6C63FF' }}>💥 {popped} popped</span>
        <button onClick={active ? stop : start} className={active ? 'btn-secondary' : 'btn-primary'} style={{ width: 'auto', padding: '10px 20px' }}>
          {active ? 'Stop' : 'Start'}
        </button>
      </div>

      <div style={{
        position: 'relative', width: '100%', height: 320,
        background: 'linear-gradient(135deg, #EDE9FE, #DBEAFE)',
        borderRadius: 20, overflow: 'hidden',
        border: '2px solid #E5E7EB',
      }}>
        {!active && (
          <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span style={{ fontSize: 48 }}>🫧</span>
            <p style={{ color: '#9CA3AF', fontSize: 14 }}>Press Start to pop!</p>
          </div>
        )}
        {bubbles.map(b => (
          <button key={b.id} onClick={() => pop(b.id)} style={{
            position: 'absolute', left: `${b.x}%`, top: `${b.y}%`,
            width: b.size, height: b.size, borderRadius: '50%',
            background: b.color + '80', border: `3px solid ${b.color}`,
            cursor: 'pointer', transition: 'transform 0.1s',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: b.size * 0.4, animation: 'fadeIn 0.2s ease',
            boxShadow: `0 4px 12px ${b.color}40`,
          }}
            onMouseDown={e => e.currentTarget.style.transform = 'scale(0.1)'}
          >
            🫧
          </button>
        ))}
      </div>
      {popped >= 20 && (
        <div className="fade-in" style={{ background: '#D1FAE5', borderRadius: 14, padding: 14, marginTop: 16, color: '#065F46', fontSize: 14, fontWeight: 600, textAlign: 'center' }}>
          🌟 Stress buster champion! {popped} bubbles popped!
        </div>
      )}
    </div>
  )
}

// ── Gratitude Journal ───────────────────────────────────────────
function GratitudeJournal({ onBack }) {
  const [entries, setEntries] = useState(['', '', ''])
  const [saved, setSaved] = useState(false)

  const update = (i, val) => setEntries(prev => prev.map((e, idx) => idx === i ? val : e))
  const save = () => { if (entries.some(e => e.trim())) { setSaved(true); sounds.success() } }

  return (
    <div style={{ padding: '24px 20px' }}>
      <button onClick={onBack} style={{ background: 'none', border: 'none', color: '#6C63FF', cursor: 'pointer', fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
        <ArrowLeft size={16} /> Back
      </button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Gratitude Journal 🙏</h2>
      <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 24 }}>Write 3 things you're grateful for today. Science says it works.</p>

      {!saved ? (
        <>
          {entries.map((e, i) => (
            <div key={i} style={{ marginBottom: 16 }}>
              <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6, display: 'block' }}>
                {['🌟', '💛', '🌸'][i]} Thing #{i + 1} I'm grateful for...
              </label>
              <textarea className="input-field" rows={2} value={e}
                onChange={ev => update(i, ev.target.value)}
                placeholder={['e.g. My family supports me', 'e.g. I had a good meal today', 'e.g. I\'m learning something new'][i]}
                style={{ resize: 'none' }} />
            </div>
          ))}
          <button className="btn-primary" onClick={save} style={{ marginTop: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <Check size={18} /> Save Today's Entry
          </button>
        </>
      ) : (
        <div className="fade-in" style={{ textAlign: 'center', padding: '20px 0' }}>
          <div style={{ fontSize: 64, marginBottom: 16 }}>🌸</div>
          <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Beautiful! 💛</h3>
          <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 24, lineHeight: 1.6 }}>
            You've planted seeds of positivity today. Come back tomorrow for another entry.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {entries.filter(e => e.trim()).map((e, i) => (
              <div key={i} style={{ background: '#FEF3C7', borderRadius: 12, padding: '12px 16px', textAlign: 'left', fontSize: 14, color: '#92400E' }}>
                {['🌟', '💛', '🌸'][i]} {e}
              </div>
            ))}
          </div>
          <button className="btn-secondary" style={{ marginTop: 20 }} onClick={() => { setEntries(['', '', '']); setSaved(false) }}>
            Write Again
          </button>
        </div>
      )}
    </div>
  )
}

// ── Mood Music ──────────────────────────────────────────────────
function MoodMusic({ onBack }) {
  const [playing, setPlaying] = useState(null)

  // Stop music when leaving
  useEffect(() => () => stopMusic(), [])

  const toggle = (id) => {
    if (playing === id) {
      stopMusic()
      setPlaying(null)
      sounds.tap()
    } else {
      playPlaylist(id)
      setPlaying(id)
      sounds.tap()
    }
  }

  const playlists = [
    { id: 'calm',     emoji: '🌊', title: 'Ocean Calm',     desc: 'Waves + soft drones for anxiety',    color: '#DBEAFE', border: '#93C5FD', tag: 'Anxiety' },
    { id: 'focus',    emoji: '🎯', title: 'Deep Focus',     desc: 'Brown noise + lo-fi for studying',   color: '#EDE9FE', border: '#A78BFA', tag: 'Study' },
    { id: 'happy',    emoji: '☀️', title: 'Morning Boost',  desc: 'Bright arpeggios to lift your mood', color: '#FEF3C7', border: '#FCD34D', tag: 'Mood Lift' },
    { id: 'sleep',    emoji: '🌙', title: 'Sleep Sounds',   desc: 'Rain + deep drones for better sleep', color: '#F0FDF4', border: '#6EE7B7', tag: 'Sleep' },
    { id: 'meditate', emoji: '🧘', title: 'Meditation',     desc: 'Tibetan bowl tones + breath layer',  color: '#FFF7ED', border: '#FCA5A5', tag: 'Mindfulness' },
  ]

  return (
    <div style={{ padding: '24px 20px' }}>
      <button onClick={() => { stopMusic(); onBack() }} style={{ background: 'none', border: 'none', color: '#6C63FF', cursor: 'pointer', fontSize: 14, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 4 }}>
        <ArrowLeft size={16} /> Back
      </button>
      <h2 style={{ fontSize: 20, fontWeight: 700, marginBottom: 4 }}>Mood Music 🎵</h2>
      <p style={{ color: '#6B7280', fontSize: 14, marginBottom: 8 }}>Procedurally generated ambient soundscapes</p>
      <div style={{ background: '#FEF3C7', borderRadius: 10, padding: '8px 14px', marginBottom: 20, fontSize: 12, color: '#92400E' }}>
        🎧 Use headphones for the best experience. All sounds are generated live — no downloads needed.
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {playlists.map(p => (
          <button key={p.id} onClick={() => toggle(p.id)} style={{
            background: p.color,
            border: `2px solid ${playing === p.id ? p.border : 'transparent'}`,
            borderRadius: 16, padding: '16px', cursor: 'pointer', textAlign: 'left',
            display: 'flex', alignItems: 'center', gap: 14, transition: 'all 0.2s',
            boxShadow: playing === p.id ? `0 4px 20px ${p.border}80` : '0 2px 8px rgba(0,0,0,0.04)',
            transform: playing === p.id ? 'scale(1.01)' : 'scale(1)',
          }}>
            <span style={{ fontSize: 36 }}>{p.emoji}</span>
            <div style={{ flex: 1 }}>
              <p style={{ fontWeight: 700, fontSize: 15, color: '#1A1A2E' }}>{p.title}</p>
              <p style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>{p.desc}</p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <span style={{ background: 'white', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#6C63FF' }}>{p.tag}</span>
              <div style={{
                width: 38, height: 38, borderRadius: 19,
                background: playing === p.id ? '#6C63FF' : 'white',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
                transition: 'background 0.2s',
              }}>
                {playing === p.id
                  ? <Pause size={16} color="white" />
                  : <Play size={16} color="#6C63FF" />}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Live equalizer when playing */}
      {playing && (
        <div className="fade-in" style={{
          background: '#EDE9FE', borderRadius: 14, padding: '14px 18px',
          marginTop: 16, display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end' }}>
            {[10, 18, 12, 22, 8, 16, 14].map((h, i) => (
              <div key={i} style={{
                width: 4, height: h,
                background: 'linear-gradient(to top, #6C63FF, #a78bfa)',
                borderRadius: 2,
                animation: `pulse ${0.4 + i * 0.08}s ${i * 0.05}s infinite alternate`,
              }} />
            ))}
          </div>
          <div>
            <p style={{ fontSize: 13, color: '#7C3AED', fontWeight: 700 }}>
              ♪ {playlists.find(p => p.id === playing)?.title}
            </p>
            <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 2 }}>Tap again to stop</p>
          </div>
        </div>
      )}
    </div>
  )
}

// ── Main Wellness Zone Screen ───────────────────────────────────
const zones = [
  { id: 'breathing', emoji: '🌬️', title: '4-7-8 Breathing', desc: 'Calm anxiety in 2 min', color: '#EDE9FE', tag: 'Anxiety Relief' },
  { id: 'bubbles', emoji: '🫧', title: 'Pop Bubbles', desc: 'Tap away your stress', color: '#DBEAFE', tag: 'Stress Buster' },
  { id: 'gratitude', emoji: '🙏', title: 'Gratitude Journal', desc: '3 things, daily habit', color: '#FEF3C7', tag: 'Positivity' },
  { id: 'music', emoji: '🎵', title: 'Mood Music', desc: 'Sounds for every mood', color: '#D1FAE5', tag: 'Relaxation' },
]

export default function WellnessZone() {
  const [active, setActive] = useState(null)
  const navigate = useNavigate()

  if (active === 'breathing') return <div style={{ minHeight: '100vh' }}><BreathingGame onBack={() => setActive(null)} /></div>
  if (active === 'bubbles') return <div style={{ minHeight: '100vh' }}><BubbleGame onBack={() => setActive(null)} /></div>
  if (active === 'gratitude') return <div style={{ minHeight: '100vh' }}><GratitudeJournal onBack={() => setActive(null)} /></div>
  if (active === 'music') return <div style={{ minHeight: '100vh' }}><MoodMusic onBack={() => setActive(null)} /></div>

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      <div style={{ background: 'linear-gradient(135deg, #43C6AC 0%, #191654 100%)', padding: '50px 24px 28px' }}>
        <button onClick={() => navigate('/home')} style={{
          background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 16,
        }}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>Wellness Zone 🧘</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 }}>Games, tools & activities to de-stress</p>

        {/* Quick stats */}
        <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
          {[{ n: '5', l: 'Day Streak' }, { n: '12', l: 'Sessions Done' }, { n: '3', l: 'Badges' }].map(({ n, l }) => (
            <div key={l} style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 12, padding: '10px 14px', flex: 1, textAlign: 'center' }}>
              <p style={{ color: 'white', fontSize: 18, fontWeight: 700 }}>{n}</p>
              <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11 }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '24px 20px' }}>
        {/* Daily challenge */}
        <div style={{
          background: 'linear-gradient(135deg, #667eea20, #764ba220)',
          border: '2px solid #6C63FF30', borderRadius: 18, padding: '18px',
          marginBottom: 24, display: 'flex', gap: 14, alignItems: 'center',
        }}>
          <span style={{ fontSize: 36 }}>🎯</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 700, fontSize: 15, color: '#1A1A2E' }}>Today's Challenge</p>
            <p style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>Complete one breathing session + write 3 gratitudes</p>
          </div>
          <div style={{ background: '#6C63FF', borderRadius: 10, padding: '6px 12px', fontSize: 12, color: 'white', fontWeight: 600 }}>
            +50 pts
          </div>
        </div>

        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Choose Your Activity</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {zones.map(({ id, emoji, title, desc, color, tag }) => (
            <button key={id} onClick={() => setActive(id)} style={{
              background: color, border: 'none', borderRadius: 18,
              padding: '20px 16px', cursor: 'pointer', textAlign: 'left',
              transition: 'transform 0.2s', boxShadow: '0 2px 12px rgba(0,0,0,0.06)',
            }}
              onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.96)'; sounds.tap() }}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ fontSize: 36, marginBottom: 10 }}>{emoji}</div>
              <p style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E', marginBottom: 4 }}>{title}</p>
              <p style={{ fontSize: 12, color: '#6B7280', marginBottom: 10, lineHeight: 1.4 }}>{desc}</p>
              <span style={{ background: 'white', borderRadius: 20, padding: '3px 10px', fontSize: 11, fontWeight: 600, color: '#6C63FF' }}>{tag}</span>
            </button>
          ))}
        </div>

        {/* Badges */}
        <h2 style={{ fontSize: 16, fontWeight: 700, marginTop: 28, marginBottom: 14 }}>Your Badges 🏅</h2>
        <div style={{ display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4 }}>
          {[
            { emoji: '🌱', label: 'First Step', earned: true },
            { emoji: '🔥', label: '5-Day Streak', earned: true },
            { emoji: '🧘', label: 'Zen Master', earned: true },
            { emoji: '💪', label: 'Resilient', earned: false },
            { emoji: '🌟', label: 'Star Student', earned: false },
          ].map(({ emoji, label, earned }) => (
            <div key={label} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
              minWidth: 72, opacity: earned ? 1 : 0.35,
            }}>
              <div style={{
                width: 56, height: 56, borderRadius: 28,
                background: earned ? 'linear-gradient(135deg, #FEF3C7, #FDE68A)' : '#F3F4F6',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 26, border: earned ? '2px solid #FCD34D' : '2px solid #E5E7EB',
                boxShadow: earned ? '0 4px 12px rgba(252,211,77,0.4)' : 'none',
              }}>
                {emoji}
              </div>
              <span style={{ fontSize: 10, fontWeight: 600, color: earned ? '#374151' : '#9CA3AF', textAlign: 'center' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
