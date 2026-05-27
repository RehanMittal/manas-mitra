import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Star, Clock, CheckCircle, Calendar } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'

const counselors = [
  { id: 1, name: 'Dr. Priya Sharma', spec: 'Anxiety & Depression', exp: '8 years', rating: 4.9, reviews: 124, lang: ['Hindi', 'English'], price: 'Free (College)', avatar: '👩‍⚕️', available: true },
  { id: 2, name: 'Dr. Arjun Mehta', spec: 'Academic Stress', exp: '5 years', rating: 4.7, reviews: 89, lang: ['Hindi', 'English', 'Marathi'], price: '₹199/session', avatar: '👨‍⚕️', available: true },
  { id: 3, name: 'Ms. Kavya Nair', spec: 'Peer Counselor', exp: '2 years', rating: 4.8, reviews: 56, lang: ['English', 'Malayalam'], price: 'Free', avatar: '👩‍💼', available: false },
]

const timeSlots = ['9:00 AM', '10:00 AM', '11:00 AM', '2:00 PM', '3:00 PM', '4:00 PM', '5:00 PM']

const days = Array.from({ length: 7 }, (_, i) => {
  const d = new Date()
  d.setDate(d.getDate() + i)
  return { date: d, label: i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : d.toLocaleDateString('en', { weekday: 'short' }), num: d.getDate() }
})

export default function CounselorBooking() {
  const [selected, setSelected] = useState(null)
  const [selectedDay, setSelectedDay] = useState(0)
  const [selectedTime, setSelectedTime] = useState(null)
  const [mode, setMode] = useState('video') // video | chat | call
  const [step, setStep] = useState('list') // list | detail | confirm | success
  const navigate = useNavigate()

  const book = () => { sounds.success(); setStep('success') }

  if (step === 'success') {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center' }}>
        <div style={{ fontSize: 72, marginBottom: 20 }}>🎉</div>
        <h2 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Session Booked!</h2>
        <p style={{ color: '#6B7280', fontSize: 15, marginBottom: 24, lineHeight: 1.6 }}>
          Your session with <strong>{selected?.name}</strong> is confirmed for<br />
          <strong>{days[selectedDay].label}, {selectedTime}</strong>
        </p>
        <div className="card" style={{ width: '100%', marginBottom: 24, textAlign: 'left' }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 12 }}>
            <span style={{ fontSize: 36 }}>{selected?.avatar}</span>
            <div>
              <p style={{ fontWeight: 700 }}>{selected?.name}</p>
              <p style={{ fontSize: 13, color: '#6B7280' }}>{selected?.spec}</p>
            </div>
          </div>
          {[
            { label: 'Date', value: `${days[selectedDay].label}, ${days[selectedDay].date.toLocaleDateString('en', { month: 'long', day: 'numeric' })}` },
            { label: 'Time', value: selectedTime },
            { label: 'Mode', value: mode === 'video' ? '📹 Video Call' : mode === 'chat' ? '💬 Chat' : '📞 Voice Call' },
            { label: 'Fee', value: selected?.price },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #F3F4F6' }}>
              <span style={{ fontSize: 13, color: '#6B7280' }}>{label}</span>
              <span style={{ fontSize: 13, fontWeight: 600 }}>{value}</span>
            </div>
          ))}
        </div>
        <div style={{ background: '#F0FDF4', borderRadius: 12, padding: '12px 16px', marginBottom: 24, fontSize: 13, color: '#166534', width: '100%' }}>
          📧 Confirmation sent to your email. You'll receive a reminder 30 mins before.
        </div>
        <button className="btn-primary" onClick={() => navigate('/home')}>Back to Home</button>
        <button className="btn-secondary" style={{ marginTop: 12 }} onClick={() => setStep('list')}>Book Another</button>
      </div>
    )
  }

  if (step === 'detail' && selected) {
    return (
      <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
        <div style={{ background: 'linear-gradient(135deg, #43C6AC 0%, #191654 100%)', padding: '50px 24px 28px' }}>
          <button onClick={() => setStep('list')} style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 20,
          }}>
            <ArrowLeft size={20} />
          </button>
          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: 32, background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 36 }}>
              {selected.avatar}
            </div>
            <div>
              <h2 style={{ color: 'white', fontSize: 20, fontWeight: 700 }}>{selected.name}</h2>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13 }}>{selected.spec}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                <Star size={14} color="#FCD34D" fill="#FCD34D" />
                <span style={{ color: 'white', fontSize: 13, fontWeight: 600 }}>{selected.rating}</span>
                <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>({selected.reviews} reviews)</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ padding: '24px 20px' }}>
          {/* Info chips */}
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 24 }}>
            {[`${selected.exp} exp`, selected.price, ...selected.lang].map(t => (
              <span key={t} style={{ background: '#EDE9FE', color: '#7C3AED', padding: '6px 14px', borderRadius: 20, fontSize: 12, fontWeight: 500 }}>{t}</span>
            ))}
          </div>

          {/* Session mode */}
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Session Mode</h3>
          <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            {[{ v: 'video', l: '📹 Video', }, { v: 'chat', l: '💬 Chat' }, { v: 'call', l: '📞 Voice' }].map(({ v, l }) => (
              <button key={v} onClick={() => setMode(v)} style={{
                flex: 1, padding: '10px', border: 'none', borderRadius: 12, cursor: 'pointer',
                background: mode === v ? '#6C63FF' : '#F3F4F6',
                color: mode === v ? 'white' : '#6B7280',
                fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
              }}>{l}</button>
            ))}
          </div>

          {/* Date picker */}
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Select Date</h3>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 24 }}>
            {days.map((d, i) => (
              <button key={i} onClick={() => setSelectedDay(i)} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '10px 14px', borderRadius: 12, border: 'none', cursor: 'pointer', minWidth: 56,
                background: selectedDay === i ? '#6C63FF' : '#F3F4F6',
                color: selectedDay === i ? 'white' : '#6B7280',
                transition: 'all 0.2s',
              }}>
                <span style={{ fontSize: 11, fontWeight: 500 }}>{d.label}</span>
                <span style={{ fontSize: 18, fontWeight: 700 }}>{d.num}</span>
              </button>
            ))}
          </div>

          {/* Time slots */}
          <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Select Time</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 28 }}>
            {timeSlots.map(t => (
              <button key={t} onClick={() => setSelectedTime(t)} style={{
                padding: '10px 16px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: selectedTime === t ? '#6C63FF' : '#F3F4F6',
                color: selectedTime === t ? 'white' : '#6B7280',
                fontWeight: 500, fontSize: 13, transition: 'all 0.2s',
              }}>
                <Clock size={12} style={{ marginRight: 4, display: 'inline' }} />{t}
              </button>
            ))}
          </div>

          <button className="btn-primary" onClick={book} disabled={!selectedTime}>
            <Calendar size={16} style={{ marginRight: 8, display: 'inline' }} />
            Confirm Booking
          </button>
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      <div style={{ background: 'linear-gradient(135deg, #43C6AC 0%, #191654 100%)', padding: '50px 24px 28px' }}>
        <button onClick={() => navigate('/home')} style={{
          background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 16,
        }}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>Book a Counselor</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 4 }}>Verified professionals, confidential sessions</p>
      </div>

      <div style={{ padding: '20px' }}>
        <div style={{ background: '#EFF6FF', border: '1px solid #BFDBFE', borderRadius: 12, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#1E40AF' }}>
          🎓 Your college provides free sessions. No cost to you.
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {counselors.map(c => (
            <div key={c.id} className="card" style={{ opacity: c.available ? 1 : 0.6 }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ width: 56, height: 56, borderRadius: 28, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, flexShrink: 0 }}>
                  {c.avatar}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <p style={{ fontWeight: 700, fontSize: 15 }}>{c.name}</p>
                      <p style={{ fontSize: 13, color: '#6B7280', marginTop: 2 }}>{c.spec}</p>
                    </div>
                    <span style={{
                      background: c.available ? '#D1FAE5' : '#F3F4F6',
                      color: c.available ? '#065F46' : '#9CA3AF',
                      padding: '3px 10px', borderRadius: 20, fontSize: 11, fontWeight: 600,
                    }}>
                      {c.available ? '● Available' : '○ Busy'}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
                    <Star size={13} color="#FCD34D" fill="#FCD34D" />
                    <span style={{ fontSize: 13, fontWeight: 600 }}>{c.rating}</span>
                    <span style={{ fontSize: 12, color: '#9CA3AF' }}>· {c.exp} · {c.price}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                    {c.lang.map(l => (
                      <span key={l} style={{ background: '#F3F4F6', color: '#6B7280', padding: '2px 8px', borderRadius: 10, fontSize: 11 }}>{l}</span>
                    ))}
                  </div>
                </div>
              </div>
              <button
                className="btn-primary"
                style={{ marginTop: 14 }}
                disabled={!c.available}
                onClick={() => { setSelected(c); setStep('detail') }}
              >
                {c.available ? 'Book Session' : 'Not Available'}
              </button>
            </div>
          ))}
        </div>
      </div>
      <BottomNav />
    </div>
  )
}
