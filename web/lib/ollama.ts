export type Role = "user" | "assistant" | "system"

export interface Message {
  role: Role
  content: string
}

const OLLAMA_URL = "http://localhost:11434"
export const MODEL = "phi3.5-financial"

export async function checkConnection(): Promise<boolean> {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/tags`, {
      signal: AbortSignal.timeout(3000),
    })
    return res.ok
  } catch {
    return false
  }
}

export async function* streamChat(messages: Message[]): AsyncGenerator<string> {
  const response = await fetch(`${OLLAMA_URL}/api/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages,
      stream: true,
      options: {
        temperature: 0.7,
        num_predict: 2048,
      },
    }),
  })

  if (!response.ok) {
    throw new Error(`Ollama ${response.status}: ${response.statusText}`)
  }

  const reader = response.body!.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  while (true) {
    const { done, value } = await reader.read()
    if (done) break

    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""

    for (const line of lines) {
      if (!line.trim()) continue
      try {
        const data = JSON.parse(line)
        if (data.message?.content) yield data.message.content
        if (data.done) return
      } catch {
        // skip malformed lines
      }
    }
  }
}
