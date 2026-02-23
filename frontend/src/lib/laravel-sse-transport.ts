import { ChatTransport, UIMessage, UIMessageChunk } from "ai";

interface SendMessagesOptions {
  trigger: "submit-message" | "regenerate-message";
  messages: UIMessage[];
  abortSignal: AbortSignal;
  metadata?: unknown;
}

/**
 * Custom transport for Laravel SSE stream format:
 * event: text_delta
 * data: {"id":"...","timestamp":...,"delta":"...","message_id":"..."}
 */
export class LaravelSSETransport implements ChatTransport<UIMessage> {
  private api: string;
  private headers?: Record<string, string>;

  constructor({ api, headers }: { api: string; headers?: Record<string, string> }) {
    this.api = api;
    this.headers = headers;
  }

  async sendMessages({ messages, abortSignal }: SendMessagesOptions): Promise<ReadableStream<UIMessageChunk>> {
    const response = await fetch(this.api, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "text/event-stream",
        ...this.headers,
      },
      body: JSON.stringify({
        messages: messages.map((m) => ({
          role: m.role,
          content: m.parts
            ?.filter((p) => p.type === "text")
            .map((p) => p.text)
            .join("") ?? "",
        })),
      }),
      signal: abortSignal,
    });

    if (!response.ok || !response.body) {
      throw new Error(`API error: ${response.status} ${response.statusText}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    return new ReadableStream<UIMessageChunk>({
      async pull(controller) {
        let buffer = "";
        let started = false;

        while (true) {
          const { done, value } = await reader.read();

          if (done) {
            if (buffer.trim()) {
              const delta = extractDelta(buffer);
              if (delta) {
                if (!started) {
                  controller.enqueue({ type: "text-start", id: "0" });
                  started = true;
                }
                controller.enqueue({ type: "text-delta", delta, id: "0" });
              }
            }
            if (started) {
              controller.enqueue({ type: "text-end", id: "0" });
            }
            controller.enqueue({ type: "finish", finishReason: "stop" });
            controller.close();
            return;
          }

          buffer += decoder.decode(value, { stream: true });

          const blocks = buffer.split("\n\n");
          buffer = blocks.pop() ?? "";

          for (const block of blocks) {
            const delta = extractDelta(block);
            if (delta) {
              if (!started) {
                controller.enqueue({ type: "text-start", id: "0" });
                started = true;
              }
              controller.enqueue({ type: "text-delta", delta, id: "0" });
            }
          }
        }
      },
      cancel() {
        reader.cancel();
      },
    });
  }

  async reconnectToStream(): Promise<ReadableStream<UIMessageChunk> | null> {
    return null;
  }
}

function extractDelta(block: string): string | null {
  const lines = block.split("\n");
  let isTextDelta = false;
  let dataLine: string | null = null;

  for (const line of lines) {
    if (line.startsWith("event:") && line.replace("event:", "").trim() === "text_delta") {
      isTextDelta = true;
    }
    if (line.startsWith("data:")) {
      dataLine = line.slice(5).trim();
    }
  }

  if (isTextDelta && dataLine) {
    try {
      const parsed = JSON.parse(dataLine);
      return parsed.delta ?? null;
    } catch {
      return null;
    }
  }

  return null;
}
