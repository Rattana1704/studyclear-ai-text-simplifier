"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { BookOpenText, Check, Clipboard, Cloud, Cpu, LoaderCircle, LockKeyhole, Sparkles, WandSparkles } from "lucide-react";

type Mode = "simplify" | "summarize";

type WorkerResponse =
  | { type: "ready" }
  | { id: string; type: "status"; message: string; progress?: number }
  | { id: string; type: "result"; result: string }
  | { id: string; type: "error"; error: string };

const EXAMPLE_TEXT =
  "Photosynthesis is the process by which plants convert light energy into chemical energy.";

export default function Home() {
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("simplify");
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState("Starting the AI model");
  const [modelProgress, setModelProgress] = useState<number | null>(null);
  const [workerReady, setWorkerReady] = useState(false);
  const workerRef = useRef<Worker | null>(null);
  const requestIdRef = useRef<string | null>(null);

  const wordCount = useMemo(
    () => (text.trim() ? text.trim().split(/\s+/).length : 0),
    [text],
  );

  useEffect(() => {
    const worker = new Worker("/ai.worker.js", { type: "module" });
    workerRef.current = worker;

    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const message = event.data;
      if (message.type === "ready") {
        setWorkerReady(true);
        return;
      }
      if (message.id !== requestIdRef.current) return;

      if (message.type === "status") {
        setLoadingMessage(message.message);
        setModelProgress(typeof message.progress === "number" ? message.progress : null);
      } else if (message.type === "result") {
        setResult(message.result);
        setLoading(false);
        setModelProgress(null);
      } else {
        setError(message.error);
        setLoading(false);
        setModelProgress(null);
      }
    };

    worker.onerror = (event) => {
      setError(
        `The local AI model could not start. Reload the page and try again. (${event.message || "Worker startup error"})`,
      );
      setLoading(false);
      setModelProgress(null);
    };

    return () => {
      worker.terminate();
      workerRef.current = null;
      setWorkerReady(false);
    };
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setCopied(false);

    if (!text.trim()) {
      setResult("");
      setError("Paste some text before you continue.");
      return;
    }

    if (!workerRef.current || !workerReady) {
      setError("The local AI model is still starting. Please try again in a moment.");
      return;
    }

    const requestId = crypto.randomUUID();
    requestIdRef.current = requestId;
    setLoading(true);
    setLoadingMessage("Starting the AI model");
    setModelProgress(null);
    setResult("");
    workerRef.current.postMessage({ id: requestId, text: text.trim(), mode });
  }

  async function copyResult() {
    await navigator.clipboard.writeText(result);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[var(--paper)] text-[var(--ink)]">
      <div className="soft-grid" aria-hidden="true" />
      <header className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between px-5 py-5 sm:px-8 sm:py-7">
        <a className="flex items-center gap-3" href="#top" aria-label="StudyClear, home">
          <span className="grid size-10 place-items-center rounded-xl bg-[var(--navy)] text-white shadow-[0_8px_24px_rgba(27,46,74,.18)]">
            <BookOpenText size={21} strokeWidth={2.2} />
          </span>
          <span className="font-display text-xl font-bold tracking-[-0.03em]">
            Study<span className="text-[var(--coral)]">Clear</span>
          </span>
        </a>
        <span className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1.5 text-sm font-medium text-[var(--muted-ink)] backdrop-blur">
          Open-source AI · no API key
        </span>
      </header>

      <section id="top" className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-16 pt-6 sm:px-8 sm:pb-24 sm:pt-12">
        <div className="mx-auto mb-9 max-w-3xl text-center sm:mb-12">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-[var(--mint)] px-3.5 py-2 text-sm font-semibold text-[var(--navy)]">
            <Sparkles size={16} aria-hidden="true" />
            Generative AI · no account needed
          </div>
          <h1 className="font-display text-[clamp(2.6rem,7vw,5.25rem)] font-bold leading-[0.98] tracking-[-0.055em] text-[var(--navy)]">
            Understand more.<br />
            <span className="text-[var(--coral)]">Study smarter.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-[var(--muted-ink)] sm:text-xl">
            Paste in a difficult text and let an open-source generative AI model rewrite it in simpler language or create a short summary.
          </p>
        </div>

        <div className="mx-auto mb-5 grid max-w-5xl gap-3 sm:grid-cols-3">
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 text-sm text-[var(--muted-ink)]"><Cpu size={18} className="text-[var(--coral)]" /><span><strong className="block text-[var(--navy)]">Real generative AI</strong>LaMini-FLAN-T5 creates new text</span></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 text-sm text-[var(--muted-ink)]"><LockKeyhole size={18} className="text-[var(--coral)]" /><span><strong className="block text-[var(--navy)]">Private by design</strong>Your text stays in the browser</span></div>
          <div className="flex items-center gap-3 rounded-2xl border border-[var(--line)] bg-white/70 px-4 py-3 text-sm text-[var(--muted-ink)]"><Cloud size={18} className="text-[var(--coral)]" /><span><strong className="block text-[var(--navy)]">Hosted on AWS</strong>Europe (Stockholm) · eu-north-1</span></div>
        </div>

        <div className="mx-auto grid max-w-5xl gap-5 lg:grid-cols-[1.05fr_.95fr]">
          <form onSubmit={handleSubmit} className="panel p-5 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <p className="eyebrow">Step 1</p>
                <h2 className="font-display text-2xl font-bold tracking-[-0.035em] text-[var(--navy)]">Your text</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setText(EXAMPLE_TEXT);
                  setError("");
                }}
                className="text-sm font-semibold text-[var(--coral)] underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--coral)]"
              >
                Try an example
              </button>
            </div>

            <label htmlFor="study-text" className="sr-only">Text to simplify or summarize</label>
            <textarea
              id="study-text"
              value={text}
              onChange={(event) => {
                setText(event.target.value);
                if (error) setError("");
              }}
              maxLength={6000}
              placeholder="Paste your study text here …"
              className="min-h-64 w-full resize-y rounded-2xl border border-[var(--line)] bg-[var(--paper)] px-4 py-4 text-base leading-7 text-[var(--ink)] outline-none transition placeholder:text-[#94989e] focus:border-[var(--navy)] focus:ring-4 focus:ring-[rgba(27,46,74,.08)] sm:min-h-72"
              aria-describedby={error ? "form-error" : "text-meta"}
              aria-invalid={Boolean(error)}
            />
            <div id="text-meta" className="mt-2 flex justify-between text-sm text-[var(--muted-ink)]">
              <span>{wordCount} {wordCount === 1 ? "word" : "words"}</span>
              <span>{text.length.toLocaleString("en-US")} / 6,000 characters</span>
            </div>

            <fieldset className="mt-6">
              <legend className="eyebrow mb-3">Step 2 · Choose what the tool should do</legend>
              <div className="grid grid-cols-2 gap-3">
                <label className={`mode-card ${mode === "simplify" ? "mode-card-active" : ""}`}>
                  <input className="sr-only" type="radio" name="mode" value="simplify" checked={mode === "simplify"} onChange={() => setMode("simplify")} />
                  <WandSparkles size={20} aria-hidden="true" />
                  <span><strong>Simplify</strong><small>Easier language</small></span>
                </label>
                <label className={`mode-card ${mode === "summarize" ? "mode-card-active" : ""}`}>
                  <input className="sr-only" type="radio" name="mode" value="summarize" checked={mode === "summarize"} onChange={() => setMode("summarize")} />
                  <BookOpenText size={20} aria-hidden="true" />
                  <span><strong>Summarize</strong><small>The key points</small></span>
                </label>
              </div>
            </fieldset>

            {error && (
              <p id="form-error" role="alert" className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium leading-6 text-red-800">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading || !workerReady}
              className="mt-5 flex min-h-13 w-full items-center justify-center gap-2.5 rounded-2xl bg-[var(--navy)] px-5 py-3.5 text-base font-bold text-white shadow-[0_10px_26px_rgba(27,46,74,.2)] transition hover:-translate-y-0.5 hover:bg-[#243f64] disabled:cursor-wait disabled:opacity-70 disabled:hover:translate-y-0 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--navy)]"
            >
              {!workerReady ? <><LoaderCircle className="animate-spin" size={19} aria-hidden="true" />Loading AI runtime …</> : loading ? <><LoaderCircle className="animate-spin" size={19} aria-hidden="true" />Processing your text …</> : <><Sparkles size={19} aria-hidden="true" />{mode === "simplify" ? "Simplify the text" : "Summarize the text"}</>}
            </button>
          </form>

          <section className="panel flex min-h-[510px] flex-col overflow-hidden p-5 sm:p-7" aria-labelledby="result-heading">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow">Result</p>
                <h2 id="result-heading" className="font-display text-2xl font-bold tracking-[-0.035em] text-[var(--navy)]">
                  {mode === "simplify" ? "Simplified version" : "Short summary"}
                </h2>
              </div>
              {result && (
                <button type="button" onClick={copyResult} className="grid size-10 shrink-0 place-items-center rounded-xl border border-[var(--line)] bg-white text-[var(--navy)] transition hover:bg-[var(--mint)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--navy)]" aria-label={copied ? "Copied" : "Copy result"} title={copied ? "Copied" : "Copy"}>
                  {copied ? <Check size={18} /> : <Clipboard size={18} />}
                </button>
              )}
            </div>

            <div className="mt-5 flex flex-1 rounded-2xl border border-dashed border-[var(--line)] bg-[var(--paper)] p-5 sm:p-6">
              {loading ? (
                <div className="m-auto w-full max-w-sm" aria-live="polite">
                  <div className="mx-auto mb-5 grid size-14 place-items-center rounded-2xl bg-[var(--mint)] text-[var(--navy)]"><LoaderCircle className="animate-spin" size={25} /></div>
                  <p className="text-center font-display text-lg font-bold text-[var(--navy)]">{loadingMessage}</p>
                  {modelProgress !== null && (
                    <div className="mt-4" aria-label={`Model download ${modelProgress}% complete`}>
                      <div className="h-2 overflow-hidden rounded-full bg-[#e5e9e5]"><span className="block h-full rounded-full bg-[var(--coral)] transition-[width]" style={{ width: `${modelProgress}%` }} /></div>
                      <p className="mt-2 text-center text-xs text-[var(--muted-ink)]">{modelProgress}% · downloaded once, then cached by your browser</p>
                    </div>
                  )}
                  <div className="mt-6 space-y-3" aria-hidden="true"><span className="skeleton block h-3 w-full rounded-full" /><span className="skeleton block h-3 w-[92%] rounded-full" /><span className="skeleton block h-3 w-[76%] rounded-full" /></div>
                </div>
              ) : result ? (
                <div className="w-full" aria-live="polite">
                  <p className="whitespace-pre-wrap text-[1.05rem] leading-8 text-[var(--ink)]">{result}</p>
                  <div className="mt-7 flex items-center gap-2 border-t border-[var(--line)] pt-4 text-sm text-[var(--muted-ink)]"><Check size={16} className="text-emerald-700" aria-hidden="true" />Ready to use in your notes</div>
                </div>
              ) : (
                <div className="m-auto max-w-xs text-center text-[var(--muted-ink)]">
                  <div className="mx-auto mb-5 grid size-16 place-items-center rounded-2xl bg-[var(--mint)] text-[var(--navy)]"><WandSparkles size={28} strokeWidth={1.8} aria-hidden="true" /></div>
                  <p className="font-display text-xl font-bold text-[var(--navy)]">Your result will appear here</p>
                  <p className="mt-2 leading-7">Add some text, choose an option, and get a free result.</p>
                </div>
              )}
            </div>
            <p className="mt-4 text-center text-xs leading-5 text-[var(--muted-ink)]">Generated locally with the open-source LaMini-FLAN-T5 model. AI can make mistakes, so check important facts against the original.</p>
          </section>
        </div>
      </section>
      <footer className="relative z-10 mx-auto -mt-10 w-full max-w-6xl px-5 pb-10 text-center text-xs leading-5 text-[var(--muted-ink)] sm:px-8">
        Model: <a className="underline underline-offset-2 hover:text-[var(--navy)]" href="https://huggingface.co/Xenova/LaMini-Flan-T5-248M" target="_blank" rel="noreferrer">LaMini-FLAN-T5-248M</a> · CC BY-NC 4.0 · Non-commercial student project
      </footer>
    </main>
  );
}
