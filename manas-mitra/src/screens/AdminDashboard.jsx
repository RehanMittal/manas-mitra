import { useNavigate } from 'react-router-dom'
import { ArrowLeft, TrendingUp, TrendingDown, Users, AlertTriangle, Calendar, Download } from 'lucide-react'
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const weeklyMood = [
  { day: 'Mon', avg: 3.8, checkins: 142 },
  { day: 'Tue', avg: 3.5, checkins: 156 },
  { day: 'Wed', avg: 3.1, checkins: 178 },
  { day: 'Thu', avg: 2.9, checkins: 201 },
  { day: 'Fri', avg: 3.2, checkins: 189 },
  { day: 'Sat', avg: 3.7, checkins: 134 },
  { day: 'Sun', avg: 3.9, checkins: 98 },
]

const stressFactors = [
  { name: 'Exams', count: 89 },
  { name: 'Finances', count: 67 },
  { name: 'Loneliness', count: 54 },
  { name: 'Sleep', count: 48 },
  { name: 'Family', count: 32 },
]

const riskDist = [
  { name: 'Low', value: 62, color: '#10B981' },
  { name: 'Medium', value: 28, color: '#F59E0B' },
  { name: 'High', value: 10, color: '#EF4444' },
]

const alerts = [
  { id: 1, msg: '12 students flagged high distress in last 24h', type: 'danger', time: '2h ago' },
  { id: 2, msg: 'Exam week: stress levels 40% above baseline', type: 'warning', time: '1d ago' },
  { id: 3, msg: 'Peer support engagement up 23% this week', type: 'success', time: '2d ago' },
]

const stats = [
  { label: 'Active Students', value: '1,247', icon: <Users size={20} />, change: '+12%', up: true, color: '#EDE9FE', iconColor: '#7C3AED' },
  { label: 'Daily Check-ins', value: '342', icon: <Calendar size={20} />, change: '+8%', up: true, color: '#DBEAFE', iconColor: '#1D4ED8' },
  { label: 'High Risk', value: '28', icon: <AlertTriangle size={20} />, change: '+3', up: false, color: '#FEE2E2', iconColor: '#DC2626' },
  { label: 'Sessions Booked', value: '89', icon: <TrendingUp size={20} />, change: '+15%', up: true, color: '#D1FAE5', iconColor: '#065F46' },
]

export default function AdminDashboard() {
  const navigate = useNavigate()

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90, background: '#F7F8FC' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #1A1A2E 0%, #16213E 100%)', padding: '50px 24px 28px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
          <button onClick={() => navigate('/home')} style={{
            background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}>
            <ArrowLeft size={20} />
          </button>
          <button style={{
            background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: 10,
            padding: '8px 14px', cursor: 'pointer', color: 'white', display: 'flex', gap: 6, alignItems: 'center', fontSize: 13,
          }}>
            <Download size={16} /> Export
          </button>
        </div>
        <h1 style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>Admin Dashboard</h1>
        <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 13, marginTop: 4 }}>Delhi University · March 2026</p>

        {/* Alert banner */}
        <div style={{
          background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)',
          borderRadius: 12, padding: '12px 16px', marginTop: 16,
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          <AlertTriangle size={18} color="#EF4444" />
          <p style={{ color: '#FCA5A5', fontSize: 13 }}>⚠️ Exam week detected - stress levels elevated. Consider scheduling group sessions.</p>
        </div>
      </div>

      <div style={{ padding: '20px' }}>
        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 24 }}>
          {stats.map(({ label, value, icon, change, up, color, iconColor }) => (
            <div key={label} style={{ background: 'white', borderRadius: 16, padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                <div style={{ background: color, borderRadius: 10, padding: 8, color: iconColor }}>{icon}</div>
                <span style={{ fontSize: 11, fontWeight: 600, color: up ? '#10B981' : '#EF4444', display: 'flex', alignItems: 'center', gap: 2 }}>
                  {up ? <TrendingUp size={12} /> : <TrendingDown size={12} />} {change}
                </span>
              </div>
              <p style={{ fontSize: 22, fontWeight: 700, color: '#1A1A2E' }}>{value}</p>
              <p style={{ fontSize: 12, color: '#9CA3AF', marginTop: 2 }}>{label}</p>
            </div>
          ))}
        </div>

        {/* Mood trend chart */}
        <div style={{ background: 'white', borderRadius: 20, padding: '20px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
            <h3 style={{ fontSize: 15, fontWeight: 700 }}>Weekly Mood Trend</h3>
            <span style={{ fontSize: 12, color: '#6C63FF', fontWeight: 500 }}>Avg Score / 5</span>
          </div>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={weeklyMood}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis domain={[1, 5]} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={20} />
              <Tooltip
                contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', fontSize: 12 }}
                formatter={(v) => [v.toFixed(1), 'Avg Mood']}
              />
              <Line type="monotone" dataKey="avg" stroke="#6C63FF" strokeWidth={2.5} dot={{ fill: '#6C63FF', r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Risk distribution + Stressors */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          {/* Pie */}
          <div style={{ background: 'white', borderRadius: 20, padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={100}>
              <PieChart>
                <Pie data={riskDist} cx="50%" cy="50%" innerRadius={28} outerRadius={45} dataKey="value" paddingAngle={3}>
                  {riskDist.map((entry, i) => <Cell key={i} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(v) => [`${v}%`, '']} contentStyle={{ fontSize: 11, borderRadius: 8 }} />
              </PieChart>
            </ResponsiveContainer>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 8 }}>
              {riskDist.map(({ name, value, color }) => (
                <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 4, background: color }} />
                  <span style={{ color: '#6B7280' }}>{name}</span>
                  <span style={{ marginLeft: 'auto', fontWeight: 600 }}>{value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Bar */}
          <div style={{ background: 'white', borderRadius: 20, padding: '16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
            <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Top Stressors</h3>
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={stressFactors} layout="vertical" margin={{ left: -10 }}>
                <XAxis type="number" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10, fill: '#6B7280' }} axisLine={false} tickLine={false} width={55} />
                <Tooltip contentStyle={{ fontSize: 11, borderRadius: 8 }} />
                <Bar dataKey="count" fill="#6C63FF" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Check-in volume */}
        <div style={{ background: 'white', borderRadius: 20, padding: '20px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 16 }}>Daily Check-in Volume</h3>
          <ResponsiveContainer width="100%" height={120}>
            <BarChart data={weeklyMood}>
              <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} width={30} />
              <Tooltip contentStyle={{ borderRadius: 10, fontSize: 12 }} />
              <Bar dataKey="checkins" fill="#43C6AC" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Alerts */}
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Recent Alerts</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {alerts.map(({ id, msg, type, time }) => (
            <div key={id} style={{
              background: type === 'danger' ? '#FEF2F2' : type === 'warning' ? '#FFFBEB' : '#F0FDF4',
              border: `1px solid ${type === 'danger' ? '#FECACA' : type === 'warning' ? '#FDE68A' : '#BBF7D0'}`,
              borderRadius: 12, padding: '14px 16px', display: 'flex', gap: 10, alignItems: 'flex-start',
            }}>
              <span style={{ fontSize: 16 }}>{type === 'danger' ? '🚨' : type === 'warning' ? '⚠️' : '✅'}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontSize: 13, color: '#374151', lineHeight: 1.5 }}>{msg}</p>
                <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 4 }}>{time}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
