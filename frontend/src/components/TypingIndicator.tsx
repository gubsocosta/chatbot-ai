import { Bot } from "lucide-react";

const TypingIndicator = () => (
  <div className="animate-message-in px-4 py-6 md:px-0">
    <div className="mx-auto flex max-w-3xl gap-4">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10">
        <Bot className="h-4 w-4 text-primary" />
      </div>
      <div className="flex items-center gap-1.5 pt-2">
        <span className="h-2 w-2 rounded-full bg-primary/60 animate-pulse-dot" style={{ animationDelay: "0s" }} />
        <span className="h-2 w-2 rounded-full bg-primary/60 animate-pulse-dot" style={{ animationDelay: "0.2s" }} />
        <span className="h-2 w-2 rounded-full bg-primary/60 animate-pulse-dot" style={{ animationDelay: "0.4s" }} />
      </div>
    </div>
  </div>
);

export default TypingIndicator;
