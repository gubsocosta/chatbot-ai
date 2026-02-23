import { Bot, User } from "lucide-react";
import type { UIMessage } from "ai";

interface ChatMessageProps {
  message: UIMessage;
}

const ChatMessage = ({ message }: ChatMessageProps) => {
  const isUser = message.role === "user";

  const textContent = message.parts
    ?.filter((p) => p.type === "text")
    .map((p) => p.text)
    .join("") ?? "";

  return (
    <div className="animate-message-in px-4 py-6 md:px-0">
      <div className="mx-auto flex max-w-3xl gap-4">
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
            isUser ? "bg-secondary" : "bg-primary/10"
          }`}
        >
          {isUser ? (
            <User className="h-4 w-4 text-secondary-foreground" />
          ) : (
            <Bot className="h-4 w-4 text-primary" />
          )}
        </div>
        <div className="flex-1 space-y-2 overflow-hidden">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {isUser ? "Você" : "Assistente"}
          </p>
          <div
            className={`max-w-none text-sm leading-relaxed ${
              isUser ? "text-chat-user-foreground" : "text-chat-assistant-foreground"
            }`}
          >
            {textContent.split("\n").map((line, i) => (
              <p key={i} className={line === "" ? "h-4" : ""}>
                {line}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;
