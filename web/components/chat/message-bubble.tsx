import { cn } from "@/lib/utils"
import type { Message } from "@/lib/ollama"

interface Props {
  message: Message
  streaming?: boolean
}

export function MessageBubble({ message, streaming }: Props) {
  const isUser = message.role === "user"

  return (
    <div className={cn("flex gap-2.5 mb-3", isUser && "flex-row-reverse")}>
      <div
        className={cn(
          "flex-none w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold mt-0.5 shrink-0",
          isUser
            ? "bg-primary text-primary-foreground"
            : "bg-muted text-muted-foreground border border-border"
        )}
      >
        {isUser ? "U" : "AI"}
      </div>

      <div
        className={cn(
          "max-w-[78%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
          isUser
            ? "bg-primary text-primary-foreground rounded-tr-sm"
            : "bg-muted text-foreground rounded-tl-sm"
        )}
      >
        {message.content ? (
          <>
            <span className="whitespace-pre-wrap">{message.content}</span>
            {streaming && (
              <span className="inline-block w-0.5 h-3.5 bg-current animate-pulse ml-0.5 align-middle" />
            )}
          </>
        ) : streaming ? (
          <span className="flex gap-1 items-center h-5">
            {[0, 150, 300].map((delay) => (
              <span
                key={delay}
                className="w-1.5 h-1.5 rounded-full bg-current animate-bounce"
                style={{ animationDelay: `${delay}ms` }}
              />
            ))}
          </span>
        ) : null}
      </div>
    </div>
  )
}
