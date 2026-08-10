import React, { useState, useEffect, useRef } from 'react'
import { Send, FileText, ExternalLink, Bot, User, Github, MessageSquare, Linkedin } from 'lucide-react'

// Backend configuration
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 
  (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:8001' 
    : '/api')

// Inline Custom SVG Logos for the Tech Stack Ticker (clean, vector, modern)
const PythonLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#38bdf8' }}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7s0 6 8 10z" />
    <path d="M12 8v8" />
    <path d="M8 12h8" />
  </svg>
)

const DockerLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#0ea5e9' }}>
    <path d="M22 12.5a.5.5 0 0 1-.5.5c-2.2 0-3.5-.8-4.5-2a6 6 0 0 1-5 2.5 6 6 0 0 1-5-2.5c-1 1.2-2.3 2-4.5 2a.5.5 0 0 1-.5-.5V12a1 1 0 0 1 1-1h18a1 1 0 0 1 1 1v.5z" />
    <rect x="5" y="6" width="3" height="3" rx="0.5" />
    <rect x="9" y="6" width="3" height="3" rx="0.5" />
    <rect x="13" y="6" width="3" height="3" rx="0.5" />
    <rect x="9" y="2" width="3" height="3" rx="0.5" />
  </svg>
)

const MongoLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#22c55e' }}>
    <path d="M12 2c0 0-5 4.5-5 9.5S10 20 12 22s5-7.5 5-10.5S12 2 12 2z" />
    <path d="M12 2v20" />
  </svg>
)

const ReactLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" style={{ color: '#06b6d4' }}>
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(30 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(90 12 12)" />
    <ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(150 12 12)" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" />
  </svg>
)

const FastapiLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#009688' }}>
    <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
  </svg>
)

const GroqLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#f97316' }}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M9 9h6v6H9z" />
    <path d="M9 12h6" />
  </svg>
)

const PytorchLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ef4444' }}>
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 1.5 2 2.5 3.5 3 2.5 1 2.5 3.5 1.5 5.5-.8 1.6-1.5 3-1.5 5" />
    <path d="M16 16c.5 1.5-1.5 3.5-3.5 3.5H9.5A3.5 3.5 0 0 1 6 16v-1.5" />
  </svg>
)

const FaissLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#6366f1' }}>
    <circle cx="12" cy="5" r="2.5" />
    <circle cx="5" cy="12" r="2.5" />
    <circle cx="19" cy="12" r="2.5" />
    <circle cx="12" cy="19" r="2.5" />
    <path d="M12 7.5v9M7.5 12h9" />
  </svg>
)

const LangGraphLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ec4899' }}>
    <circle cx="12" cy="12" r="3" />
    <circle cx="6" cy="6" r="3" />
    <circle cx="18" cy="18" r="3" />
    <circle cx="18" cy="6" r="3" />
    <line x1="8.12" y1="8.12" x2="9.88" y2="9.88" />
    <line x1="13.88" y1="13.88" x2="15.88" y2="15.88" />
    <line x1="15.88" y1="8.12" x2="13.88" y2="9.88" />
  </svg>
)

const LangSmithLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#14b8a6' }}>
    <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
  </svg>
)

const AWSLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#ff9900' }}>
    <path d="M18 10a6 6 0 0 0-11-3.5 4 4 0 0 0-.5 7.5h10.5a5 5 0 0 0 1-4z" />
    <path d="M8 18c2.5 1 5.5 1 8 0" />
  </svg>
)

const ClaudeCodeLogo = () => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#d97756' }}>
    <path d="M16 16a5 5 0 1 1 0-8" />
    <path d="M11 9l-3 3 3 3" />
    <path d="M14 9l3 3-3 3" />
  </svg>
)

// Array of tech stack items
const TECH_STACK = [
  { name: 'Python', logo: PythonLogo },
  { name: 'Docker', logo: DockerLogo },
  { name: 'MongoDB', logo: MongoLogo },
  { name: 'React', logo: ReactLogo },
  { name: 'FastAPI', logo: FastapiLogo },
  { name: 'Groq LLM', logo: GroqLogo },
  { name: 'PyTorch', logo: PytorchLogo },
  { name: 'FAISS Index', logo: FaissLogo },
  { name: 'LangGraph', logo: LangGraphLogo },
  { name: 'LangSmith', logo: LangSmithLogo },
  { name: 'AWS Cloud', logo: AWSLogo },
  { name: 'Claude Code', logo: ClaudeCodeLogo },
]

export default function App() {
  const [messages, setMessages] = useState([
    { role: 'assistant', content: 'Hello! Ask me about my thesis, projects, or experience!' }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef(null)

  // Scroll to bottom helper
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages, isLoading])

  // Resume download helper (triggers local public file download)
  const handleDownloadResume = () => {
    const link = document.createElement('a')
    link.href = '/example/Daniel_Nudelman_Applied_AI.pdf'
    link.download = 'Daniel_Nudelman_Resume.pdf'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // Handle chat submit
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = { role: 'user', content: input }
    const updatedMessages = [...messages, userMessage]
    
    setMessages(updatedMessages)
    setInput('')
    setIsLoading(true)

    try {
      const response = await fetch(`${BACKEND_URL}/chat`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ messages: updatedMessages }),
      })

      if (response.ok) {
        const data = await response.json()
        setMessages((prev) => [...prev, { role: 'assistant', content: data.answer }])
      } else {
        let errorMessage = `Error: Backend returned status ${response.status}.`
        try {
          const errorData = await response.json()
          if (errorData && errorData.detail) {
            errorMessage = errorData.detail
          }
        } catch (e) {
          // Fallback if not JSON
        }
        setMessages((prev) => [...prev, { role: 'assistant', content: errorMessage }])
      }
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: `Error connecting to backend at ${BACKEND_URL}. Ensure the API server is running.` }
      ])
    } finally {
      setIsLoading(false)
    }
  }

  // Double the array to make seamless loop for CSS scroll animation
  const tickerItems = [...TECH_STACK, ...TECH_STACK]

  return (
    <div className="app-container">
      {/* Header */}
      <header className="header">
        <div className="logo-section">
          <div className="avatar">🤖</div>
          <div>
            <h1>Daniel Nudelman Chatbot</h1>
            <p style={{ margin: 0, fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)' }}>
              Powered by RAG & Groq LLM
            </p>
          </div>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <a href="https://github.com/dnudelman" target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '8px 12px' }}>
            <Github size={16} /> GitHub
          </a>
          <a href="https://www.linkedin.com/in/nudelman-daniel" target="_blank" rel="noopener noreferrer" className="btn-secondary" style={{ padding: '8px 12px' }}>
            <Linkedin size={16} /> LinkedIn
          </a>
        </div>
      </header>

      {/* Main Layout */}
      <main className="main-content">
        
        {/* Sidebar */}
        <section className="glass-panel sidebar">
          <div className="profile-section">
            <div className="avatar" style={{ width: '80px', height: '80px', fontSize: '2.5rem' }}>👨‍💻</div>
            <h2 className="profile-name">Daniel Nudelman</h2>
            <p className="profile-title">Data Scientist / NLP Specialist</p>
          </div>

          <div className="sidebar-divider"></div>

          <div className="resource-section">
            <h3>Key Resources</h3>
            <button onClick={handleDownloadResume} className="btn-primary">
              <FileText size={18} /> Download Resume
            </button>
            <a 
              href="https://www.cell.com/cell-reports/fulltext/S2211-1247(25)00729-6" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary"
            >
              <ExternalLink size={16} /> Published Paper
            </a>
            <a 
              href="https://www.jpost.com/israel-news/article-862244" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="btn-secondary"
            >
              <ExternalLink size={16} /> Featured Article
            </a>
          </div>
        </section>

        {/* Chat Interface */}
        <section className="glass-panel chat-container">
          <div className="chat-history">
            {messages.map((msg, idx) => (
              <div key={idx} className={`chat-message ${msg.role}`}>
                <div className="message-avatar">
                  {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                </div>
                <div className="message-bubble">
                  {msg.content}
                </div>
              </div>
            ))}
            
            {isLoading && (
              <div className="chat-message assistant">
                <div className="message-avatar">
                  <Bot size={18} />
                </div>
                <div className="message-bubble" style={{ minWidth: '60px' }}>
                  <div className="typing-indicator">
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                    <div className="typing-dot"></div>
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <div className="chat-input-wrapper">
            <form onSubmit={handleSubmit} className="chat-input-form">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask me about my thesis, projects, or experience..."
                className="chat-input"
                disabled={isLoading}
              />
              <button type="submit" className="send-button" disabled={!input.trim() || isLoading}>
                <Send size={16} />
              </button>
            </form>
          </div>
        </section>
      </main>

      {/* Infinite Tech Stack Running Line Ticker */}
      <footer className="ticker-container glass-panel" style={{ borderRadius: '12px' }}>
        <div className="ticker-track">
          {tickerItems.map((item, idx) => {
            const Logo = item.logo
            return (
              <div key={idx} className="ticker-item">
                <Logo />
                <span>{item.name}</span>
              </div>
            )
          })}
        </div>
      </footer>
    </div>
  )
}
