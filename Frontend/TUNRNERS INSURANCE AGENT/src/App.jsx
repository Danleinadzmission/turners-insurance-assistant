import { useEffect, useRef, useState } from 'react'
import './App.css'

// In dev, Vite proxies /api to the backend. In Docker, nginx does the same.
const API = '/api'

function App() {
  // Each message: { role: 'user' | 'model', text: string }
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const chatEndRef = useRef(null)

  // Load Tina's opening "opt-in" message when the page opens.
  useEffect(() => {
    fetch(`${API}/start`)
      .then((res) => res.json())
      .then((data) => setMessages([{ role: 'model', text: data.reply }]))
      .catch(() => setError('Could not reach the server. Is the backend running?'))
  }, [])

  // Keep the newest message in view.
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  async function handleSubmit(e) {
    e.preventDefault()
    const text = input.trim()
    if (!text || loading) return

    // Show the user's message straight away.
    const history = [...messages, { role: 'user', text }]
    setMessages(history)
    setInput('')
    setLoading(true)
    setError('')

    try {
      const res = await fetch(`${API}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ history }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setMessages((prev) => [...prev, { role: 'model', text: data.reply }])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Turners Insurance</h1>
        <p>Chat with Tina, your AI insurance consultant</p>
      </header>

      <div className="chat-window" aria-live="polite">
        {messages.map((m, i) => (
          <div key={i} className={`message ${m.role === 'user' ? 'user' : 'tina'}`}>
            <span className="sender">{m.role === 'user' ? 'You' : 'Tina'}</span>
            <p>{m.text}</p>
          </div>
        ))}
        {loading && (
          <div className="message tina typing">
            <span className="sender">Tina</span>
            <p>Tina is typing…</p>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>

      {error && <p className="error">{error}</p>}

      <form className="chat-form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your response…"
          aria-label="Your response"
          disabled={loading}
        />
        <button type="submit" disabled={loading || !input.trim()}>
          Submit
        </button>
      </form>
    </main>
  )
}

export default App
