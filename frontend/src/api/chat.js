export async function sendMessage(sessionId, message) {
    const resp = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ session_id: sessionId, message }),
    })
    if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err.detail || `请求失败 (${resp.status})`)
    }
    return resp.json()
}

export async function fetchHistory(sessionId) {
    const resp = await fetch(`/api/chat/history/${sessionId}`)
    if (!resp.ok) {
        throw new Error(`获取历史记录失败 (${resp.status})`)
    }
    return resp.json()
}