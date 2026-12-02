import { NextResponse } from "next/server";
import { simplifyText, summarizeText } from "../../../lib/text-tools";

const MAX_INPUT_LENGTH = 12_000;

export async function POST(request: Request) {
  let body: { text?: unknown; mode?: unknown };
  try {
    body = (await request.json()) as { text?: unknown; mode?: unknown };
  } catch {
    return NextResponse.json({ error: "The request could not be read." }, { status: 400 });
  }

  const text = typeof body.text === "string" ? body.text.trim() : "";
  if (!text) return NextResponse.json({ error: "Paste some text before you continue." }, { status: 400 });
  if (text.length > MAX_INPUT_LENGTH) {
    return NextResponse.json({ error: "The text is too long. Use no more than 12,000 characters." }, { status: 400 });
  }

  const result = body.mode === "summarize" ? summarizeText(text) : simplifyText(text);
  return NextResponse.json({ result });
}
