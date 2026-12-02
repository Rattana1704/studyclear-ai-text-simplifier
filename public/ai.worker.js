const MODEL_ID = "Xenova/LaMini-Flan-T5-248M";
const MAX_CHUNK_CHARACTERS = 1_600;

function send(message) {
  self.postMessage(message);
}

async function createGenerator(id) {
  let lastReportedProgress = -1;
  const { env, pipeline } = await import("./vendor/transformers.min.js");

  env.allowLocalModels = false;
  env.useBrowserCache = true;

  return pipeline("text2text-generation", MODEL_ID, {
    dtype: "q4",
    progress_callback: (progress) => {
      if (progress.status === "progress_total") {
        const roundedProgress = Math.round(progress.progress);
        if (roundedProgress === lastReportedProgress) return;
        lastReportedProgress = roundedProgress;
        send({
          id,
          type: "status",
          message: "Downloading the open-source AI model",
          progress: roundedProgress,
        });
      } else if (progress.status === "ready") {
        send({ id, type: "status", message: "AI model ready" });
      }
    },
  });
}

let generatorPromise = null;

function getGenerator(id) {
  if (!generatorPromise) {
    send({ id, type: "status", message: "Loading the open-source AI model" });
    generatorPromise = createGenerator(id).catch((error) => {
      generatorPromise = null;
      throw error;
    });
  } else {
    send({ id, type: "status", message: "Using the downloaded AI model" });
  }
  return generatorPromise;
}

function splitLongPart(part) {
  const words = part.split(/\s+/).filter(Boolean);
  const pieces = [];
  let current = "";

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length > MAX_CHUNK_CHARACTERS && current) {
      pieces.push(current);
      current = word;
    } else {
      current = candidate;
    }
  }

  if (current) pieces.push(current);
  return pieces;
}

function splitIntoChunks(text) {
  const parts = text
    .replace(/\r\n?/g, "\n")
    .split(/(?<=[.!?])\s+|\n+/)
    .map((part) => part.trim())
    .filter(Boolean)
    .flatMap(splitLongPart);

  const chunks = [];
  let current = "";

  for (const part of parts) {
    const candidate = current ? `${current} ${part}` : part;
    if (candidate.length > MAX_CHUNK_CHARACTERS && current) {
      chunks.push(current);
      current = part;
    } else {
      current = candidate;
    }
  }

  if (current) chunks.push(current);
  return chunks;
}

function promptFor(mode, text) {
  return mode === "summarize"
    ? `Write a one-sentence summary of this study text using only the most important facts:\n\n${text}`
    : `Explain this study text to a 10-year-old using short, simple sentences. Use only facts from the text:\n\n${text}`;
}

async function generateText(generator, mode, text) {
  const output = await generator(promptFor(mode, text), {
    max_new_tokens: mode === "summarize" ? 100 : 220,
    do_sample: false,
    num_beams: 3,
    no_repeat_ngram_size: 3,
    repetition_penalty: 1.12,
  });

  return output[0]?.generated_text?.trim() ?? "";
}

self.addEventListener("message", async (event) => {
  const { id, mode, text } = event.data;

  try {
    const generator = await getGenerator(id);
    const chunks = splitIntoChunks(text);
    const generated = [];

    for (let index = 0; index < chunks.length; index += 1) {
      send({
        id,
        type: "status",
        message:
          chunks.length === 1
            ? "Generating with LaMini-FLAN-T5"
            : `Generating section ${index + 1} of ${chunks.length}`,
      });
      const result = await generateText(generator, mode, chunks[index]);
      if (result) generated.push(result);
    }

    let result = generated.join(mode === "summarize" ? " " : "\n\n");

    if (
      mode === "summarize" &&
      generated.length > 1 &&
      result.length <= MAX_CHUNK_CHARACTERS
    ) {
      send({ id, type: "status", message: "Combining the key points" });
      result = (await generateText(generator, mode, result)) || result;
    }

    if (!result) throw new Error("The model returned an empty result.");
    send({ id, type: "result", result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown model error";
    send({
      id,
      type: "error",
      error: `The local AI model could not start. Check your internet connection and try again. (${message})`,
    });
  }
});

send({ type: "ready" });
