import { createServerFn } from "@tanstack/react-start";
import type { ChatMessage } from "./AiChatService";

export const requestAdvice = createServerFn({ method: "POST" })
  .validator((input: { context: string; messages: ChatMessage[] }) => {
    if (
      typeof input?.context !== "string" ||
      input.context.length > 100000 ||
      !Array.isArray(input.messages) ||
      !input.messages.length ||
      input.messages.length > 21 ||
      !input.messages.every(
        (m) =>
          m &&
          (m.role === "user" || m.role === "model") &&
          typeof m.text === "string" &&
          m.text.length <= 16000,
      )
    ) {
      throw new Error("Please send a shorter question.");
    }
    return input;
  })
  .handler(async ({ data }) => {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error("The AI advisor is unavailable until its API key is configured.");
    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        signal: AbortSignal.timeout(30000),
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: data.context }] },
          contents: data.messages.map(({ role, text }) => ({ role, parts: [{ text }] })),
        }),
      },
    );
    if (!response.ok) throw new Error("The AI advisor could not respond. Please try again.");
    const result = await response.json();
    const reply = result.candidates?.[0]?.content?.parts?.[0]?.text;
    return typeof reply === "string" ? reply : "I couldn't process that request right now.";
  });
