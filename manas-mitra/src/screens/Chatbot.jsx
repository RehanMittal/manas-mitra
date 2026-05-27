import { useState, useRef, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'
import { getCompanionReply } from '../services/geminiPeerSupport'

const botResponses = {
  stress: {
    text: "Yaar, stress feel karna bilkul normal hai — especially exams ke time. 😔\n\nLekin ek kaam karo abhi — ek gehri saans lo. Seriously, try karo.\n\nBatao, kya chal raha hai exactly? Exams hai? Ghar se kuch? Main sun rahi hoon. 💙",
    options: ["Exams ki bahut tension hai", "Ghar se problems hain", "Sab kuch ek saath ho raha hai", "Breathing try karna hai"],
    risk: 'medium',
  },
  anxious: {
    text: "Anxiety wala feeling... jaise andar se sab tight ho jaata hai, na? 😟\n\nMain samajhti hoon. Aur ye jaano — 3 mein se 1 college student aisa feel karta hai. Tum akele nahi ho.\n\nKya ho raha hai jo itna anxious feel kara raha hai?",
    options: ["Exams aur results", "Log kya sochenge", "Future ki tension", "Kuch aur hai"],
    risk: 'medium',
  },
  sad: {
    text: "Udaas feel ho raha hai... ye bata dena hi bahut himmat ki baat hai. 🥺\n\nKabhi kabhi sab kuch heavy lagta hai. Aur ye okay hai.\n\nKya hua? Baat karo mujhse — koi judgment nahi, bas sun rahi hoon. 💙",
    options: ["Journaling try karna hai", "Aur baat karni hai", "Kisi peer se milna hai", "Counselor se baat karni hai"],
    risk: 'medium',
  },
  hopeless: {
    text: "Ruko. Main yahaan hoon. 💙\n\nJo tum feel kar rahe ho — wo valid hai. Aur tum matter karte ho.\n\nAbhi ek kaam karo — iCall helpline pe call karo: 9152987821. Ye free hai, 24/7 available hai, Hindi mein baat kar sakte ho.\n\nKya tum safe ho abhi?",
    options: ["Helpline pe call karta/karti hoon", "Counselor book karna hai", "Haan main safe hoon", "SOS screen pe jaana hai"],
    risk: 'high',
  },
  happy: {
    text: "Waaah! Ye sunke dil khush ho gaya! 🎉\n\nAchhe din hote hain toh unhe celebrate karna chahiye — seriously!\n\nBatao batao, kya hua aaj? Main bhi khush hona chahti hoon aapke saath! 😊",
    options: ["Exam mein achha kiya", "Dost se mila/mili", "Kuch achieve kiya", "Bas aise hi achha lag raha hai"],
    risk: 'low',
  },
  breathing: {
    text: "Chalo saath mein karte hain 🌬️\n\n🫁 Naak se 4 second mein saans lo\n⏸️ 7 second rok lo\n💨 8 second mein dheere dheere chodo\n\nTeen baar karo. Kaisa laga?",
    options: ["Haan, better feel ho raha hai", "Thoda sa better", "Abhi bhi anxious hoon", "Ek aur try karte hain"],
    risk: 'low',
  },
  lonely: {
    text: "Akela feel karna... ye bahut heavy hota hai. 💙\n\nCollege mein sab busy lagte hain, aur lagta hai koi samajhta nahi. Main samajhti hoon.\n\nKya tum kisi peer se anonymously baat karna chahoge? Wahan bahut log hain jo exactly aisa hi feel karte hain.",
    options: ["Haan, peer se baat karni hai", "Nahi, bas tum se baat karni hai", "Counselor se milna hai", "Wellness zone try karna hai"],
    risk: 'medium',
  },
  sleep: {
    text: "Neend nahi aa rahi? Ye bahut frustrating hota hai — aur mental health pe directly impact karta hai. 😔\n\nKya ho raha hai? Raat ko thoughts aate hain? Ya neend aati hi nahi?\n\nEk tip: 10 baje ke baad phone band karo. Seriously, try karo ek din.",
    options: ["Raat ko bahut thoughts aate hain", "Neend aati hi nahi", "Mood Music try karna hai", "Breathing try karna hai"],
    risk: 'medium',
  },
  default: {
    text: "Namaste! Main hoon NeuroEase AI — aapki apni dost. 🧕\n\nYahaan koi judgment nahi, koi lecture nahi. Bas baat karo — Hindi mein, English mein, ya dono mein. Main sun rahi hoon.\n\nAaj kaisa feel ho raha hai? 💙",
    options: ["Bahut stressed hoon", "Anxious feel ho raha hai", "Udaas hoon", "Aaj achha din tha!"],
    risk: 'low',
  },
}

function detectIntent(text) {
  const t = text.toLowerCase()
  // Crisis — highest priority
  if (t.includes('hopeless') || t.includes('worthless') || t.includes('suicide') || t.includes('end my life')
    || t.includes('khatam') || t.includes('jeena nahi') || t.includes('mar jaana')) return 'hopeless'
  // Sleep
  if (t.includes('neend') || t.includes('sleep') || t.includes('raat ko') || t.includes('insomnia')) return 'sleep'
  // Lonely
  if (t.includes('akela') || t.includes('lonely') || t.includes('koi nahi') || t.includes('alone')) return 'lonely'
  // Stress
  if (t.includes('stress') || t.includes('tension') || t.includes('pressure') || t.includes('exam')
    || t.includes('tense') || t.includes('pareshan') || t.includes('takleef')) return 'stress'
  // Anxious
  if (t.includes('anxious') || t.includes('anxiety') || t.includes('panic') || t.includes('nervous')
    || t.includes('ghabra') || t.includes('dar') || t.includes('darr')) return 'anxious'
  // Sad
  if (t.includes('sad') || t.includes('cry') || t.includes('depressed') || t.includes('udaas')
    || t.includes('rona') || t.includes('dukh') || t.includes('bura lag')) return 'sad'
  // Happy
  if (t.includes('happy') || t.includes('achha') || t.includes('khush') || t.includes('great')
    || t.includes('aaj achha') || t.includes('mast') || t.includes('badhiya')) return 'happy'
  // Breathing
  if (t.includes('breath') || t.includes('breathing') || t.includes('saans') || t.includes('calm')
    || t.includes('relax') || t.includes('4-7-8')) return 'breathing'
  return 'default'
}

const riskColors = { low: '#10B981', medium: '#F59E0B', high: '#EF4444' }

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { from: 'bot', text: botResponses.default.text, options: botResponses.default.options, risk: 'low', time: new Date() },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [currentRisk, setCurrentRisk] = useState('low')
  const bottomRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const sendMessage = async (text) => {
    if (!text.trim()) return
    const userMsg = { from: 'user', text, time: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)
    sounds.send()

    try {
      const intent = detectIntent(text)
      const replyText = await getCompanionReply({ userMessage: text })
      const risk = (botResponses[intent] || botResponses.default).risk
      setCurrentRisk(risk)
      setMessages(prev => [...prev, { from: 'bot', text: replyText, risk, time: new Date() }])
      sounds.receive()
    } catch {
      const intent = detectIntent(text)
      const response = botResponses[intent] || botResponses.default
      setCurrentRisk(response.risk)
      setMessages(prev => [...prev, { from: 'bot', ...response, time: new Date() }])
      sounds.receive()
    } finally {
      setTyping(false)
    }
  }

  const fmt = (d) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '50px 20px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button onClick={() => navigate('/home')} style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}>
            <ArrowLeft size={20} />
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 20, background: 'rgba(255,255,255,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>🧠</div>
            <div>
              <p style={{ color: 'white', fontWeight: 700, fontSize: 15 }}>NeuroEase AI</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 6, height: 6, borderRadius: 3, background: '#4ADE80' }} />
                <p style={{ color: 'rgba(255,255,255,0.8)', fontSize: 12 }}>Always here for you</p>
              </div>
            </div>
          </div>
          {/* Risk indicator */}
          <div style={{
            background: riskColors[currentRisk] + '30', border: `1px solid ${riskColors[currentRisk]}`,
            borderRadius: 20, padding: '4px 10px', fontSize: 11, color: riskColors[currentRisk], fontWeight: 600,
          }}>
            {currentRisk === 'low' ? '😊 Stable' : currentRisk === 'medium' ? '⚡ Moderate' : '🚨 High'}
          </div>
        </div>
      </div>

      {/* Disclaimer */}
      <div style={{ background: '#FEF3C7', padding: '8px 16px', fontSize: 11, color: '#92400E', textAlign: 'center', flexShrink: 0 }}>
        ⚠️ This is AI support, not a substitute for professional help. In crisis? Call iCall: 9152987821
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '16px', display: 'flex', flexDirection: 'column', gap: 12, paddingBottom: 20 }}>
        {messages.map((msg, i) => (
          <div key={i} className="fade-in">
            <div style={{
              display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start',
              alignItems: 'flex-end', gap: 8,
            }}>
              {msg.from === 'bot' && (
                <div style={{ width: 32, height: 32, borderRadius: 16, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16, flexShrink: 0 }}>🧠</div>
              )}
              <div style={{ maxWidth: '78%' }}>
                <div style={{
                  background: msg.from === 'user' ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#F3F4F6',
                  color: msg.from === 'user' ? 'white' : '#1A1A2E',
                  borderRadius: msg.from === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
                  padding: '12px 16px', fontSize: 14, lineHeight: 1.6,
                  whiteSpace: 'pre-line',
                }}>
                  {msg.text}
                </div>
                <p style={{ fontSize: 10, color: '#9CA3AF', marginTop: 4, textAlign: msg.from === 'user' ? 'right' : 'left' }}>
                  {fmt(msg.time)}
                </p>
              </div>
            </div>

            {/* Quick reply options */}
            {msg.from === 'bot' && msg.options && i === messages.length - 1 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 10, paddingLeft: 40 }}>
                {msg.options.map(opt => (
                  <button key={opt} onClick={() => {
                    if (opt.includes('SOS')) { navigate('/sos'); return }
                    if (opt.includes('Counselor') || opt.includes('counselor')) { navigate('/counselor'); return }
                    if (opt.includes('peer') || opt.includes('Peer')) { navigate('/peers'); return }
                    if (opt.includes('Wellness') || opt.includes('wellness')) { navigate('/wellness'); return }
                    sendMessage(opt)
                  }} style={{
                    background: 'white', border: '1.5px solid #6C63FF', borderRadius: 20,
                    padding: '7px 14px', fontSize: 13, color: '#6C63FF', cursor: 'pointer',
                    fontWeight: 500, transition: 'all 0.2s',
                  }}
                    onMouseEnter={e => { e.target.style.background = '#6C63FF'; e.target.style.color = 'white' }}
                    onMouseLeave={e => { e.target.style.background = 'white'; e.target.style.color = '#6C63FF' }}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {typing && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 32, height: 32, borderRadius: 16, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16 }}>🧠</div>
            <div style={{ background: '#F3F4F6', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', display: 'flex', gap: 4 }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 6, height: 6, borderRadius: 3, background: '#9CA3AF',
                  animation: `pulse 1s ${i * 0.2}s infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '12px 16px 80px', background: 'white',
        borderTop: '1px solid #F3F4F6', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            className="input-field"
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
            placeholder="Share how you're feeling... (Hindi/English)"
            style={{ flex: 1 }}
          />
          <button onClick={() => sendMessage(input)} style={{
            background: 'linear-gradient(135deg, #667eea, #764ba2)',
            border: 'none', borderRadius: 12, padding: '12px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Send size={18} color="white" />
          </button>
        </div>
      </div>

      <BottomNav />
    </div>
  )
}
