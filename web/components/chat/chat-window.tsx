"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { Bot, SendHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { MessageBubble } from "./message-bubble"
import { streamChat, checkConnection, MODEL, type Message } from "@/lib/ollama"
import { cn } from "@/lib/utils"

const SYSTEM_PROMPT =
  "You are Phi-3.5-Financial, an AI assistant specialized in finance and business analysis. Provide clear, accurate, and professional financial insights. Always respond in the same language as the user."

export function ChatWindow() {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState("")
  const [streaming, setStreaming] = useState(false)
  const [connected, setConnected] = useState<boolean | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    checkConnection().then(setConnected)
    const id = setInterval(() => checkConnection().then(setConnected), 15_000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const sendMessage = useCallback(async () => {
    const text = input.trim()
    if (!text || streaming) return

    const userMsg: Message = { role: "user", content: text }
    const history: Message[] = [
      { role: "system", content: SYSTEM_PROMPT },
      ...messages,
      userMsg,
    ]

    setMessages((prev) => [...prev, userMsg, { role: "assistant", content: "" }])
    setInput("")
    setStreaming(true)

    try {
      let accumulated = ""
      for await (const chunk of streamChat(history)) {
        accumulated += chunk
        setMessages((prev) => {
          const updated = [...prev]
          updated[updated.length - 1] = { role: "assistant", content: accumulated }
          return updated
        })
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Erreur inconnue"
      setMessages((prev) => {
        const updated = [...prev]
        updated[updated.length - 1] = {
          role: "assistant",
          content: `Impossible de joindre le serveur Ollama.\n\n${msg}`,
        }
        return updated
      })
    } finally {
      setStreaming(false)
    }
  }, [input, messages, streaming])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  return (
    <div className="flex flex-col h-dvh bg-background">
      {/* Header */}
      <header className="flex-none border-b px-5 py-3 flex items-center justify-between bg-background/80 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <Bot className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <p className="font-semibold text-sm leading-tight">TechCorp AI</p>
            <p className="text-xs text-muted-foreground leading-tight">{MODEL}</p>
          </div>
        </div>

        <Badge
          variant="outline"
          className={cn(
            "gap-1.5 text-xs",
            connected === true && "border-green-500/40 text-green-700 dark:text-green-400",
            connected === false && "border-destructive/40 text-destructive"
          )}
        >
          <span
            className={cn(
              "w-1.5 h-1.5 rounded-full",
              connected === null && "bg-muted-foreground",
              connected === true && "bg-green-500",
              connected === false && "bg-destructive"
            )}
          />
          {connected === null ? "Connexion…" : connected ? "Connecté" : "Hors ligne"}
        </Badge>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full gap-4 text-center px-4">
            <div className="w-14 h-14 rounded-2xl bg-muted flex items-center justify-center">
              <Bot className="w-7 h-7 text-muted-foreground" />
            </div>
            <div>
              <p className="font-semibold text-foreground">Phi-3.5-Financial</p>
              <p className="text-sm text-muted-foreground mt-1 max-w-xs">
                Posez vos questions en finance, marchés, comptabilité ou stratégie d&apos;entreprise.
              </p>
            </div>
          </div>
        ) : (
          <div className="max-w-3xl mx-auto px-4 py-6 md:px-8">
            {messages.map((msg, i) => (
              <MessageBubble
                key={i}
                message={msg}
                streaming={streaming && i === messages.length - 1}
              />
            ))}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input */}
      <div className="flex-none border-t bg-background px-4 py-4 md:px-8">
        <div className="max-w-3xl mx-auto flex gap-2 items-end">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Posez votre question… (Entrée pour envoyer)"
            className="max-h-32 resize-none"
            disabled={streaming}
          />
          <Button
            size="icon"
            onClick={sendMessage}
            disabled={streaming || !input.trim()}
            className="shrink-0"
          >
            <SendHorizontal className="w-4 h-4" />
          </Button>
        </div>
        <p className="text-xs text-muted-foreground text-center mt-2">
          Maj+Entrée pour nouvelle ligne
        </p>
      </div>
    </div>
  )
}
