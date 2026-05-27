import { useNavigate } from 'react-router-dom'
import { Bell, ChevronRight, Flame, BookOpen, Wind } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'
import { useUser } from '../context/UserContext'

const quickActions = [
  { icon: '😊', label: 'Mood Check', path: '/mood', color: '#EDE9FE', iconColor: '#7C3AED' },
  { icon: '🧕', label: 'Talk to Neuro', path: '/mitra', color: '#DBEAFE', iconColor: '#1D4ED8' },
  { icon: '🧘', label: 'Wellness Zone', path: '/wellness', color: '#D1FAE5', iconColor: '#065F46' },
  { icon: '👥', label: 'Peer Chat', path: '/peers', color: '#FCE7F3', iconColor: '#BE185D' },
  { icon: '📅', label: 'Book Counselor', path: '/counselor', color: '#E0E7FF', iconColor: '#4338CA' },
  { icon: '📊', label: 'Insights', path: '/insights', color: '#FEF3C7', iconColor: '#92400E' },
  { icon: '🆘', label: 'SOS Help', path: '/sos', color: '#FEE2E2', iconColor: '#DC2626' },
]

const tips = [
  { icon: <Wind size={18} />, title: '4-7-8 Breathing', desc: 'Inhale 4s, hold 7s, exhale 8s. Reduces anxiety instantly.', color: '#EFF6FF' },
  { icon: <BookOpen size={18} />, title: 'Daily Journaling', desc: 'Write 3 things you\'re grateful for each morning.', color: '#F0FDF4' },
  { icon: <Flame size={18} />, title: 'Stay Consistent', desc: 'Check in daily - small habits build mental resilience.', color: '#FFF7ED' },
]

export default function Home() {
  const navigate = useNavigate()
  const { user } = useUser()
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good Morning' : hour < 17 ? 'Good Afternoon' : 'Good Evening'
  const displayName = user?.name?.split(' ')[0] || 'Student'

  return (
    <div style={{ paddingBottom: 90 }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '50px 24px 30px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
            <img src="/logo.PNG" alt="logo" style={{ width: 42, height: 42, borderRadius: 12, objectFit: 'cover', background: 'rgba(255,255,255,0.2)' }}
              onError={e => e.target.style.display = 'none'} />
            <div>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{greeting}, {displayName} 👋</p>
              <h1 style={{ color: 'white', fontSize: 20, fontWeight: 700, marginTop: 2 }}>How are you today?</h1>
              {user?.college && <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, marginTop: 2 }}>🏫 {user.college}</p>}
            </div>
          </div>
          <button style={{ background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 12, padding: 10, cursor: 'pointer' }}>
            <Bell size={20} color="white" />
          </button>
        </div>

        {/* Mood streak */}
        <div style={{
          background: 'rgba(255,255,255,0.15)', borderRadius: 16, padding: '14px 18px',
          marginTop: 20, display: 'flex', alignItems: 'center', gap: 12,
          backdropFilter: 'blur(10px)',
        }}>
          <span style={{ fontSize: 28 }}>🔥</span>
          <div>
            <p style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>5 Day Streak!</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>Keep checking in daily</p>
          </div>
          <button onClick={() => navigate('/mood')} style={{
            marginLeft: 'auto', background: 'white', border: 'none', borderRadius: 10,
            padding: '8px 14px', color: '#6C63FF', fontWeight: 600, fontSize: 13, cursor: 'pointer',
          }}>
            Check In
          </button>
        </div>
      </div>

      <div style={{ padding: '24px 20px' }}>
        {/* Risk nudge card */}
        <div style={{
          background: 'linear-gradient(135deg, #FEF3C7, #FDE68A)',
          borderRadius: 16, padding: '16px 18px', marginBottom: 24,
          border: '1px solid #FCD34D', display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 24 }}>⚡</span>
          <div style={{ flex: 1 }}>
            <p style={{ fontWeight: 600, fontSize: 14, color: '#92400E' }}>Exam season detected</p>
            <p style={{ fontSize: 12, color: '#B45309', marginTop: 2 }}>Stress levels tend to rise. Want a quick breathing exercise?</p>
          </div>
          <ChevronRight size={18} color="#92400E" />
        </div>

        {/* Mitra feature highlight */}
        <div onClick={() => navigate('/mitra')} style={{
          background: 'linear-gradient(135deg, #667eea, #764ba2)',
          borderRadius: 18, padding: '18px 20px', marginBottom: 16,
          display: 'flex', gap: 14, alignItems: 'center', cursor: 'pointer',
          boxShadow: '0 8px 24px rgba(108,99,255,0.3)',
        }}>
          <div style={{ fontSize: 48 }}>🧕</div>
          <div style={{ flex: 1 }}>
            <p style={{ color: 'white', fontWeight: 700, fontSize: 16 }}>Meet Neuro — Your AI Friend</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 3, lineHeight: 1.5 }}>
              Talks like a human. Listens in Hindi & English. No judgment.
            </p>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: '8px 14px', fontSize: 13, color: 'white', fontWeight: 600, whiteSpace: 'nowrap' }}>
            Chat Now →
          </div>
        </div>

        {/* 1-Minute Reset + Digital Twin row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          <div onClick={() => { sounds.tap(); navigate('/reset') }} style={{
            background: 'linear-gradient(135deg, #10B981, #059669)',
            borderRadius: 18, padding: '18px 16px', cursor: 'pointer',
            boxShadow: '0 6px 20px rgba(16,185,129,0.3)',
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🧘</div>
            <p style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>1-Min Reset</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 3 }}>Instant stress relief</p>
          </div>
          <div onClick={() => { sounds.tap(); navigate('/twin') }} style={{
            background: 'linear-gradient(135deg, #1A1A2E, #6C63FF)',
            borderRadius: 18, padding: '18px 16px', cursor: 'pointer',
            boxShadow: '0 6px 20px rgba(108,99,255,0.3)',
          }}>
            <div style={{ fontSize: 36, marginBottom: 8 }}>🧠</div>
            <p style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>Digital Twin</p>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12, marginTop: 3 }}>Your mental profile</p>
          </div>
        </div>

        {/* Quick Actions */}
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16, color: '#1A1A2E' }}>Quick Actions</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
          {quickActions.map(({ icon, label, path, color, iconColor }) => (
            <button key={path} onClick={() => navigate(path)} style={{
              background: color, border: 'none', borderRadius: 16, padding: '18px 16px',
              cursor: 'pointer', textAlign: 'left', transition: 'transform 0.2s',
            }}
              onMouseDown={e => { e.currentTarget.style.transform = 'scale(0.97)'; sounds.tap() }}
              onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
            >
              <div style={{ fontSize: 28, marginBottom: 8 }}>{icon}</div>
              <p style={{ fontWeight: 600, fontSize: 14, color: iconColor }}>{label}</p>
            </button>
          ))}
        </div>

        {/* Today's mood summary */}
        <div className="card" style={{ marginBottom: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>This Week's Mood</h3>
            <span style={{ fontSize: 12, color: '#6C63FF', fontWeight: 500 }}>View all</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 6 }}>
            {[
              { day: 'Mon', emoji: '😊', h: 70, color: '#10B981' },
              { day: 'Tue', emoji: '😐', h: 45, color: '#F59E0B' },
              { day: 'Wed', emoji: '😔', h: 30, color: '#EF4444' },
              { day: 'Thu', emoji: '😊', h: 65, color: '#10B981' },
              { day: 'Fri', emoji: '😄', h: 85, color: '#10B981' },
              { day: 'Sat', emoji: '😊', h: 75, color: '#10B981' },
              { day: 'Today', emoji: '❓', h: 50, color: '#6C63FF' },
            ].map(({ day, emoji, h, color }) => (
              <div key={day} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flex: 1 }}>
                <span style={{ fontSize: 14 }}>{emoji}</span>
                <div style={{ width: '100%', height: h * 0.6, background: color, borderRadius: 4, opacity: 0.8 }} />
                <span style={{ fontSize: 9, color: '#9CA3AF', fontWeight: 500 }}>{day}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Wellness Tips */}
        <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 16 }}>Wellness Tips</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {tips.map(({ icon, title, desc, color }) => (
            <div key={title} style={{
              background: color, borderRadius: 14, padding: '14px 16px',
              display: 'flex', gap: 14, alignItems: 'flex-start',
            }}>
              <div style={{ color: '#6C63FF', marginTop: 2 }}>{icon}</div>
              <div>
                <p style={{ fontWeight: 600, fontSize: 14, marginBottom: 3 }}>{title}</p>
                <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.5 }}>{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <BottomNav />

      {/* Floating Reset pill */}
      <div style={{
        position: 'fixed', bottom: 80, right: 16,
        display: 'flex', flexDirection: 'column', gap: 10, zIndex: 200,
      }}>
        <button onClick={() => { sounds.tap(); navigate('/reset') }} style={{
          background: 'linear-gradient(135deg, #10B981, #059669)',
          border: 'none', borderRadius: 28, padding: '12px 18px',
          color: 'white', fontWeight: 700, fontSize: 13, cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(16,185,129,0.5)',
          display: 'flex', alignItems: 'center', gap: 6,
        }}>🧘 Reset</button>
        <button onClick={() => { sounds.warning(); navigate('/sos') }} style={{
          background: '#EF4444', border: 'none', borderRadius: 28, padding: '10px 18px',
          color: 'white', fontWeight: 700, fontSize: 13, cursor: 'pointer',
          boxShadow: '0 4px 16px rgba(239,68,68,0.5)',
        }}>🆘 SOS</button>
      </div>
    </div>
  )
}
