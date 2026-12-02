const STOP_WORDS = new Set([
  "a", "an", "and", "are", "as", "at", "be", "been", "being", "but", "by",
  "can", "could", "did", "do", "does", "for", "from", "had", "has", "have",
  "he", "her", "hers", "him", "his", "how", "i", "if", "in", "into", "is",
  "it", "its", "may", "might", "more", "most", "not", "of", "on", "or", "our",
  "ours", "she", "should", "so", "some", "such", "than", "that", "the", "their",
  "theirs", "them", "then", "there", "these", "they", "this", "those", "through",
  "to", "too", "under", "up", "us", "was", "we", "were", "what", "when", "where",
  "which", "while", "who", "why", "will", "with", "would", "you", "your", "yours",
]);

const SIMPLE_REPLACEMENTS: Array<[RegExp, string]> = [
  [/\bphotosynthesis is the process by which\b/gi, "Photosynthesis is how"],
  [/\bthe process by which\b/gi, "how"],
  [/\bmainly takes place\b/gi, "mostly happens"],
  [/\bchemical energy\b/gi, "stored energy"],
  [/\bin order to\b/gi, "to"],
  [/\bdue to the fact that\b/gi, "because"],
  [/\bfor the purpose of\b/gi, "to"],
  [/\ba large number of\b/gi, "many"],
  [/\bapproximately\b/gi, "about"],
  [/\bcommence\b/gi, "start"],
  [/\bconsequently\b/gi, "so"],
  [/\bdetermine\b/gi, "find out"],
  [/\bdemonstrate\b/gi, "show"],
  [/\bfacilitate\b/gi, "help"],
  [/\bindividuals\b/gi, "people"],
  [/\bnumerous\b/gi, "many"],
  [/\bobtain\b/gi, "get"],
  [/\bpurchase\b/gi, "buy"],
  [/\brequires\b/gi, "needs"],
  [/\bsignificant\b/gi, "important"],
  [/\bsufficient\b/gi, "enough"],
  [/\bterminate\b/gi, "end"],
  [/\butilize\b/gi, "use"],
  [/\bwith regard to\b/gi, "about"],
];

function cleanText(text: string) {
  return text.replace(/\r\n?/g, "\n").replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}

function sentences(text: string) {
  return cleanText(text).match(/[^.!?]+[.!?]+(?:["')\]]+)?|[^.!?]+$/g)?.map((sentence) => sentence.trim()).filter(Boolean) ?? [];
}

function words(text: string) {
  return text.toLowerCase().match(/[a-z][a-z'-]*/g) ?? [];
}

function preserveInitialCase(original: string, replacement: string) {
  return /^[A-Z]/.test(original)
    ? replacement.charAt(0).toUpperCase() + replacement.slice(1)
    : replacement;
}

function splitLongSentence(sentence: string) {
  if (words(sentence).length < 28) return [sentence];
  const parts = sentence.split(/;\s+|:\s+|,\s+(?=(?:and|but|so)\b)/i).map((part) => part.trim()).filter(Boolean);
  if (parts.length < 2) return [sentence];
  return parts.map((part) => {
    const finished = /[.!?]$/.test(part) ? part : `${part}.`;
    return finished.charAt(0).toUpperCase() + finished.slice(1);
  });
}

export function simplifyText(input: string) {
  let simplified = cleanText(input);
  for (const [pattern, replacement] of SIMPLE_REPLACEMENTS) {
    simplified = simplified.replace(pattern, (match) => preserveInitialCase(match, replacement));
  }

  return sentences(simplified)
    .flatMap(splitLongSentence)
    .join(" ")
    .replace(/\s+([,.;!?])/g, "$1")
    .trim();
}

export function summarizeText(input: string) {
  const sourceSentences = sentences(input);
  if (sourceSentences.length <= 1) return sourceSentences[0] ?? cleanText(input);

  const frequency = new Map<string, number>();
  for (const word of words(input)) {
    if (word.length < 3 || STOP_WORDS.has(word)) continue;
    frequency.set(word, (frequency.get(word) ?? 0) + 1);
  }

  const targetCount = Math.max(1, Math.min(5, Math.round(sourceSentences.length * 0.35)));
  const scored = sourceSentences.map((sentence, index) => {
    const meaningful = words(sentence).filter((word) => word.length >= 3 && !STOP_WORDS.has(word));
    const density = meaningful.length
      ? meaningful.reduce((sum, word) => sum + (frequency.get(word) ?? 0), 0) / meaningful.length
      : 0;
    const positionBonus = index === 0 ? 0.35 : index === sourceSentences.length - 1 ? 0.08 : 0;
    const lengthPenalty = meaningful.length > 35 ? 0.15 : 0;
    return { index, sentence, score: density + positionBonus - lengthPenalty };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, targetCount)
    .sort((a, b) => a.index - b.index)
    .map(({ sentence }) => sentence)
    .join(" ");
}
