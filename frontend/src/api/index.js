const TOKEN_KEY = 'ds_token'

export function getToken() {
    return localStorage.getItem(TOKEN_KEY) || ''
}

export function setToken(t) {
    if (t) localStorage.setItem(TOKEN_KEY, t)
    else localStorage.removeItem(TOKEN_KEY)
}

async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
    const resp = await fetch(path, { ...options, headers })
    if (resp.status === 401) {
        setToken('')
        throw new Error('登录已失效，请重新登录')
    }
    if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err.detail || `请求失败 (${resp.status})`)
    }
    if (resp.status === 204) return null
    return resp.json()
}

export const api = {
    register: (username, password) =>
        request('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
    login: (username, password) =>
        request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
    me: () => request('/api/auth/me'),

    conversations: () => request('/api/conversations'),
    createConversation: () => request('/api/conversations', { method: 'POST' }),
    renameConversation: (id, title) =>
        request(`/api/conversations/${id}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
    deleteConversation: (id) => request(`/api/conversations/${id}`, { method: 'DELETE' }),

    history: (id) => request(`/api/chat/history/${id}`),
}

export async function streamChat(conversationId, message, mode, onEvent) {
    const resp = await fetch('/api/chat/stream', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ conversation_id: conversationId, message, mode }),
    })
    if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err.detail || `请求失败 (${resp.status})`)
    }
    const reader = resp.body.getReader()
    const decoder = new TextDecoder()
    let buffer = ''
    while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''
        for (const part of parts) {
            const line = part.split('\n').find((l) => l.startsWith('data:'))
            if (!line) continue
            try {
                onEvent(JSON.parse(line.slice(5).trim()))
            } catch {
                /* ignore malformed chunk */
            }
        }
    }
}