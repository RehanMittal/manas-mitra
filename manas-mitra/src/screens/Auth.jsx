import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, ArrowLeft, GraduationCap, ShieldCheck } from 'lucide-react'
import { useUser, COLLEGES } from '../context/UserContext'

export default function Auth() {
  const [mode, setMode] = useState('login')
  const [role, setRole] = useState('student') // student | admin
  const [showPass, setShowPass] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', college: '', password: '', gender: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const { login } = useUser()

  const handle = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    setError('')
    if (mode === 'signup' && !form.college) { setError('Please select your college.'); return }
    setLoading(true)
    setTimeout(() => {
      setLoading(false)
      login({
        name: form.name || 'Student',
        email: form.email,
        college: form.college || 'Delhi University',
        role,
        gender: form.gender || 'male',
        companionName: 'Neuro',
        sosContacts: [],
      })
      navigate(role === 'admin' ? '/admin' : '/home')
    }, 1000)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '50px 24px 36px',
      }}>
        <button onClick={() => navigate('/')} style={{
          background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 20,
        }}>
          <ArrowLeft size={20} />
        </button>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 8 }}>
          <img
            src="/logo.PNG"
            alt="NeuroEase"
            style={{ width: 52, height: 52, borderRadius: 14, objectFit: 'cover', background: 'white', padding: 2 }}
            onError={e => { e.target.style.display = 'none' }}
          />
          <div>
            <h1 style={{ color: 'white', fontSize: 24, fontWeight: 700, lineHeight: 1.2 }}>NeuroEase</h1>
            <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>
              {mode === 'login' ? 'Welcome back 👋' : 'Join the community 🌱'}
            </p>
          </div>
        </div>
      </div>

      {/* Role selector */}
      <div style={{ background: '#1A1A2E', padding: '14px 24px', display: 'flex', gap: 10 }}>
        {[
          { id: 'student', icon: <GraduationCap size={16} />, label: 'Student' },
          { id: 'admin', icon: <ShieldCheck size={16} />, label: 'College Admin' },
        ].map(r => (
          <button key={r.id} onClick={() => setRole(r.id)} style={{
            flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            padding: '10px', border: 'none', borderRadius: 10, cursor: 'pointer',
            background: role === r.id ? '#6C63FF' : 'rgba(255,255,255,0.08)',
            color: role === r.id ? 'white' : 'rgba(255,255,255,0.5)',
            fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
          }}>
            {r.icon} {r.label}
          </button>
        ))}
      </div>

      {/* Form */}
      <div style={{ flex: 1, padding: '28px 24px', background: 'white' }}>
        {/* Login / Signup toggle */}
        <div style={{ display: 'flex', background: '#F3F4F6', borderRadius: 12, padding: 4, marginBottom: 24 }}>
          {['login', 'signup'].map((m) => (
            <button key={m} onClick={() => setMode(m)} style={{
              flex: 1, padding: '10px', border: 'none', borderRadius: 10,
              background: mode === m ? 'white' : 'transparent',
              color: mode === m ? '#6C63FF' : '#9CA3AF',
              fontWeight: 600, fontSize: 14, cursor: 'pointer',
              boxShadow: mode === m ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
              transition: 'all 0.2s',
            }}>
              {m === 'login' ? 'Login' : 'Sign Up'}
            </button>
          ))}
        </div>

        <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {mode === 'signup' && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6, display: 'block' }}>Full Name</label>
              <input className="input-field" name="name" placeholder="Your name" value={form.name} onChange={handle} required />
            </div>
          )}

          {/* Gender — shown on signup for students */}
          {mode === 'signup' && role === 'student' && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 8, display: 'block' }}>I am a</label>
              <div style={{ display: 'flex', gap: 10 }}>
                {[{ v: 'male', label: '👦 Male' }, { v: 'female', label: '👧 Female' }, { v: 'other', label: '🧑 Other' }].map(g => (
                  <button key={g.v} type="button" onClick={() => setForm(f => ({ ...f, gender: g.v }))} style={{
                    flex: 1, padding: '10px 6px', border: 'none', borderRadius: 12, cursor: 'pointer',
                    background: form.gender === g.v ? '#6C63FF' : '#F3F4F6',
                    color: form.gender === g.v ? 'white' : '#6B7280',
                    fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
                  }}>{g.label}</button>
                ))}
              </div>
            </div>
          )}

          {/* College dropdown — shown on signup for students, always for admin */}
          {(mode === 'signup' || role === 'admin') && (
            <div>
              <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6, display: 'block' }}>
                {role === 'admin' ? 'Your College (Admin)' : 'Select Your College'}
              </label>
              <select
                className="input-field"
                name="college"
                value={form.college}
                onChange={handle}
                required
                style={{ appearance: 'none', cursor: 'pointer' }}
              >
                <option value="">-- Select College --</option>
                {COLLEGES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          )}

          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6, display: 'block' }}>Email</label>
            <input className="input-field" name="email" type="email"
              placeholder={role === 'admin' ? 'admin@college.edu' : 'you@college.edu'}
              value={form.email} onChange={handle} required />
          </div>

          <div>
            <label style={{ fontSize: 13, fontWeight: 500, color: '#374151', marginBottom: 6, display: 'block' }}>Password</label>
            <div style={{ position: 'relative' }}>
              <input className="input-field" name="password" type={showPass ? 'text' : 'password'}
                placeholder="••••••••" value={form.password} onChange={handle} required style={{ paddingRight: 48 }} />
              <button type="button" onClick={() => setShowPass(!showPass)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: '#9CA3AF',
              }}>
                {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {error && (
            <div style={{ background: '#FEE2E2', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: '#DC2626' }}>
              ⚠️ {error}
            </div>
          )}

          {mode === 'signup' && role === 'student' && (
            <div style={{ background: '#F0FDF4', border: '1px solid #BBF7D0', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#166534' }}>
              🔒 Your data is anonymized and never shared. You're safe here.
            </div>
          )}

          {role === 'admin' && (
            <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#1E40AF' }}>
              🛡️ Admin access gives you the college dashboard, student stress analytics, and alert management.
            </div>
          )}

          <button className="btn-primary" type="submit" disabled={loading} style={{ marginTop: 4 }}>
            {loading ? 'Please wait...' : mode === 'login'
              ? (role === 'admin' ? 'Login as Admin' : 'Login')
              : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  )
}
