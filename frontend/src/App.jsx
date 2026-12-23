import { useEffect, useRef, useState } from 'react'
import { api, streamChat, getToken, setToken, clearToken } from './api'
import './App.css'

const MODES = [
    { key: 'chat', label: '对话' },
    { key: 'reasoner', label: '深度思考' },
    { key: 'search', label: '联网' },
]

export default function App() {
    const [user, setUser] = useState(null)
    const [authMode, setAuthMode] = useState('login')
    const [username, setUsername] = useState('')
    const [password, setPassword] = useState('')
    const [authError, setAuthError] = useState('')

    const [convs, setConvs] = useState([])
    const [activeId, setActiveId] = useState(null)
    const [messages, setMessages] = useState([])
    const [input, setInput] = useState('')
    const [mode, setMode] = useState('chat')
    const [streaming, setStreaming] = useState(false)
    const [loadingConv, setLoadingConv] = useState(false)
    const scrollRef = useRef(null)

    useEffect(() => {
        const token = getToken()
        if (token) {
            api
                .me()
                .then((u) => {
                    setUser(u)
                    refreshConvs()
                })
                .catch(() => clearToken())
        }
    }, [])

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
    }, [messages])

    async function refreshConvs() {
        try {
            const list = await api.listConversations()
            setConvs(list)
        } catch (e) {
            // ignore
        }
    }

    async function handleAuth(e) {
        e.preventDefault()
        setAuthError('')
        try {
            const fn = authMode === 'login' ? api.login : api.register
            const res = await fn(username, password)
            setToken(res.token)
            setUser(res.user)
            setUsername('')
            setPassword('')
            refreshConvs()
        } catch (e) {
            setAuthError(e.message)
        }
    }

    function logout() {
        clearToken()
        setUser(null)
        setConvs([])
        setActiveId(null)
        setMessages([])
    }

    async function newConversation() {
        try {
            const conv = await api.createConversation()
            await refreshConvs()
            openConversation(conv.id, [])
        } catch (e) {
            alert(e.message)
        }
    }

    async function openConversation(id) {
        setActiveId(id)
        setMessages([])
        setLoadingConv(true)
        try {
            const history = await api.history(id)
            setMessages(history.map((m) => ({ ...m, streaming: false })))
        } catch (e) {
            alert(e.message)
        } finally {
            setLoadingConv(false)
        }
    }

    async function removeConversation(id) {
        try {
            await api.deleteConversation(id)
            if (activeId === id) {
                setActiveId(null)
                setMessages([])
            }
            refreshConvs()
        } catch (e) {
            alert(e.message)
        }
    }

    async function send() {
        const text = input.trim()
        if (!text || streaming) return
        let convId = activeId
        if (!convId) {
            try {
                const conv = await api.createConversation()
                convId = conv.id
                setActiveId(convId)
                await refreshConvs()
            } catch (e) {
                alert(e.message)
                return
            }
        }
        setInput('')
        const userMsg = { id: Date.now(), role: 'user', content: text, streaming: false }
        const assistantMsg = { id: Date.now() + 1, role: 'assistant', content: '', reasoning_content: '', streaming: true }
        setMessages((prev) => [...prev, userMsg, assistantMsg])
        setStreaming(true)
        try {
            await streamChat(convId, text, mode, (evt) => {
                if (evt.type === 'reasoning') {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === assistantMsg.id ? { ...m, reasoning_content: (m.reasoning_content || '') + evt.text } : m,
                        ),
                    )
                } else if (evt.type === 'content') {
                    setMessages((prev) =>
                        prev.map((m) => (m.id === assistantMsg.id ? { ...m, content: m.content + evt.text } : m)),
                    )
                } else if (evt.type === 'done') {
                    setMessages((prev) => prev.map((m) => (m.id === assistantMsg.id ? { ...m, streaming: false } : m)))
                    refreshConvs()
                } else if (evt.type === 'error') {
                    setMessages((prev) =>
                        prev.map((m) =>
                            m.id === assistantMsg.id ? { ...m, content: m.content + `\n\n[错误] ${evt.message}`, streaming: false } : m,
                        ),
                    )
                }
            })
        } catch (e) {
            setMessages((prev) =>
                prev.map((m) =>
                    m.id === assistantMsg.id ? { ...m, content: `[错误] ${e.message}`, streaming: false } : m,
                ),
            )
        } finally {
            setStreaming(false)
        }
    }

    if (!user) {
        return (
            <div className="auth-wrap">
                <form className="auth-card" onSubmit={handleAuth}>
                    <h1>DeepSeek Chat</h1>
                    <p className="auth-sub">{authMode === 'login' ? '登录以开始对话' : '注册新账号'}</p>
                    <input
                        placeholder="用户名（至少3位）"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        autoComplete="username"
                    />
                    <input
                        type="password"
                        placeholder="密码（至少6位）"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                    />
                    {authError && <div className="auth-error">{authError}</div>}
                    <button type="submit">{authMode === 'login' ? '登录' : '注册并登录'}</button>
                    <div className="auth-switch">
                        {authMode === 'login' ? (
                            <span>
                                还没有账号？<a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('register'); setAuthError('') }}>去注册</a>
                            </span>
                        ) : (
                            <span>
                                已有账号？<a href="#" onClick={(e) => { e.preventDefault(); setAuthMode('login'); setAuthError('') }}>去登录</a>
                            </span>
                        )}
                    </div>
                </form>
            </div>
        )
    }

    return (
        <div className="app">
            <aside className="sidebar">
                <div className="side-head">
                    <div className="logo">DeepSeek</div>
                    <button className="new-btn" onClick={newConversation}>+ 新会话</button>
                </div>
                <div className="conv-list">
                    {convs.map((c) => (
                        <div
                            key={c.id}
                            className={`conv-item ${c.id === activeId ? 'active' : ''}`}
                            onClick={() => openConversation(c.id)}
                        >
                            <span className="conv-title">{c.title}</span>
                            <button
                                className="conv-del"
                                onClick={(e) => { e.stopPropagation(); removeConversation(c.id) }}
                            >
                                ×
                            </button>
                        </div>
                    ))}
                </div>
                <div className="side-foot">
                    <span className="user-name">{user.username}</span>
                    <button className="logout" onClick={logout}>退出</button>
                </div>
            </aside>

            <main className="main">
                <div className="chat-scroll" ref={scrollRef}>
                    {loadingConv ? (
                        <div className="empty">加载中…</div>
                    ) : messages.length === 0 ? (
                        <div className="empty">
                            <h2>你好，{user.username}</h2>
                            <p>在下方输入框开始与 DeepSeek 对话吧</p>
                        </div>
                    ) : (
                        messages.map((m) => (
                            <div key={m.id} className={`msg-row ${m.role}`}>
                                <div className="bubble">
                                    {m.role === 'assistant' && m.reasoning_content && (
                                        <details className="reasoning" open={!!m.streaming}>
                                            <summary>深度思考</summary>
                                            <div className="reasoning-text">{m.reasoning_content}</div>
                                        </details>
                                    )}
                                    <div className="content">{m.content || (m.streaming ? '' : '')}</div>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="composer">
                    <div className="mode-bar">
                        {MODES.map((m) => (
                            <button
                                key={m.key}
                                className={`mode ${mode === m.key ? 'active' : ''}`}
                                onClick={() => setMode(m.key)}
                            >
                                {m.label}
                            </button>
                        ))}
                    </div>
                    <div className="input-row">
                        <textarea
                            value={input}
                            placeholder="输入消息，Enter 发送，Shift+Enter 换行"
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' && !e.shiftKey) {
                                    e.preventDefault()
                                    send()
                                }
                            }}
                            rows={1}
                        />
                        <button className="send" onClick={send} disabled={streaming || !input.trim()}>
                            {streaming ? '回复中…' : '发送'}
                        </button>
                    </div>
                </div>
            </main>
        </div>
    )
}