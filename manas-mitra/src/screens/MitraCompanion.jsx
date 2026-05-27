import { useState, useRef, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, Send, Mic, MicOff, Volume2, VolumeX, Settings } from 'lucide-react'
import BottomNav from '../components/BottomNav'
import sounds from '../hooks/useSounds'
import { useUser } from '../context/UserContext'
import { getCompanionReply } from '../services/geminiPeerSupport'

const MITRA_PERSONA = {
  moods: {
    happy:     { emoji: '😊', color: '#10B981', aura: '#D1FAE5' },
    thinking:  { emoji: '🤔', color: '#6C63FF', aura: '#EDE9FE' },
    concerned: { emoji: '💙', color: '#3B82F6', aura: '#DBEAFE' },
    warm:      { emoji: '🥰', color: '#F59E0B', aura: '#FEF3C7' },
    calm:      { emoji: '😌', color: '#43C6AC', aura: '#CCFBF1' },
  }
}

const conversations = {
  greeting: {
    mood: 'warm',
    texts: [
      "Arre yaar, aap aa gaye! 😊 Main Neuro hoon — aapki apni dost.",
      "Koi judgment nahi, koi lecture nahi. Bas baat karo, main sun rahi hoon.",
      "Aaj kaisa feel ho raha hai? Dil ki baat batao mujhe 💙"
    ],
    options: ["Bahut stressed hoon", "Thoda anxious feel ho raha hai", "Aaj achha din tha!", "Bas baat karni thi"]
  },
  stressed: {
    mood: 'concerned',
    texts: [
      "Hmm... stress toh bahut heavy hota hai na. Especially exams ke time.",
      "Suno, ek kaam karo — abhi sirf ek deep breath lo. Seriously, try karo.",
      "Main samajhti hoon. Aap akele nahi ho is mein. Batao, kya chal raha hai exactly?"
    ],
    options: ["Exams ki tension hai", "Ghar se problems hain", "Neend nahi aa rahi", "Sab kuch overwhelming lag raha hai"]
  },
  anxious: {
    mood: 'calm',
    texts: [
      "Anxiety wala feeling... jaise chest tight ho jaata hai, sab kuch fast-fast lagta hai?",
      "Main jaanti hoon. Aur main chahti hoon aap jaano — ye feeling temporary hai.",
      "Chalo ek kaam karte hain saath mein. 4-7-8 breathing. Mere saath karo?"
    ],
    options: ["Haan, breathing try karte hain", "Nahi, bas baat karni hai", "Mujhe counselor chahiye", "Peer se baat karni hai"]
  },
  happy: {
    mood: 'happy',
    texts: [
      "Waaah! Ye sunke dil khush ho gaya! 🎉",
      "Achhe din hote hain toh unhe celebrate karna chahiye!",
      "Batao batao — kya hua aaj? Main bhi khush hona chahti hoon aapke saath!"
    ],
    options: ["Exam mein achha kiya", "Dost se mila/mili", "Kuch achieve kiya", "Bas aise hi achha lag raha hai"]
  },
  overwhelmed: {
    mood: 'concerned',
    texts: [
      "Ruko. Ek second.",
      "Jab sab kuch ek saath aata hai... toh lagta hai sab control se bahar hai. Main samajhti hoon.",
      "Aap bahut strong ho — itna sab handle karna easy nahi hota. Kya aap safe ho abhi?"
    ],
    options: ["Haan, main theek hoon", "Nahi, mujhe help chahiye", "Kisi se baat karni hai", "SOS - Turant madad chahiye"]
  },
  breathing: {
    mood: 'calm',
    texts: [
      "Chalo saath mein karte hain 🌬️",
      "Naak se 4 second mein saans lo... ab rok lo 7 second... aur dheere dheere 8 second mein chodo.",
      "Kaisa laga? Thoda better? Ye technique anxiety ke liye bahut kaam aati hai 💙"
    ],
    options: ["Haan, better feel ho raha hai", "Thoda sa", "Nahi, abhi bhi anxious hoon", "Ek aur try karte hain"]
  },
  better: {
    mood: 'happy',
    texts: [
      "Yay! Ye sunke bahut achha laga! 🌟",
      "Dekha? Aap kar sakte ho. Ye choti choti cheezein bahut matter karti hain.",
      "Aur suno — jab bhi bura lage, main yahaan hoon. Kabhi bhi, koi bhi waqt."
    ],
    options: ["Shukriya Neuro!", "Aur baat karni hai", "Wellness zone try karna hai", "Counselor se milna hai"]
  },
  sos: {
    mood: 'concerned',
    texts: [
      "Main yahaan hoon. Aap safe ho — ye sabse important hai.",
      "Abhi turant iCall helpline pe call karo: 9152987821. Ye free hai, 24/7 available hai.",
      "Aur agar aap comfortable ho toh — kya aap mujhe bata sakte ho kya ho raha hai?"
    ],
    options: ["Helpline pe call karta/karti hoon", "Counselor book karna hai", "Peer se baat karni hai", "Main theek hoon, bas baat karni thi"]
  },
  default: {
    mood: 'thinking',
    texts: [
      "Hmm, samajh rahi hoon...",
      "Aap jo feel kar rahe ho, wo valid hai. Koi bhi aisa feel kar sakta hai.",
      "Aur kuch batana chahoge? Main sun rahi hoon 👂"
    ],
    options: ["Haan, aur baat karni hai", "Nahi, theek hoon ab", "Wellness zone try karna hai", "Counselor se milna hai"]
  }
}

function detectIntent(text) {
  const t = text.toLowerCase()
  if (t.includes('sos') || t.includes('turant') || t.includes('safe nahi')) return 'sos'
  if (t.includes('stress') || t.includes('tension') || t.includes('exam')) return 'stressed'
  if (t.includes('anxious') || t.includes('anxiety') || t.includes('ghabra') || t.includes('panic')) return 'anxious'
  if (t.includes('achha') || t.includes('happy') || t.includes('khush') || t.includes('great')) return 'happy'
  if (t.includes('overwhelming') || t.includes('sab kuch') || t.includes('bahut zyada')) return 'overwhelmed'
  if (t.includes('breath') || t.includes('breathing') || t.includes('4-7-8')) return 'breathing'
  if (t.includes('better') || t.includes('theek') || t.includes('better feel')) return 'better'
  return 'default'
}

// ── TTS: speak text aloud via Web Speech API ──────────────────
function speak(text, onEnd, preferMale = false) {
  if (!window.speechSynthesis) { onEnd?.(); return }
  window.speechSynthesis.cancel()
  const utt = new SpeechSynthesisUtterance(text)
  utt.lang = 'hi-IN'
  utt.rate = 0.92
  utt.pitch = preferMale ? 0.7 : 1.15
  utt.volume = 1
  const voices = window.speechSynthesis.getVoices()
  const hiVoices = voices.filter(v => v.lang.startsWith('hi'))
  let picked = null
  if (preferMale) {
    picked = hiVoices.find(v => v.name.toLowerCase().includes('male') && !v.name.toLowerCase().includes('female'))
      || voices.find(v => v.name.toLowerCase().includes('male') && !v.name.toLowerCase().includes('female'))
      || hiVoices[0]
  } else {
    picked = hiVoices.find(v => v.name.toLowerCase().includes('female'))
      || voices.find(v => v.name.toLowerCase().includes('female'))
      || hiVoices[0]
  }
  if (picked) utt.voice = picked
  utt.onend = onEnd
  utt.onerror = onEnd
  window.speechSynthesis.speak(utt)
}

function stopSpeaking() {
  window.speechSynthesis?.cancel()
}

// ── Animated Avatar ───────────────────────────────────────────
function MitraAvatar({ mood, speaking, size = 110, name = 'Neuro' }) {
  const m = MITRA_PERSONA.moods[mood] || MITRA_PERSONA.moods.warm
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
      <div style={{
        width: size + 40, height: size + 40, borderRadius: '50%',
        background: m.aura,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        animation: speaking ? 'pulse 0.7s infinite' : 'pulse 3s infinite',
        transition: 'background 0.6s',
      }}>
        <div style={{
          width: size + 16, height: size + 16, borderRadius: '50%',
          background: m.color + '25',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          border: `3px solid ${m.color}35`,
        }}>
          <div style={{
            width: size, height: size, borderRadius: '50%',
            background: `linear-gradient(135deg, ${m.color}25, ${m.color}50)`,
            border: `3px solid ${m.color}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: size * 0.48,
            boxShadow: `0 8px 32px ${m.color}50`,
            transition: 'all 0.5s',
          }}>🧕</div>
        </div>
      </div>
      <div style={{
        background: m.color + '20', border: `1px solid ${m.color}40`,
        borderRadius: 20, padding: '4px 14px',
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 13, color: m.color, fontWeight: 600,
      }}>
        <span>{m.emoji}</span>
        <span>{speaking ? `${name} is speaking...` : name}</span>
        {speaking && (
          <div style={{ display: 'flex', gap: 2, alignItems: 'flex-end' }}>
            {[6, 10, 7, 12, 5].map((h, i) => (
              <div key={i} style={{
                width: 3, height: h, background: m.color, borderRadius: 2,
                animation: `pulse ${0.4 + i * 0.1}s infinite alternate`,
              }} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// ── Typewriter ────────────────────────────────────────────────
function TypewriterText({ text, onDone }) {
  const [displayed, setDisplayed] = useState('')
  const [done, setDone] = useState(false)
  useEffect(() => {
    setDisplayed(''); setDone(false)
    let i = 0
    const iv = setInterval(() => {
      if (i < text.length) { setDisplayed(text.slice(0, ++i)) }
      else { clearInterval(iv); setDone(true); onDone?.() }
    }, 20)
    return () => clearInterval(iv)
  }, [text])
  return <span>{displayed}{!done && <span style={{ opacity: 0.4 }}>|</span>}</span>
}

// ── Main Component ────────────────────────────────────────────
export default function MitraCompanion() {
  const { user, updateSettings } = useUser()
  // Male user → female voice, Female user → male voice
  const preferMale = user?.gender === 'female'
  const companionName = user?.companionName || 'Neuro'

  const [messages, setMessages] = useState([])
  const [mood, setMood] = useState('warm')
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [showOptions, setShowOptions] = useState(false)
  const [currentOptions, setCurrentOptions] = useState([])
  const [inputMode, setInputMode] = useState(false)
  const [input, setInput] = useState('')
  const [voiceEnabled, setVoiceEnabled] = useState(true)
  const [isListening, setIsListening] = useState(false)
  const [pendingTexts, setPendingTexts] = useState([])
  const [isGenerating, setIsGenerating] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [nameInput, setNameInput] = useState(companionName)
  const recognitionRef = useRef(null)
  const bottomRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages, showOptions])

  // Bootstrap greeting on mount
  useEffect(() => {
    const convo = conversations.greeting
    setMood(convo.mood)
    setPendingTexts(convo.texts)
    setCurrentOptions(convo.options)
  }, [])

  // Process pending texts one by one — show + speak each
  useEffect(() => {
    if (pendingTexts.length === 0) return
    const [next, ...rest] = pendingTexts
    setIsSpeaking(true)
    setShowOptions(false)
    // Add Mitra message to history immediately (typewriter renders it)
    setMessages(prev => [...prev, { from: 'mitra', text: next, id: Date.now() + Math.random() }])
    sounds.receive()
    if (voiceEnabled) {
      speak(next, () => {
        setIsSpeaking(false)
        if (rest.length > 0) {
          setTimeout(() => setPendingTexts(rest), 350)
        } else {
          setShowOptions(true)
        }
      }, preferMale)
    } else {
      // no TTS — just wait for typewriter via onTypeDone
    }
    if (!voiceEnabled) setPendingTexts(rest.length > 0 ? rest : [])
  }, [pendingTexts, voiceEnabled])

  const onTypeDone = useCallback(() => {
    if (!voiceEnabled && pendingTexts.length === 0) {
      setIsSpeaking(false)
      setShowOptions(true)
    }
  }, [voiceEnabled, pendingTexts])

  const handleOption = async (opt) => {
    if (isGenerating) return
    sounds.send()
    setShowOptions(false)
    setInputMode(false)
    stopSpeaking()
    // Add user message
    setMessages(prev => [...prev, { from: 'user', text: opt, id: Date.now() }])

    if (opt.toLowerCase().includes('sos') || opt.toLowerCase().includes('turant')) { navigate('/sos'); return }
    if (opt.toLowerCase().includes('wellness')) { navigate('/wellness'); return }
    if (opt.toLowerCase().includes('counselor') || opt.toLowerCase().includes('milna')) { navigate('/counselor'); return }
    if (opt.toLowerCase().includes('peer')) { navigate('/peers'); return }

    const intent = detectIntent(opt)
    const fallback = conversations[intent] || conversations.default
    setMood(fallback.mood)
    setIsGenerating(true)

    try {
      const aiReply = await getCompanionReply({ userMessage: opt })
      setPendingTexts([aiReply])
      setCurrentOptions([
        'Haan, aur baat karni hai',
        'Breathing try karna hai',
        'Peer se baat karni hai',
        'Counselor se milna hai',
      ])
    } catch {
      setPendingTexts(fallback.texts)
      setCurrentOptions(fallback.options)
    } finally {
      setIsGenerating(false)
    }
  }

  const sendCustom = () => {
    if (!input.trim()) return
    handleOption(input.trim())
    setInput('')
    setInputMode(false)
  }

  // Voice input (STT)
  const toggleMic = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { alert('Voice input not supported in this browser. Try Chrome.'); return }
    if (isListening) {
      recognitionRef.current?.stop()
      setIsListening(false)
      sounds.micOff()
      return
    }
    sounds.micOn()
    const rec = new SR()
    rec.lang = 'hi-IN'
    rec.interimResults = false
    rec.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setIsListening(false)
      handleOption(transcript)
    }
    rec.onerror = () => { setIsListening(false); sounds.warning() }
    rec.onend = () => setIsListening(false)
    recognitionRef.current = rec
    rec.start()
    setIsListening(true)
  }

  const toggleVoice = () => {
    if (voiceEnabled) stopSpeaking()
    setVoiceEnabled(v => !v)
    sounds.tap()
  }

  // Last mitra message index — for typewriter on latest only
  const lastMitraIdx = [...messages].reverse().findIndex(m => m.from === 'mitra')
  const lastMitraId = lastMitraIdx >= 0 ? messages[messages.length - 1 - lastMitraIdx]?.id : null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#F7F8FC' }}>
      {/* Header */}
      <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', padding: '50px 20px 16px', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button onClick={() => { sounds.navigate(); navigate('/home') }} style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}><ArrowLeft size={20} /></button>
          <div style={{ flex: 1 }}>
            <h1 style={{ color: 'white', fontSize: 17, fontWeight: 700 }}>{companionName} — Your AI Companion</h1>
            <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: 11 }}>Human-like · Hindi/English · Always here</p>
          </div>
          <button onClick={toggleVoice} title={voiceEnabled ? `Mute ${companionName}` : `Unmute ${companionName}`} style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}>
            {voiceEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
          <button onClick={() => { setShowSettings(true); sounds.tap() }} style={{
            background: 'rgba(255,255,255,0.2)', border: 'none', borderRadius: 10,
            padding: 8, cursor: 'pointer', color: 'white', display: 'flex',
          }}>
            <Settings size={18} />
          </button>
          <button onClick={() => { sounds.warning(); navigate('/sos') }} style={{
            background: '#EF4444', border: 'none', borderRadius: 10,
            padding: '6px 12px', cursor: 'pointer', color: 'white', fontSize: 12, fontWeight: 700,
          }}>SOS</button>
        </div>
      </div>

      {/* Settings modal */}
      {showSettings && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 300, display: 'flex', alignItems: 'flex-end' }}
          onClick={() => setShowSettings(false)}>
          <div onClick={e => e.stopPropagation()} style={{
            background: 'white', borderRadius: '24px 24px 0 0', padding: '28px 24px 40px',
            width: '100%', maxWidth: 430, margin: '0 auto',
          }}>
            <h3 style={{ fontSize: 17, fontWeight: 700, marginBottom: 20 }}>⚙️ Companion Settings</h3>

            <label style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8, display: 'block' }}>
              Give your companion a name
            </label>
            <p style={{ fontSize: 12, color: '#9CA3AF', marginBottom: 10 }}>
              Name it after your favourite person, a friend, or keep it as Neuro
            </p>
            <input className="input-field" value={nameInput} onChange={e => setNameInput(e.target.value)}
              placeholder="e.g. Neuro, Priya, Arjun..." style={{ marginBottom: 16 }} />

            <div style={{ background: '#EFF6FF', borderRadius: 12, padding: '12px 14px', marginBottom: 20, fontSize: 13, color: '#1E40AF' }}>
              🎙️ Voice: {preferMale ? 'Male voice (set for female users)' : 'Female voice (set for male users)'}
              <br /><span style={{ fontSize: 11, color: '#6B7280', marginTop: 4, display: 'block' }}>Change in Profile → Gender setting</span>
            </div>

            <button className="btn-primary" onClick={() => {
              updateSettings({ companionName: nameInput.trim() || 'Neuro' })
              setShowSettings(false)
              sounds.success()
            }}>Save Name</button>
          </div>
        </div>
      )}

      {/* Chat area */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '20px 16px 12px', display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Sticky avatar */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 4, paddingBottom: 4 }}>
          <MitraAvatar mood={mood} speaking={isSpeaking} name={companionName} />
        </div>

        {/* All messages — full persistent history */}
        {messages.map((msg) => (
          <div key={msg.id} className="fade-in" style={{ display: 'flex', justifyContent: msg.from === 'user' ? 'flex-end' : 'flex-start' }}>
            {msg.from === 'mitra' && (
              <div style={{ width: 28, height: 28, borderRadius: 14, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0, marginRight: 8, alignSelf: 'flex-end' }}>🧕</div>
            )}
            <div style={{
              maxWidth: '78%',
              background: msg.from === 'user'
                ? 'linear-gradient(135deg, #667eea, #764ba2)'
                : 'white',
              color: msg.from === 'user' ? 'white' : '#1A1A2E',
              borderRadius: msg.from === 'user' ? '18px 18px 4px 18px' : '18px 18px 18px 4px',
              padding: '12px 16px', fontSize: 14, lineHeight: 1.65,
              boxShadow: msg.from === 'mitra' ? '0 2px 12px rgba(108,99,255,0.1)' : '0 2px 8px rgba(0,0,0,0.12)',
              border: msg.from === 'mitra' ? '1px solid #EDE9FE' : 'none',
            }}>
              {/* Typewriter only on the latest Mitra message */}
              {msg.from === 'mitra' && msg.id === lastMitraId && isSpeaking
                ? <TypewriterText key={msg.id} text={msg.text} onDone={onTypeDone} />
                : msg.text
              }
            </div>
          </div>
        ))}

        {/* Typing indicator when Mitra is about to respond */}
        {isSpeaking && messages[messages.length - 1]?.from === 'user' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{ width: 28, height: 28, borderRadius: 14, background: '#EDE9FE', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>🧕</div>
            <div style={{ background: 'white', borderRadius: '18px 18px 18px 4px', padding: '12px 16px', display: 'flex', gap: 4, border: '1px solid #EDE9FE' }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: '#9CA3AF', animation: `pulse 1s ${i * 0.2}s infinite` }} />
              ))}
            </div>
          </div>
        )}

        {/* Quick reply options */}
        {showOptions && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
            {currentOptions.map((opt) => (
              <button key={opt} onClick={() => handleOption(opt)} style={{
                background: 'white', border: '2px solid #EDE9FE', borderRadius: 14,
                padding: '12px 16px', fontSize: 14, color: '#374151', cursor: 'pointer',
                textAlign: 'left', fontWeight: 500, transition: 'all 0.18s', lineHeight: 1.4,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = '#6C63FF'; e.currentTarget.style.color = '#6C63FF'; e.currentTarget.style.background = '#F5F3FF' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = '#EDE9FE'; e.currentTarget.style.color = '#374151'; e.currentTarget.style.background = 'white' }}
              >{opt}</button>
            ))}
            <button onClick={() => { setInputMode(true); sounds.tap() }} style={{
              background: 'transparent', border: '2px dashed #D1D5DB', borderRadius: 14,
              padding: '10px 16px', fontSize: 13, color: '#9CA3AF', cursor: 'pointer', textAlign: 'left',
            }}>✏️ Apni baat likhna chahte ho...</button>
          </div>
        )}

        {inputMode && (
          <div className="fade-in" style={{ display: 'flex', gap: 10 }}>
            <input className="input-field" value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendCustom()}
              placeholder="Apni baat likho..." autoFocus style={{ flex: 1 }} />
            <button onClick={sendCustom} style={{ background: 'linear-gradient(135deg, #667eea, #764ba2)', border: 'none', borderRadius: 12, padding: 12, cursor: 'pointer' }}>
              <Send size={18} color="white" />
            </button>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input bar */}
      <div style={{ padding: '10px 16px 80px', background: 'white', borderTop: '1px solid #F3F4F6', flexShrink: 0 }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {/* Mic button */}
          <button onClick={toggleMic} style={{
            width: 46, height: 46, borderRadius: 23, border: 'none', cursor: 'pointer', flexShrink: 0,
            background: isListening ? '#EF4444' : 'linear-gradient(135deg, #667eea, #764ba2)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: isListening ? '0 0 0 4px rgba(239,68,68,0.25)' : 'none',
            animation: isListening ? 'pulse 1s infinite' : 'none',
          }}>
            {isListening ? <MicOff size={20} color="white" /> : <Mic size={20} color="white" />}
          </button>

          <input className="input-field" value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendCustom()}
            placeholder={isListening ? '🎤 Sun rahi hoon...' : 'Type ya mic se bolo...'}
            style={{ flex: 1 }} />

          <button onClick={sendCustom} disabled={!input.trim()} style={{
            width: 46, height: 46, borderRadius: 23, border: 'none', cursor: 'pointer', flexShrink: 0,
            background: input.trim() ? 'linear-gradient(135deg, #667eea, #764ba2)' : '#F3F4F6',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Send size={18} color={input.trim() ? 'white' : '#9CA3AF'} />
          </button>
        </div>

        {isListening && (
          <div style={{ textAlign: 'center', marginTop: 8, fontSize: 12, color: '#EF4444', fontWeight: 600 }}>
            🔴 Recording... tap mic to stop
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  )
}
