const GEMINI_MODEL = 'gemini-2.5-flash'

const FALLBACK_LIMIT_CODES = new Set([429, 500, 503])

function getGeminiKeys() {
  return [
    import.meta.env.VITE_GEMINI_API_KEY_1,
    import.meta.env.VITE_GEMINI_API_KEY_2,
    import.meta.env.VITE_GEMINI_API_KEY_3,
  ].filter(Boolean)
}

function isRetryableGeminiError(status, message = '') {
  if (FALLBACK_LIMIT_CODES.has(status)) return true

  const normalized = message.toLowerCase()
  return (
    normalized.includes('quota') ||
    normalized.includes('rate') ||
    normalized.includes('limit') ||
    normalized.includes('resource_exhausted')
  )
}

function extractReply(payload) {
  const parts = payload?.candidates?.[0]?.content?.parts || []
  const text = parts
    .map(part => part?.text || '')
    .join('')
    .trim()

  return text || null
}

async function generateWithFallback(prompt) {
  const keys = getGeminiKeys()
  if (!keys.length) {
    throw new Error('No Gemini API keys found. Set VITE_GEMINI_API_KEY_1/2/3 in .env')
  }

  let lastError = null

  for (const key of keys) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${key}`

    try {
      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.7,
            maxOutputTokens: 180,
          },
        }),
      })

      const data = await response.json().catch(() => ({}))
      if (!response.ok) {
        const errorMessage = data?.error?.message || 'Gemini request failed'
        if (isRetryableGeminiError(response.status, errorMessage)) {
          lastError = new Error(errorMessage)
          continue
        }
        throw new Error(errorMessage)
      }

      const text = extractReply(data)
      if (text) return text
      lastError = new Error('Empty response from Gemini')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown Gemini error'
      if (isRetryableGeminiError(0, message)) {
        lastError = new Error(message)
        continue
      }
      throw error
    }
  }

  throw lastError || new Error('All Gemini keys failed')
}

export async function getPeerSupportReply({ userMessage, peerName, topic }) {
  const prompt = `You are an anonymous student peer supporter in India.
Rules:
- Reply in warm Hinglish (Hindi + English), max 2-4 short sentences.
- Be empathetic, non-judgmental, and practical.
- Do not claim to be a doctor or therapist.
- If user sounds in immediate danger or self-harm risk, gently urge contacting emergency helpline 112 and trusted people.
Context:
- Peer name: ${peerName}
- Topic: ${topic}
User message: ${userMessage}`

  return generateWithFallback(prompt)
}

export async function getCompanionReply({ userMessage }) {
  const prompt = `You are NeuroEase, a warm emotional support AI for Indian college students.
Rules:
- Reply in natural Hinglish.
- Be kind, practical, and concise (3-6 short lines).
- Do not mention being a doctor or giving medical diagnosis.
- If user mentions self-harm, suicide, or immediate danger, prioritize safety: ask them to contact 112 and a trusted person right now.
User message: ${userMessage}`

  return generateWithFallback(prompt)
}
