import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, TrendingUp, TrendingDown, Brain, Zap, RefreshCw } from 'lucide-react'
import { RadarChart, Radar, PolarGrid, PolarAngleAxis, ResponsiveContainer, LineChart, Line, XAxis, Tooltip } from 'recharts'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'

// Simulated AI-computed profile — in production this comes from aggregated check-in data
const profile = {
  name: 'Ravi',
  recoveryScore: 72,
  scoreTrend: +8,
  riskLevel: 'medium',
  peakStressTime: 'Late Night (10pm–1am)',
  mainTrigger: 'Exams & Academic Pressure',
  bestRelief: 'Breathing + Music',
  trend: 'Improving 📈',
  streakDays: 5,
  totalSessions: 12,
  interventionsTriggered: 3,
  radarData: [
    { axis: 'Resilience', value: 68 },
    { axis: 'Sleep', value: 45 },
    { axis: 'Social', value: 72 },
    { axis: 'Focus', value: 55 },
    { axis: 'Mood', value: 78 },
    { axis: 'Energy', value: 60 },
  ],
  weekTrend: [
    { day: 'Mon', score: 58 },
    { day: 'Tue', score: 52 },
    { day: 'Wed', score: 61 },
    { day: 'Thu', score: 65 },
    { day: 'Fri', score: 70 },
    { day: 'Sat', score: 68 },
    { day: 'Today', score: 72 },
  ],
  copingStrengths: ['Breathing exercises', 'Journaling', 'Peer support'],
  growthAreas: ['Sleep hygiene', 'Social connection', 'Focus under pressure'],
  interventionHistory: [
    { date: '3 days ago', trigger: 'Inactive 2 days + low mood', action: 'NeuroEase nudge + breathing', outcome: 'Engaged ✅' },
    { date: '1 week ago', trigger: 'High stress + exam week', action: 'Peer match + counselor suggestion', outcome: 'Booked session ✅' },
    { date: '2 weeks ago', trigger: 'Late night activity spike', action: 'Sleep hygiene nudge', outcome: 'Acknowledged ✅' },
  ],
}

const riskColors = { low: '#10B981', medium: '#F59E0B', high: '#EF4444' }
const riskBg = { low: '#D1FAE5', medium: '#FEF3C7', high: '#FEE2E2' }

function ScoreRing({ score, size = 120 }) {
  const r = (size / 2) - 10
  const circ = 2 * Math.PI * r
  const filled = (score / 100) * circ
  const color = score >= 70 ? '#10B981' : score >= 40 ? '#F59E0B' : '#EF4444'
  return (
    <div style={{ position: 'relative', width: size, height: size }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#F3F4F6" strokeWidth={10} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={10}
          strokeDasharray={`${filled} ${circ}`} strokeLinecap="round"
          style={{ transition: 'stroke-dasharray 1s ease' }} />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
      }}>
        <span style={{ fontSize: 26, fontWeight: 800, color }}>{score}</span>
        <span style={{ fontSize: 10, color: '#9CA3AF', fontWeight: 600 }}>/ 100</span>
      </div>
    </div>
  )
}

export default function DigitalTwin() {
  const navigate = useNavigate()
  const [tab, setTab] = useState('profile') // profile | interventions | insights

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: '#F7F8FC' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #6C63FF 100%)', padding: '50px 24px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
          <button onClick={() => { sounds.navigate(); navigate('/home') }} style={{
            background: 'rgba(255,255,255,0.15)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}><ArrowLeft size={20} /></button>
          <div>
            <h1 style={{ color: 'white', fontSize: 20, fontWeight: 700 }}>Digital Twin Profile</h1>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginTop: 2 }}>Your living mental health identity</p>
          </div>
          <button onClick={() => sounds.tap()} style={{
            marginLeft: 'auto', background: 'rgba(255,255,255,0.15)', border: 'none',
            borderRadius: 10, padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}><RefreshCw size={18} /></button>
        </div>

        {/* Recovery Score Hero */}
        <div style={{
          background: 'rgba(255,255,255,0.1)', borderRadius: 20, padding: '20px',
          display: 'flex', alignItems: 'center', gap: 20, backdropFilter: 'blur(10px)',
        }}>
          <ScoreRing score={profile.recoveryScore} size={110} />
          <div>
            <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, marginBottom: 4 }}>Emotional Recovery Score</p>
            <p style={{ color: 'white', fontSize: 22, fontWeight: 800 }}>{profile.recoveryScore}/100</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
              <TrendingUp size={14} color="#4ADE80" />
              <span style={{ color: '#4ADE80', fontSize: 13, fontWeight: 600 }}>+{profile.scoreTrend} this week</span>
            </div>
            <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 12, marginTop: 4 }}>{profile.trend}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', background: 'white', borderBottom: '1px solid #F3F4F6' }}>
        {[
          { id: 'profile', label: '🧠 Profile' },
          { id: 'interventions', label: '⚡ AI Actions' },
          { id: 'insights', label: '📊 Insights' },
        ].map(t => (
          <button key={t.id} onClick={() => { setTab(t.id); sounds.tap() }} style={{
            flex: 1, padding: '14px 8px', border: 'none', background: 'none', cursor: 'pointer',
            fontSize: 13, fontWeight: 600,
            color: tab === t.id ? '#6C63FF' : '#9CA3AF',
            borderBottom: tab === t.id ? '2px solid #6C63FF' : '2px solid transparent',
            transition: 'all 0.2s',
          }}>{t.label}</button>
        ))}
      </div>

      <div style={{ padding: '20px' }}>

        {/* ── PROFILE TAB ── */}
        {tab === 'profile' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* AI-generated identity card */}
            <div style={{ background: 'white', borderRadius: 20, padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
                <Brain size={18} color="#6C63FF" />
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>Your Mental Profile</h3>
                <span style={{ marginLeft: 'auto', background: '#EDE9FE', color: '#7C3AED', padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600 }}>AI Generated</span>
              </div>
              {[
                { label: '⏰ Peak Stress Time', value: profile.peakStressTime },
                { label: '🎯 Main Trigger', value: profile.mainTrigger },
                { label: '💊 Best Relief', value: profile.bestRelief },
                { label: '📈 Current Trend', value: profile.trend },
                { label: '🔥 Check-in Streak', value: `${profile.streakDays} days` },
              ].map(({ label, value }) => (
                <div key={label} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '10px 0', borderBottom: '1px solid #F9FAFB',
                }}>
                  <span style={{ fontSize: 13, color: '#6B7280' }}>{label}</span>
                  <span style={{ fontSize: 13, fontWeight: 600, color: '#1A1A2E', textAlign: 'right', maxWidth: '55%' }}>{value}</span>
                </div>
              ))}
            </div>

            {/* Radar chart */}
            <div style={{ background: 'white', borderRadius: 20, padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Wellness Dimensions</h3>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 16 }}>AI-computed from your activity patterns</p>
              <ResponsiveContainer width="100%" height={220}>
                <RadarChart data={profile.radarData}>
                  <PolarGrid stroke="#F3F4F6" />
                  <PolarAngleAxis dataKey="axis" tick={{ fontSize: 11, fill: '#6B7280' }} />
                  <Radar dataKey="value" stroke="#6C63FF" fill="#6C63FF" fillOpacity={0.25} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>

            {/* Strengths & Growth */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div style={{ background: '#F0FDF4', borderRadius: 16, padding: '16px' }}>
                <p style={{ fontWeight: 700, fontSize: 13, color: '#065F46', marginBottom: 10 }}>💪 Strengths</p>
                {profile.copingStrengths.map(s => (
                  <div key={s} style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 6 }}>
                    <span style={{ color: '#10B981', fontSize: 12, marginTop: 1 }}>✓</span>
                    <span style={{ fontSize: 12, color: '#374151', lineHeight: 1.4 }}>{s}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: '#FEF3C7', borderRadius: 16, padding: '16px' }}>
                <p style={{ fontWeight: 700, fontSize: 13, color: '#92400E', marginBottom: 10 }}>🌱 Growth Areas</p>
                {profile.growthAreas.map(s => (
                  <div key={s} style={{ display: 'flex', gap: 6, alignItems: 'flex-start', marginBottom: 6 }}>
                    <span style={{ color: '#F59E0B', fontSize: 12, marginTop: 1 }}>→</span>
                    <span style={{ fontSize: 12, color: '#374151', lineHeight: 1.4 }}>{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── AI INTERVENTIONS TAB ── */}
        {tab === 'interventions' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ background: 'linear-gradient(135deg, #EDE9FE, #DBEAFE)', borderRadius: 16, padding: '16px 18px' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <Zap size={20} color="#6C63FF" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>AI Intervention Engine</p>
                  <p style={{ fontSize: 13, color: '#6B7280', marginTop: 3, lineHeight: 1.5 }}>
                    NeuroEase automatically detects distress patterns and deploys the right support — before you even ask.
                  </p>
                </div>
              </div>
            </div>

            {/* How it works */}
            <div style={{ background: 'white', borderRadius: 20, padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>How It Works</h3>
              {[
                { step: '1', icon: '👁️', title: 'Passive Detection', desc: 'Monitors check-in frequency, mood patterns, late-night activity, and engagement drops' },
                { step: '2', icon: '🧠', title: 'AI Risk Assessment', desc: 'Combines signals to compute real-time risk score and identify the right intervention type' },
                { step: '3', icon: '⚡', title: 'Auto-Deploy Support', desc: 'Sends the right nudge — NeuroEase message, breathing prompt, peer match, or counselor alert' },
                { step: '4', icon: '📈', title: 'Track Outcome', desc: 'Measures if intervention worked and refines future responses for your profile' },
              ].map(({ step, icon, title, desc }) => (
                <div key={step} style={{ display: 'flex', gap: 14, marginBottom: 16, alignItems: 'flex-start' }}>
                  <div style={{ width: 36, height: 36, borderRadius: 18, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{icon}</div>
                  <div>
                    <p style={{ fontWeight: 600, fontSize: 14, color: '#1A1A2E' }}>{title}</p>
                    <p style={{ fontSize: 13, color: '#6B7280', marginTop: 3, lineHeight: 1.5 }}>{desc}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Intervention history */}
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Your Intervention History</h3>
            {profile.interventionHistory.map((item, i) => (
              <div key={i} style={{ background: 'white', borderRadius: 16, padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', borderLeft: '4px solid #6C63FF' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                  <span style={{ fontSize: 12, color: '#9CA3AF' }}>{item.date}</span>
                  <span style={{ fontSize: 12, color: '#10B981', fontWeight: 600 }}>{item.outcome}</span>
                </div>
                <p style={{ fontSize: 13, color: '#6B7280', marginBottom: 6 }}>
                  <span style={{ fontWeight: 600, color: '#374151' }}>Trigger: </span>{item.trigger}
                </p>
                <p style={{ fontSize: 13, color: '#6B7280' }}>
                  <span style={{ fontWeight: 600, color: '#374151' }}>Action: </span>{item.action}
                </p>
              </div>
            ))}

            {/* Live trigger rules */}
            <div style={{ background: 'white', borderRadius: 20, padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Active Trigger Rules</h3>
              {[
                { condition: 'Inactive 3+ days', action: 'NeuroEase sends a warm nudge', color: '#EDE9FE', icon: '💬' },
                { condition: 'Mood score < 2 for 2 days', action: 'Suggest counselor booking', color: '#FEE2E2', icon: '📅' },
                { condition: 'Late night + high stress', action: 'Sleep hygiene tip + breathing', color: '#FEF3C7', icon: '🌙' },
                { condition: 'Exam week detected', action: 'Proactive peer match offer', color: '#D1FAE5', icon: '👥' },
              ].map(({ condition, action, color, icon }) => (
                <div key={condition} style={{ background: color, borderRadius: 12, padding: '12px 14px', marginBottom: 10, display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: 18 }}>{icon}</span>
                  <div>
                    <p style={{ fontSize: 13, fontWeight: 600, color: '#1A1A2E' }}>If: {condition}</p>
                    <p style={{ fontSize: 12, color: '#6B7280', marginTop: 2 }}>Then: {action}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── INSIGHTS TAB ── */}
        {tab === 'insights' && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Score trend */}
            <div style={{ background: 'white', borderRadius: 20, padding: '20px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Recovery Score — 7 Days</h3>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 16 }}>Higher = better emotional wellbeing</p>
              <ResponsiveContainer width="100%" height={150}>
                <LineChart data={profile.weekTrend}>
                  <XAxis dataKey="day" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
                  <Line type="monotone" dataKey="score" stroke="#6C63FF" strokeWidth={2.5}
                    dot={{ fill: '#6C63FF', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Stats */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              {[
                { label: 'Total Sessions', value: profile.totalSessions, icon: '🧘', color: '#EDE9FE' },
                { label: 'AI Interventions', value: profile.interventionsTriggered, icon: '⚡', color: '#DBEAFE' },
                { label: 'Streak Days', value: profile.streakDays, icon: '🔥', color: '#FEF3C7' },
                { label: 'Risk Level', value: profile.riskLevel.toUpperCase(), icon: '🛡️', color: riskBg[profile.riskLevel] },
              ].map(({ label, value, icon, color }) => (
                <div key={label} style={{ background: color, borderRadius: 16, padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: 28, marginBottom: 6 }}>{icon}</div>
                  <p style={{ fontSize: 20, fontWeight: 800, color: '#1A1A2E' }}>{value}</p>
                  <p style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>{label}</p>
                </div>
              ))}
            </div>

            {/* Mitra's personal insight */}
            <div style={{
              background: 'linear-gradient(135deg, #667eea15, #764ba215)',
              border: '1px solid #6C63FF30', borderRadius: 20, padding: '20px',
            }}>
              <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <div style={{ width: 44, height: 44, borderRadius: 22, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>🧕</div>
                <div>
                  <p style={{ fontWeight: 700, fontSize: 14, color: '#6C63FF', marginBottom: 6 }}>NeuroEase Personal Insight</p>
                  <p style={{ fontSize: 14, color: '#374151', lineHeight: 1.7, fontStyle: 'italic' }}>
                    "Ravi, tumhara recovery score is week 8 points badha hai — ye bahut achha sign hai! 🌟 Tumhara peak stress time late night hai, toh kal se 10 baje phone rakh do aur breathing try karo. Tum bahut strong ho."
                  </p>
                </div>
              </div>
            </div>

            {/* Revenue model card — visible to admin view */}
            <div style={{ background: '#1A1A2E', borderRadius: 20, padding: '20px' }}>
              <p style={{ color: '#9CA3AF', fontSize: 11, fontWeight: 600, marginBottom: 12, textTransform: 'uppercase', letterSpacing: 1 }}>Platform Intelligence</p>
              <p style={{ color: 'white', fontSize: 14, fontWeight: 700, marginBottom: 8 }}>This profile powers:</p>
              {[
                '🎯 Personalized interventions (not generic advice)',
                '📊 College dropout risk prediction',
                '💰 Premium AI Insights reports for institutions',
                '🏆 Wellness certification tracking',
              ].map(item => (
                <p key={item} style={{ color: 'rgba(255,255,255,0.7)', fontSize: 13, marginBottom: 6, lineHeight: 1.5 }}>{item}</p>
              ))}
            </div>
          </div>
        )}
      </div>
      <BottomNav />
    </div>
  )
}
