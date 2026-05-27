import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Smartphone, Clock, TrendingUp } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, ReferenceLine, Cell
} from 'recharts'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'

// ── Simulated hourly stress data (0–100) ─────────────────────
// In production this is computed from mood check-ins + activity patterns
const hourlyStress = [
  { hour: '6am', stress: 18, label: '6am' },
  { hour: '7am', stress: 22, label: '7am' },
  { hour: '8am', stress: 35, label: '8am' },
  { hour: '9am', stress: 48, label: '9am' },
  { hour: '10am', stress: 55, label: '10am' },
  { hour: '11am', stress: 62, label: '11am' },
  { hour: '12pm', stress: 45, label: '12pm' },
  { hour: '1pm', stress: 38, label: '1pm' },
  { hour: '2pm', stress: 52, label: '2pm' },
  { hour: '3pm', stress: 70, label: '3pm' },
  { hour: '4pm', stress: 65, label: '4pm' },
  { hour: '5pm', stress: 50, label: '5pm' },
  { hour: '6pm', stress: 40, label: '6pm' },
  { hour: '7pm', stress: 35, label: '7pm' },
  { hour: '8pm', stress: 42, label: '8pm' },
  { hour: '9pm', stress: 58, label: '9pm' },
  { hour: '10pm', stress: 72, label: '10pm' },
  { hour: '11pm', stress: 80, label: '11pm' },
  { hour: '12am', stress: 68, label: '12am' },
]

// ── Simulated screen time data ────────────────────────────────
const screenTimeApps = [
  { app: 'Instagram', time: 142, icon: '📸', color: '#E1306C', category: 'Social' },
  { app: 'YouTube', time: 98, icon: '▶️', color: '#FF0000', category: 'Entertainment' },
  { app: 'WhatsApp', time: 76, icon: '💬', color: '#25D366', category: 'Social' },
  { app: 'NeuroEase', time: 45, icon: '🧠', color: '#6C63FF', category: 'Wellness' },
  { app: 'Chrome', time: 38, icon: '🌐', color: '#4285F4', category: 'Productivity' },
  { app: 'Snapchat', time: 32, icon: '👻', color: '#FFFC00', category: 'Social' },
  { app: 'Twitter/X', time: 28, icon: '🐦', color: '#1DA1F2', category: 'Social' },
  { app: 'Spotify', time: 22, icon: '🎵', color: '#1DB954', category: 'Music' },
]

const weeklyScreenTime = [
  { day: 'Mon', hours: 4.2 },
  { day: 'Tue', hours: 5.8 },
  { day: 'Wed', hours: 6.1 },
  { day: 'Thu', hours: 3.9 },
  { day: 'Fri', hours: 7.2 },
  { day: 'Sat', hours: 8.5 },
  { day: 'Today', hours: 3.1 },
]

function stressColor(val) {
  if (val >= 70) return '#EF4444'
  if (val >= 50) return '#F59E0B'
  return '#10B981'
}

function fmtMins(mins) {
  if (mins >= 60) return `${Math.floor(mins / 60)}h ${mins % 60}m`
  return `${mins}m`
}

const totalScreen = screenTimeApps.reduce((s, a) => s + a.time, 0)
const peakHour = hourlyStress.reduce((a, b) => a.stress > b.stress ? a : b)
const calmHour = hourlyStress.reduce((a, b) => a.stress < b.stress ? a : b)

// Custom bar color based on stress level
function StressBar(props) {
  const { x, y, width, height, value } = props
  return <rect x={x} y={y} width={width} height={height} fill={stressColor(value)} rx={3} />
}

export default function Insights() {
  const navigate = useNavigate()

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: '#F7F8FC' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #6C63FF 100%)', padding: '50px 24px 24px' }}>
        <button onClick={() => { sounds.navigate(); navigate('/home') }} style={{
          background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 16,
        }}><ArrowLeft size={20} /></button>
        <h1 style={{ color: 'white', fontSize: 20, fontWeight: 700 }}>Stress & Screen Insights</h1>
        <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 4 }}>Today's patterns · AI-analyzed</p>

        {/* Quick summary chips */}
        <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
          {[
            { icon: '🔴', label: `Peak stress: ${peakHour.label}`, bg: '#FEE2E2', color: '#991B1B' },
            { icon: '🟢', label: `Calmest: ${calmHour.label}`, bg: '#D1FAE5', color: '#065F46' },
            { icon: '📱', label: `Screen: ${fmtMins(totalScreen)}`, bg: '#EDE9FE', color: '#5B21B6' },
          ].map(({ icon, label, bg, color }) => (
            <div key={label} style={{ background: bg, borderRadius: 20, padding: '5px 12px', fontSize: 12, color, fontWeight: 600 }}>
              {icon} {label}
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '20px' }}>

        {/* ── HOURLY STRESS GRAPH ── */}
        <div style={{ background: 'white', borderRadius: 20, padding: '20px', marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Stress Level — Today by Hour</h3>
          </div>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 16 }}>
            🟢 Low (0–49) &nbsp; 🟡 Moderate (50–69) &nbsp; 🔴 High (70+)
          </p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={hourlyStress} margin={{ left: -20 }}>
              <XAxis dataKey="label" tick={{ fontSize: 9, fill: '#9CA3AF' }} axisLine={false} tickLine={false}
                interval={2} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 10, fontSize: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                formatter={(v) => [`${v}`, 'Stress']}
              />
              <ReferenceLine y={70} stroke="#EF444440" strokeDasharray="4 4" />
              <ReferenceLine y={50} stroke="#F59E0B40" strokeDasharray="4 4" />
              <Bar dataKey="stress" radius={[3, 3, 0, 0]} shape={<StressBar />} />
            </BarChart>
          </ResponsiveContainer>

          {/* Peak stress insight */}
          <div style={{ background: '#FEF3C7', borderRadius: 12, padding: '10px 14px', marginTop: 12, fontSize: 13, color: '#92400E' }}>
            ⚡ Your stress peaks at <strong>{peakHour.label}</strong> ({peakHour.stress}/100). Try a breathing session before this time tomorrow.
          </div>
        </div>

        {/* ── SCREEN TIME — APP BREAKDOWN ── */}
        <div style={{ background: 'white', borderRadius: 20, padding: '20px', marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Smartphone size={16} color="#6C63FF" />
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Screen Time Today</h3>
            <span style={{ marginLeft: 'auto', fontSize: 13, fontWeight: 700, color: '#6C63FF' }}>{fmtMins(totalScreen)}</span>
          </div>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 16 }}>App usage breakdown</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {screenTimeApps.map(({ app, time, icon, color, category }) => {
              const pct = Math.round((time / totalScreen) * 100)
              return (
                <div key={app}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 5 }}>
                    <span style={{ fontSize: 18, width: 24, textAlign: 'center' }}>{icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#1A1A2E' }}>{app}</span>
                        <span style={{ fontSize: 12, color: '#6B7280' }}>{fmtMins(time)} · {pct}%</span>
                      </div>
                      <div style={{ height: 6, background: '#F3F4F6', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', width: `${pct}%`, background: color, borderRadius: 3, transition: 'width 0.8s ease' }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 10, color: '#9CA3AF', width: 70, textAlign: 'right' }}>{category}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Social media insight */}
          {screenTimeApps.filter(a => a.category === 'Social').reduce((s, a) => s + a.time, 0) > 120 && (
            <div style={{ background: '#FEE2E2', borderRadius: 12, padding: '10px 14px', marginTop: 14, fontSize: 13, color: '#991B1B' }}>
              📱 You spent <strong>{fmtMins(screenTimeApps.filter(a => a.category === 'Social').reduce((s, a) => s + a.time, 0))}</strong> on social media today. High social media use is linked to increased anxiety. Consider a 30-min break.
            </div>
          )}
        </div>

        {/* ── WEEKLY SCREEN TIME ── */}
        <div style={{ background: 'white', borderRadius: 20, padding: '20px', marginBottom: 20, boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
            <Clock size={16} color="#6C63FF" />
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Weekly Screen Time</h3>
          </div>
          <ResponsiveContainer width="100%" height={130}>
            <BarChart data={weeklyScreenTime} margin={{ left: -20 }}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} unit="h" />
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} formatter={v => [`${v}h`, 'Screen time']} />
              <ReferenceLine y={6} stroke="#EF444440" strokeDasharray="4 4" label={{ value: 'Limit', position: 'right', fontSize: 9, fill: '#EF4444' }} />
              <Bar dataKey="hours" radius={[4, 4, 0, 0]}>
                {weeklyScreenTime.map((entry, i) => (
                  <Cell key={i} fill={entry.hours > 6 ? '#EF4444' : entry.hours > 4 ? '#F59E0B' : '#6C63FF'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 8 }}>🔴 Above 6h/day is linked to higher stress levels</p>
        </div>

        {/* ── AI RECOMMENDATION ── */}
        <div style={{ background: 'linear-gradient(135deg, #667eea15, #764ba215)', border: '1px solid #6C63FF30', borderRadius: 20, padding: '18px' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <div style={{ width: 40, height: 40, borderRadius: 20, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, flexShrink: 0 }}>🧠</div>
            <div>
              <p style={{ fontWeight: 700, fontSize: 14, color: '#6C63FF', marginBottom: 6 }}>NeuroEase Recommendation</p>
              <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.7 }}>
                Your stress peaks at <strong>{peakHour.label}</strong> and you're spending significant time on social media. Try setting a 30-min screen limit on Instagram and doing a breathing session at <strong>{peakHour.label}</strong> tomorrow.
              </p>
              <button onClick={() => navigate('/wellness')} style={{
                background: '#6C63FF', border: 'none', borderRadius: 10, padding: '8px 16px',
                color: 'white', fontSize: 13, fontWeight: 600, cursor: 'pointer', marginTop: 12,
              }}>
                Start Breathing Session →
              </button>
            </div>
          </div>
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
