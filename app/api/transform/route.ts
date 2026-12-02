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
    return NextResponse.json({ error: "Förfrågan kunde inte läsas." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  const mode: TransformMode = body.mode === "summarize" ? "summarize" : "simplify";
  if (!text) return NextResponse.json({ error: "Klistra in en text innan du fortsätter." }, { status: 400 });
  if (text.length > MAX_INPUT_LENGTH) return NextResponse.json({ error: "Texten är för lång. Använd högst 12 000 tecken." }, { status: 400 });

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "AI-tjänsten är inte konfigurerad ännu. Lägg till serverns API-nyckel och försök igen." }, { status: 503 });
  }

  const instructions = mode === "simplify"
    ? "Skriv om texten på tydlig, enkel svenska för en elev. Behåll alla viktiga fakta och förklara svåra ord kort när det behövs. Använd korta stycken. Svara endast med den förenklade texten."
    : "Sammanfatta texten på tydlig svenska. Ta bara med huvudidéerna och de viktigaste fakta. Gör svaret betydligt kortare än originalet. Använd korta stycken eller punktlista när det förbättrar tydligheten. Svara endast med sammanfattningen.";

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
      return NextResponse.json({ error: "AI-tjänsten svarar inte just nu. Försök igen om en stund." }, { status: 502 });
    }

    const result = extractText(await response.json());
    if (!result) return NextResponse.json({ error: "AI-tjänsten gav inget svar. Försök igen." }, { status: 502 });
    return NextResponse.json({ result });
  } catch (error) {
    console.error("OpenAI request error", error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: "AI-tjänsten svarar inte just nu. Försök igen om en stund." }, { status: 502 });
  }
}
