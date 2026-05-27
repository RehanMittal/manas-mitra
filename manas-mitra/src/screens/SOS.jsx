import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Phone, ArrowLeft, Heart, Shield, Plus, Trash2, AlertTriangle, Check } from 'lucide-react'
import { useUser } from '../context/UserContext'

const govHelplines = [
  { name: 'iCall', number: '9152987821', desc: 'Free · Mon–Sat · 8am–10pm', color: '#EF4444', bg: '#FEE2E2' },
  { name: 'Vandrevala Foundation', number: '18602662345', desc: 'Free · 24/7 · Hindi & English', color: '#6C63FF', bg: '#EDE9FE' },
  { name: 'NIMHANS', number: '08046110007', desc: 'National helpline · Free', color: '#10B981', bg: '#D1FAE5' },
  { name: 'Snehi', number: '04424640050', desc: 'Emotional support · Free', color: '#F59E0B', bg: '#FEF3C7' },
]

const quickActions = [
  { emoji: '🧘', label: 'Breathing', path: '/wellness', desc: 'Calm in 2 min' },
  { emoji: '🧕', label: 'Talk to Neuro', path: '/mitra', desc: 'AI companion' },
  { emoji: '👥', label: 'Peer Chat', path: '/peers', desc: 'Anonymous support' },
  { emoji: '📅', label: 'Book Counselor', path: '/counselor', desc: 'Free session' },
]

// Simulated 7-day stress check — in production this reads from stored mood data
function useStressAlert() {
  // Mock: 7 consecutive high-stress days detected
  return { triggered: true, days: 7 }
}

export default function SOS() {
  const navigate = useNavigate()
  const { user, updateSosContacts } = useUser()
  const { triggered, days } = useStressAlert()

  const [tab, setTab] = useState('help') // help | contacts
  const [contacts, setContacts] = useState(
    user?.sosContacts || [
      { id: 1, type: 'friend', name: '', phone: '' },
      { id: 2, type: 'admin', name: 'College Secretary', phone: '' },
    ]
  )
  const [saved, setSaved] = useState(false)
  const [notified, setNotified] = useState(false)

  const updateContact = (id, field, val) =>
    setContacts(prev => prev.map(c => c.id === id ? { ...c, [field]: val } : c))

  const addContact = (type) =>
    setContacts(prev => [...prev, { id: Date.now(), type, name: '', phone: '' }])

  const removeContact = (id) =>
    setContacts(prev => prev.filter(c => c.id !== id))

  const saveContacts = () => {
    updateSosContacts(contacts)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const triggerNotification = () => {
    setNotified(true)
    setTimeout(() => setNotified(false), 3000)
  }

  const friendContacts = contacts.filter(c => c.type === 'friend')
  const adminContacts = contacts.filter(c => c.type === 'admin')

  return (
    <div style={{ minHeight: '100vh', background: '#FFF5F5', paddingBottom: 40 }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #EF4444, #DC2626)', padding: '50px 24px 20px' }}>
        <button onClick={() => navigate(-1)} style={{
          background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 16,
        }}>
          <ArrowLeft size={20} />
        </button>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 16 }}>
          <span style={{ fontSize: 36 }}>🆘</span>
          <div>
            <h1 style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>You're Not Alone</h1>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 }}>Help is one tap away. You matter. 💙</p>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', background: 'rgba(0,0,0,0.2)', borderRadius: 12, padding: 4 }}>
          {[{ id: 'help', label: '📞 Get Help Now' }, { id: 'contacts', label: '👥 My Contacts' }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              flex: 1, padding: '9px', border: 'none', borderRadius: 10, cursor: 'pointer',
              background: tab === t.id ? 'white' : 'transparent',
              color: tab === t.id ? '#EF4444' : 'rgba(255,255,255,0.8)',
              fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
            }}>{t.label}</button>
          ))}
        </div>
      </div>

      <div style={{ padding: '20px' }}>

        {/* ── 7-DAY STRESS ALERT BANNER ── */}
        {triggered && (
          <div style={{
            background: '#FEF2F2', border: '2px solid #FECACA', borderRadius: 16,
            padding: '16px 18px', marginBottom: 20,
          }}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
              <AlertTriangle size={20} color="#EF4444" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <p style={{ fontWeight: 700, fontSize: 14, color: '#991B1B' }}>
                  {days}-Day High Stress Pattern Detected
                </p>
                <p style={{ fontSize: 13, color: '#6B7280', marginTop: 3, lineHeight: 1.5 }}>
                  NeuroEase has detected elevated stress for {days} consecutive days. Your emergency contacts can be notified to check in on you.
                </p>
              </div>
            </div>
            <button onClick={triggerNotification} style={{
              background: notified ? '#10B981' : '#EF4444', border: 'none', borderRadius: 10,
              padding: '10px 18px', color: 'white', fontWeight: 700, fontSize: 13,
              cursor: 'pointer', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'background 0.3s',
            }}>
              {notified ? <><Check size={16} /> Contacts Notified!</> : '🔔 Notify My Emergency Contacts'}
            </button>
          </div>
        )}

        {/* ── HELP TAB ── */}
        {tab === 'help' && (
          <>
            {/* Reassurance */}
            <div style={{ background: 'white', borderRadius: 18, padding: '18px', marginBottom: 20, border: '2px solid #FECACA' }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <Heart size={20} color="#EF4444" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <p style={{ fontWeight: 700, fontSize: 15, color: '#1A1A2E', marginBottom: 6 }}>
                    Whatever you're feeling right now is valid.
                  </p>
                  <p style={{ fontSize: 13, color: '#6B7280', lineHeight: 1.7 }}>
                    You reached out — that takes courage. These feelings are temporary, and support is available right now.
                  </p>
                </div>
              </div>
            </div>
            <button
              onClick={() => navigate('/counselor')}
              style={{
                width: '100%',
                background: 'linear-gradient(135deg, #6C63FF, #4F46E5)',
                border: 'none',
                borderRadius: 14,
                padding: '14px 16px',
                marginBottom: 20,
                color: 'white',
                fontWeight: 700,
                fontSize: 14,
                cursor: 'pointer',
                boxShadow: '0 6px 18px rgba(79,70,229,0.35)',
              }}
            >
              📅 Book Counselor Session
            </button>

            {/* Friend contacts (if saved) */}
            {friendContacts.filter(c => c.phone).length > 0 && (
              <>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>👫 Call a Friend</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                  {friendContacts.filter(c => c.phone).map(c => (
                    <a key={c.id} href={`tel:${c.phone}`} style={{ textDecoration: 'none' }}>
                      <div style={{ background: '#FFF0F3', borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, border: '1px solid #FECDD3' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 20, background: '#EC4899', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Phone size={18} color="white" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>{c.name || 'Friend'}</p>
                          <p style={{ fontSize: 13, color: '#EC4899', fontWeight: 600 }}>{c.phone}</p>
                        </div>
                        <div style={{ background: '#EC4899', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: 'white', fontWeight: 600 }}>Call</div>
                      </div>
                    </a>
                  ))}
                </div>
              </>
            )}

            {/* Admin/Secretary contacts */}
            {adminContacts.filter(c => c.phone).length > 0 && (
              <>
                <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>🏫 College Support</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                  {adminContacts.filter(c => c.phone).map(c => (
                    <a key={c.id} href={`tel:${c.phone}`} style={{ textDecoration: 'none' }}>
                      <div style={{ background: '#EFF6FF', borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, border: '1px solid #BFDBFE' }}>
                        <div style={{ width: 40, height: 40, borderRadius: 20, background: '#3B82F6', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          <Phone size={18} color="white" />
                        </div>
                        <div style={{ flex: 1 }}>
                          <p style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>{c.name || 'College Admin'}</p>
                          <p style={{ fontSize: 13, color: '#3B82F6', fontWeight: 600 }}>{c.phone}</p>
                        </div>
                        <div style={{ background: '#3B82F6', borderRadius: 8, padding: '6px 12px', fontSize: 12, color: 'white', fontWeight: 600 }}>Call</div>
                      </div>
                    </a>
                  ))}
                </div>
              </>
            )}

            {/* Govt helplines */}
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>📞 Government Helplines (Free)</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
              {govHelplines.map(({ name, number, desc, color, bg }) => (
                <a key={name} href={`tel:${number}`} style={{ textDecoration: 'none' }}>
                  <div style={{ background: bg, borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, border: `1px solid ${color}25` }}>
                    <div style={{ width: 40, height: 40, borderRadius: 20, background: color, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      <Phone size={18} color="white" />
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ fontWeight: 700, fontSize: 14, color: '#1A1A2E' }}>{name}</p>
                      <p style={{ fontSize: 13, color: color, fontWeight: 600 }}>{number}</p>
                      <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }}>{desc}</p>
                    </div>
                    <div style={{ background: color, borderRadius: 8, padding: '6px 12px', fontSize: 12, color: 'white', fontWeight: 600 }}>Call</div>
                  </div>
                </a>
              ))}
            </div>

            {/* Quick actions */}
            <h2 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>💙 Other Ways to Help</h2>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 20 }}>
              {quickActions.map(({ emoji, label, path, desc }) => (
                <button key={path} onClick={() => navigate(path)} style={{
                  background: 'white', border: '1px solid #F3F4F6', borderRadius: 14,
                  padding: '14px', cursor: 'pointer', textAlign: 'left',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                }}>
                  <div style={{ fontSize: 26, marginBottom: 6 }}>{emoji}</div>
                  <p style={{ fontWeight: 700, fontSize: 13, color: '#1A1A2E', marginBottom: 2 }}>{label}</p>
                  <p style={{ fontSize: 11, color: '#9CA3AF' }}>{desc}</p>
                </button>
              ))}
            </div>

            <div style={{ background: 'white', borderRadius: 14, padding: '14px 16px', border: '1px solid #E5E7EB', display: 'flex', gap: 10 }}>
              <Shield size={16} color="#6C63FF" style={{ flexShrink: 0, marginTop: 2 }} />
              <p style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.6 }}>
                Immediate danger? Call <strong style={{ color: '#EF4444' }}>112</strong> or go to the nearest hospital.
              </p>
            </div>
          </>
        )}

        {/* ── CONTACTS TAB ── */}
        {tab === 'contacts' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: '#EFF6FF', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#1E40AF' }}>
              💡 Add contacts here. If 7 days of high stress are detected, these people will be notified to check in on you.
            </div>

            {/* Friend contacts */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>👫 Friends / Family</h3>
                <button onClick={() => addContact('friend')} style={{
                  background: '#EDE9FE', border: 'none', borderRadius: 8, padding: '6px 12px',
                  fontSize: 12, color: '#7C3AED', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 4,
                }}>
                  <Plus size={14} /> Add
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {friendContacts.map(c => (
                  <div key={c.id} style={{ background: 'white', borderRadius: 14, padding: '14px', border: '1px solid #F3F4F6', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <input className="input-field" placeholder="Name (e.g. Rahul)" value={c.name}
                        onChange={e => updateContact(c.id, 'name', e.target.value)}
                        style={{ flex: 1, padding: '10px 12px', fontSize: 13 }} />
                      <button onClick={() => removeContact(c.id)} style={{ background: '#FEE2E2', border: 'none', borderRadius: 8, padding: '0 10px', cursor: 'pointer' }}>
                        <Trash2 size={15} color="#EF4444" />
                      </button>
                    </div>
                    <input className="input-field" placeholder="Phone number" value={c.phone} type="tel"
                      onChange={e => updateContact(c.id, 'phone', e.target.value)}
                      style={{ padding: '10px 12px', fontSize: 13 }} />
                  </div>
                ))}
              </div>
            </div>

            {/* Admin / Secretary contacts */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700 }}>🏫 College Admin / Secretary</h3>
                <button onClick={() => addContact('admin')} style={{
                  background: '#DBEAFE', border: 'none', borderRadius: 8, padding: '6px 12px',
                  fontSize: 12, color: '#1D4ED8', fontWeight: 600, cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 4,
                }}>
                  <Plus size={14} /> Add
                </button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {adminContacts.map(c => (
                  <div key={c.id} style={{ background: 'white', borderRadius: 14, padding: '14px', border: '1px solid #F3F4F6', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ display: 'flex', gap: 10 }}>
                      <input className="input-field" placeholder="Name (e.g. College Secretary)" value={c.name}
                        onChange={e => updateContact(c.id, 'name', e.target.value)}
                        style={{ flex: 1, padding: '10px 12px', fontSize: 13 }} />
                      <button onClick={() => removeContact(c.id)} style={{ background: '#FEE2E2', border: 'none', borderRadius: 8, padding: '0 10px', cursor: 'pointer' }}>
                        <Trash2 size={15} color="#EF4444" />
                      </button>
                    </div>
                    <input className="input-field" placeholder="Phone number" value={c.phone} type="tel"
                      onChange={e => updateContact(c.id, 'phone', e.target.value)}
                      style={{ padding: '10px 12px', fontSize: 13 }} />
                  </div>
                ))}
              </div>
            </div>

            <button onClick={saveContacts} className="btn-primary" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
              {saved ? <><Check size={16} /> Saved!</> : '💾 Save Emergency Contacts'}
            </button>

            <div style={{ background: '#F0FDF4', borderRadius: 12, padding: '12px 16px', fontSize: 13, color: '#166534' }}>
              🔒 These contacts are stored privately on your device. They are only notified if you choose to trigger an alert or if 7 days of extreme stress are detected.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
