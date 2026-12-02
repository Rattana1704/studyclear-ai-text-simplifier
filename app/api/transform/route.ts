import { NextResponse } from "next/server";

type TransformMode = "simplify" | "summarize";
const MAX_INPUT_LENGTH = 12_000;

function extractText(payload: unknown): string {
  if (!payload || typeof payload !== "object") return "";
  const response = payload as { output_text?: string; output?: Array<{ content?: Array<{ type?: string; text?: string }> }> };
  if (typeof response.output_text === "string") return response.output_text.trim();
  return (response.output ?? [])
    .flatMap((item) => item.content ?? [])
    .filter((content) => content.type === "output_text" && typeof content.text === "string")
    .map((content) => content.text?.trim() ?? "")
    .filter(Boolean)
    .join("\n\n");
}

export async function POST(request: Request) {
  let body: { text?: unknown; mode?: unknown };
  try {
    body = (await request.json()) as { text?: unknown; mode?: unknown };
  } catch {
    return NextResponse.json({ error: "The request could not be read." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const mode: TransformMode = body.mode === "summarize" ? "summarize" : "simplify";
  if (!text) return NextResponse.json({ error: "Paste some text before you continue." }, { status: 400 });
  if (text.length > MAX_INPUT_LENGTH) return NextResponse.json({ error: "The text is too long. Use no more than 12,000 characters." }, { status: 400 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "The AI service has not been configured yet. Add the server API key and try again." }, { status: 503 });
  }

  const instructions = mode === "simplify"
    ? "Rewrite the text in clear, simple English for a student. Keep all important facts and briefly explain difficult terms when needed. Use short paragraphs. Respond only with the simplified text."
    : "Summarize the text in clear English. Include only the main ideas and most important facts. Make the response significantly shorter than the original. Use short paragraphs or bullet points when that improves clarity. Respond only with the summary.";

  try {
    const response = await fetch("https://api.openai.com/v1/responses", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || "gpt-5.4-mini",
        instructions,
        input: text,
        max_output_tokens: 1200,
        store: false,
      }),
    });

    if (!response.ok) {
      console.error("OpenAI request failed", response.status);
      return NextResponse.json({ error: "The AI service is not responding right now. Please try again in a moment." }, { status: 502 });
    }

    const result = extractText(await response.json());
    if (!result) return NextResponse.json({ error: "The AI service returned no response. Please try again." }, { status: 502 });
    return NextResponse.json({ result });
  } catch (error) {
    console.error("OpenAI request error", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "The AI service is not responding right now. Please try again in a moment." }, { status: 502 });
  }
}
