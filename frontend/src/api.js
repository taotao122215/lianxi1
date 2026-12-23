// 开发时直连后端 :8000；容器部署时由 nginx 以 /api 反向代理（相对路径同源）
const BASE = import.meta.env.DEV ? 'http://localhost:8000' : ''

export function getToken() {
    return localStorage.getItem('ds_token') || ''
}

export function setToken(token) {
    localStorage.setItem('ds_token', token)
}

export function clearToken() {
    localStorage.removeItem('ds_token')
}

async function request(path, options = {}) {
    const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) }
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
    const resp = await fetch(BASE + path, { ...options, headers })
    if (!resp.ok) {
        let detail = `请求失败 (${resp.status})`
        try {
            const data = await resp.json()
            detail = data.detail || detail
        } catch {
            // ignore
        }
        throw new Error(detail)
    }
    return resp.json()
}

export const api = {
    register: (username, password) =>
        request('/api/auth/register', { method: 'POST', body: JSON.stringify({ username, password }) }),
    login: (username, password) =>
        request('/api/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
    me: () => request('/api/auth/me'),
    listConversations: () => request('/api/conversations'),
    createConversation: () => request('/api/conversations', { method: 'POST' }),
    renameConversation: (id, title) =>
        request(`/api/conversations/${id}`, { method: 'PATCH', body: JSON.stringify({ title }) }),
    deleteConversation: (id) => request(`/api/conversations/${id}`, { method: 'DELETE' }),
    history: (convId) => request(`/api/chat/history/${convId}`),
}

export async function streamChat(conversationId, message, mode, onEvent) {
    const headers = { 'Content-Type': 'application/json' }
    const token = getToken()
    if (token) headers['Authorization'] = `Bearer ${token}`
    const resp = await fetch(BASE + '/api/chat/stream', {
        method: 'POST',
        headers,
        body: JSON.stringify({ conversation_id: conversationId, message, mode }),
    })
    if (!resp.ok) {
        let detail = `请求失败 (${resp.status})`
        try {
            const data = await resp.json()
            detail = data.detail || detail
        } catch {
            // ignore
        }
        throw new Error(detail)
    }
    const reader = resp.body.getReader()
    const decoder = new TextDecoder('utf-8')
    let buffer = ''
    while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const parts = buffer.split('\n\n')
        buffer = parts.pop() || ''
        for (const part of parts) {
            const line = part.trim()
            if (!line.startsWith('data:')) continue
            const payload = line.slice(5).trim()
            if (!payload) continue
            try {
                const evt = JSON.parse(payload)
                onEvent(evt)
            } catch {
                // ignore
            }
        }
    }
}