import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, Shield, Users, Building2 } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import { useUser } from '../context/UserContext'
import sounds from '../hooks/useSounds'
import { getPeerSupportReply } from '../services/geminiPeerSupport'

const allPeers = [
  { id: 1, name: 'Anonymous Owl 🦉', tag: 'Exam Stress', college: 'Delhi University', online: true, lastMsg: 'Yaar exams ke time sach mein bahut pressure hota hai...', time: '2m', msgs: [
    { from: 'them', text: "Hey! Main bhi exam stress se deal kar raha hoon. Kaunsa subject problem de raha hai?" },
    { from: 'them', text: "Yaar exams ke time sach mein bahut pressure hota hai. Akele mat feel karo." },
  ]},
  { id: 2, name: 'Anonymous Deer 🦌', tag: 'Loneliness', college: 'Delhi University', online: true, lastMsg: 'Tum akele nahi ho is mein', time: '15m', msgs: [
    { from: 'them', text: "Hi! Mujhe pata chala hum dono similar feelings se guzar rahe hain. Baat karni hai?" },
  ]},
  { id: 3, name: 'Anonymous Fox 🦊', tag: 'Anxiety', college: 'IIT Delhi', online: false, lastMsg: 'Breathing exercise ne mujhe bahut help ki', time: '1h', msgs: [
    { from: 'them', text: "4-7-8 breathing technique ne meri panic attacks mein bahut help ki. Tumne try kiya?" },
  ]},
  { id: 4, name: 'Anonymous Bear 🐻', tag: 'Sleep', college: 'Amity University', online: true, lastMsg: 'Raat ko neend nahi aati mujhe bhi', time: '30m', msgs: [
    { from: 'them', text: "Mujhe bhi raat ko neend nahi aati. Phone band karna padta hai 10 baje ke baad." },
  ]},
  { id: 5, name: 'Anonymous Panda 🐼', tag: 'Family', college: 'JNU', online: false, lastMsg: 'Ghar ki problems samajh aati hain', time: '3h', msgs: [
    { from: 'them', text: "Ghar se door rehna aur family pressure — dono ek saath handle karna mushkil hota hai." },
  ]},
]

const tags = ['All', 'Exam Stress', 'Loneliness', 'Anxiety', 'Family', 'Sleep']

export default function PeerSupport() {
  const { user } = useUser()
  const userCollege = user?.college || 'Delhi University'

  const [view, setView] = useState('list')
  const [activePeer, setActivePeer] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [activeTag, setActiveTag] = useState('All')
  const [collegeFilter, setCollegeFilter] = useState('my') // 'my' | 'all'
  const navigate = useNavigate()

  const openChat = (peer) => {
    sounds.tap()
    setActivePeer(peer)
    setMessages(peer.msgs.map(m => ({ ...m, time: new Date() })))
    setView('chat')
  }

  const send = async () => {
    if (!input.trim() || isSending) return
    const userMessage = input.trim()
    sounds.send()
    setMessages(prev => [...prev, { from: 'me', text: userMessage, time: new Date() }])
    setInput('')
    setIsSending(true)

    try {
      const aiReply = await getPeerSupportReply({
        userMessage,
        peerName: activePeer?.name || 'Anonymous Peer',
        topic: activePeer?.tag || activeTag,
      })
      sounds.receive()
      setMessages(prev => [...prev, {
        from: 'them',
        text: aiReply,
        time: new Date(),
      }])
    } catch {
      sounds.receive()
      setMessages(prev => [...prev, {
        from: 'them',
        text: 'Main tumhari baat samajh raha/rahi hoon. Thoda sa pause lete hain, 4-7-8 breathing try karo. Agar cheez bahut heavy lag rahi hai, trusted dost ya helpline 112 se turant baat karo.',
        time: new Date(),
      }])
    } finally {
      setIsSending(false)
    }
  }

  // Apply filters
  const filtered = allPeers.filter(p => {
    const tagMatch = activeTag === 'All' || p.tag === activeTag
    const collegeMatch = collegeFilter === 'all' || p.college === userCollege
    return tagMatch && collegeMatch
  })

  if (view === 'chat' && activePeer) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
        <div style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', padding: '50px 20px 16px', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button onClick={() => setView('list')} style={{
              background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
              padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
            }}>
              <ArrowLeft size={20} />
            </button>
            <div style={{ flex: 1 }}>
              <p style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>{activePeer.name}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: activePeer.online ? '#4ADE80' : '#9CA3AF' }} />
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>
                  {activePeer.online ? 'Online' : 'Offline'} · {activePeer.tag}
                </p>
                {activePeer.college === userCollege && (
                  <span style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 10, padding: '2px 8px', fontSize: 10, color: 'white' }}>
                    🏫 Same College
                  </span>
                )}
              </div>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 20, padding: '4px 10px', fontSize: 11, color: 'white' }}>
              🔒 Anonymous
            </div>
          </div>
        </div>

        <div style={{ background: '#FFF0F3', padding: '7px 16px', fontSize: 11, color: '#BE185D', textAlign: 'center', flexShrink: 0 }}>
          🛡️ AI-moderated · No personal info shared · Report if needed
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {messages.map((msg, i) => (
            <div key={i} className="fade-in" style={{ display: 'flex', justifyContent: msg.from === 'me' ? 'flex-end' : 'flex-start' }}>
              <div style={{
                maxWidth: '75%',
                background: msg.from === 'me' ? 'linear-gradient(135deg, #f093fb, #f5576c)' : '#F3F4F6',
                color: msg.from === 'me' ? 'white' : '#1A1A2E',
                borderRadius: msg.from === 'me' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                padding: '12px 16px', fontSize: 14, lineHeight: 1.6,
              }}>
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <div style={{ padding: '12px 16px 80px', background: 'white', borderTop: '1px solid #F3F4F6', flexShrink: 0 }}>
          <div style={{ display: 'flex', gap: 10 }}>
            <input className="input-field" value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && send()}
              placeholder="Share anonymously..." style={{ flex: 1 }} />
            <button onClick={send} disabled={isSending} style={{
              background: 'linear-gradient(135deg, #f093fb, #f5576c)',
              border: 'none', borderRadius: 12, padding: 12, cursor: isSending ? 'not-allowed' : 'pointer',
              opacity: isSending ? 0.65 : 1,
            }}>
              <Send size={18} color="white" />
            </button>
          </div>
        </div>
        <BottomNav />
      </div>
    )
  }

  return (
    <div style={{ minHeight: '100vh', paddingBottom: 90 }}>
      <div style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', padding: '50px 24px 24px' }}>
        <button onClick={() => navigate('/home')} style={{
          background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
          padding: 8, cursor: 'pointer', color: 'white', display: 'flex', marginBottom: 16,
        }}>
          <ArrowLeft size={20} />
        </button>
        <h1 style={{ color: 'white', fontSize: 22, fontWeight: 700 }}>Peer Support</h1>
        <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 13, marginTop: 2 }}>Connect anonymously with students who understand</p>

        <div style={{ display: 'flex', gap: 12, marginTop: 16 }}>
          {[{ n: filtered.filter(p => p.online).length, l: 'Online Now' }, { n: filtered.length, l: 'Matched Peers' }].map(({ n, l }) => (
            <div key={l} style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 12, padding: '10px 16px', flex: 1, textAlign: 'center' }}>
              <p style={{ color: 'white', fontSize: 20, fontWeight: 700 }}>{n}</p>
              <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 11 }}>{l}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ padding: '16px 20px 0' }}>
        {/* Privacy notice */}
        <div style={{ background: '#FFF0F3', border: '1px solid #FECDD3', borderRadius: 12, padding: '10px 14px', marginBottom: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
          <Shield size={16} color="#BE185D" />
          <p style={{ fontSize: 12, color: '#BE185D' }}>All chats are anonymous. AI monitors for safety. No real names shared.</p>
        </div>

        {/* ── COLLEGE FILTER ── */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <Building2 size={15} color="#6B7280" />
            <span style={{ fontSize: 13, fontWeight: 600, color: '#374151' }}>Connect with:</span>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={() => { setCollegeFilter('my'); sounds.tap() }} style={{
              flex: 1, padding: '10px', border: 'none', borderRadius: 12, cursor: 'pointer',
              background: collegeFilter === 'my' ? '#f5576c' : '#F3F4F6',
              color: collegeFilter === 'my' ? 'white' : '#6B7280',
              fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
            }}>
              🏫 My College Only
              <p style={{ fontSize: 10, fontWeight: 400, marginTop: 2, opacity: 0.85 }}>{userCollege}</p>
            </button>
            <button onClick={() => { setCollegeFilter('all'); sounds.tap() }} style={{
              flex: 1, padding: '10px', border: 'none', borderRadius: 12, cursor: 'pointer',
              background: collegeFilter === 'all' ? '#f5576c' : '#F3F4F6',
              color: collegeFilter === 'all' ? 'white' : '#6B7280',
              fontWeight: 600, fontSize: 13, transition: 'all 0.2s',
            }}>
              🌍 All Colleges
              <p style={{ fontSize: 10, fontWeight: 400, marginTop: 2, opacity: 0.85 }}>Wider community</p>
            </button>
          </div>
        </div>

        {/* Topic tags */}
        <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 4, marginBottom: 16 }}>
          {tags.map(t => (
            <button key={t} onClick={() => { setActiveTag(t); sounds.tap() }} style={{
              padding: '7px 14px', borderRadius: 20, border: 'none', cursor: 'pointer', whiteSpace: 'nowrap',
              background: activeTag === t ? '#f5576c' : '#F3F4F6',
              color: activeTag === t ? 'white' : '#6B7280',
              fontWeight: 500, fontSize: 12, transition: 'all 0.2s',
            }}>
              {t}
            </button>
          ))}
        </div>

        {/* Peer list */}
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px', color: '#9CA3AF' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>No peers found</p>
            <p style={{ fontSize: 13 }}>Try switching to "All Colleges" or a different topic</p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map(peer => (
              <button key={peer.id} onClick={() => openChat(peer)} style={{
                background: 'white', border: '1px solid #F3F4F6', borderRadius: 16,
                padding: '14px', cursor: 'pointer', textAlign: 'left', width: '100%',
                display: 'flex', gap: 12, alignItems: 'center',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)', transition: 'transform 0.15s',
              }}
                onMouseDown={e => e.currentTarget.style.transform = 'scale(0.98)'}
                onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}
              >
                <div style={{ position: 'relative', flexShrink: 0 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 23, background: '#FFF0F3', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22 }}>
                    {peer.name.split(' ').pop()}
                  </div>
                  {peer.online && <div style={{ position: 'absolute', bottom: 1, right: 1, width: 10, height: 10, borderRadius: 5, background: '#10B981', border: '2px solid white' }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
                    <p style={{ fontWeight: 600, fontSize: 14 }}>{peer.name}</p>
                    <span style={{ fontSize: 10, color: '#9CA3AF', flexShrink: 0 }}>{peer.time} ago</span>
                  </div>
                  <p style={{ fontSize: 12, color: '#6B7280', marginBottom: 6, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{peer.lastMsg}</p>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ background: '#FFF0F3', color: '#BE185D', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 500 }}>{peer.tag}</span>
                    {peer.college === userCollege && (
                      <span style={{ background: '#EFF6FF', color: '#1D4ED8', padding: '2px 8px', borderRadius: 20, fontSize: 10, fontWeight: 500 }}>🏫 Same College</span>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}

        <button className="btn-primary" style={{ marginTop: 20 }} onClick={() => sounds.tap()}>
          <Users size={16} style={{ marginRight: 8, display: 'inline' }} />
          Find New Match
        </button>
      </div>
      <BottomNav />
    </div>
  )
}
