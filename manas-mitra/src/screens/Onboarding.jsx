import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { Heart, Shield, Users, ChevronRight } from 'lucide-react'

const slides = [
  {
    icon: '🧠',
    title: 'NeuroEase',
    subtitle: 'Your Mental Wellness Companion',
    desc: 'A safe, private space for college students to find support, track emotions, and connect with help - in your language.',
    bg: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  {
    icon: '🤝',
    title: 'You\'re Not Alone',
    subtitle: 'Peer Support + AI Guidance',
    desc: 'Connect anonymously with peers who understand. Our AI detects early signs of stress and nudges you before things get heavy.',
    bg: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
  },
  {
    icon: '🔒',
    title: 'Private & Safe',
    subtitle: 'Your data, your control',
    desc: 'Everything is anonymized. You choose what to share. No names, no judgment - just support when you need it.',
    bg: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
  },
]

export default function Onboarding() {
  const [current, setCurrent] = useState(0)
  const navigate = useNavigate()

  const next = () => {
    if (current < slides.length - 1) setCurrent(current + 1)
    else navigate('/auth')
  }

  const slide = slides[current]

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Hero Section */}
      <div style={{
        background: slide.bg,
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px 32px 40px',
        transition: 'background 0.5s ease',
        minHeight: '55vh',
      }}>
        <div style={{ fontSize: 80, marginBottom: 24, animation: 'pulse 2s infinite' }}>
          {slide.icon === '🧠' ? (
            <img src="/logo.PNG" alt="NeuroEase" style={{ width: 90, height: 90, borderRadius: 24, objectFit: 'cover' }}
              onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='block' }} />
          ) : null}
          <span style={{ display: slide.icon === '🧠' ? 'none' : 'block' }}>{slide.icon}</span>
        </div>
        <h1 style={{ color: 'white', fontSize: 28, fontWeight: 700, textAlign: 'center', marginBottom: 8 }}>
          {slide.title}
        </h1>
        <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 15, fontWeight: 500, textAlign: 'center' }}>
          {slide.subtitle}
        </p>
      </div>

      {/* Content Section */}
      <div style={{ padding: '32px 24px 40px', background: 'white' }}>
        <p style={{ color: '#6B7280', fontSize: 15, lineHeight: 1.7, textAlign: 'center', marginBottom: 32 }}>
          {slide.desc}
        </p>

        {/* Dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 32 }}>
          {slides.map((_, i) => (
            <div key={i} onClick={() => setCurrent(i)} style={{
              width: i === current ? 24 : 8,
              height: 8,
              borderRadius: 4,
              background: i === current ? '#6C63FF' : '#E5E7EB',
              cursor: 'pointer',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>

        <button className="btn-primary" onClick={next} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
          {current < slides.length - 1 ? 'Next' : 'Get Started'}
          <ChevronRight size={18} />
        </button>

        {current < slides.length - 1 && (
          <button onClick={() => navigate('/auth')} style={{
            background: 'none', border: 'none', color: '#9CA3AF', fontSize: 14,
            cursor: 'pointer', width: '100%', marginTop: 16, padding: 8,
          }}>
            Skip
          </button>
        )}

        {/* Trust badges */}
        <div style={{ display: 'flex', justifyContent: 'space-around', marginTop: 32, paddingTop: 24, borderTop: '1px solid #F3F4F6' }}>
          {[
            { icon: <Shield size={16} />, label: 'Private' },
            { icon: <Heart size={16} />, label: 'Safe Space' },
            { icon: <Users size={16} />, label: 'Community' },
          ].map(({ icon, label }) => (
            <div key={label} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, color: '#9CA3AF', fontSize: 11 }}>
              {icon}
              <span>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
