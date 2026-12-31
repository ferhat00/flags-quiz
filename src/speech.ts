// The browser's own voice, so a question can be read with no network service.
export function speak(text: string, enabled: boolean): void {
  if (!enabled || typeof window === "undefined" || !window.speechSynthesis) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en";
    utterance.rate = 0.92;
    window.speechSynthesis.speak(utterance);
  } catch {
    // A missing voice must not block the next flag.
  }
}

export function questionSpeech(names: readonly string[]): string {
  return `Which country is this? ${names.join(". ")}.`;
}

export function feedbackSpeech(correct: boolean, name: string): string {
  return correct ? `Yes! ${name}.` : `Not this time. It is ${name}.`;
}

// The read step never says the word: reading it alone is the skill it checks.
export function phonicsSpeech(kind: "first" | "gap" | "build" | "read", word: string): string {
  if (kind === "first") return `${word}. What sound does ${word} start with?`;
  if (kind === "gap") return `${word}. Which sound is missing?`;
  if (kind === "build") return `${word}. Build the word.`;
  return "Read the word. Which picture is it?";
}

export function footballSpeech(kind: "badge" | "shirt" | "find", club: string, names: readonly string[]): string {
  if (kind === "find") return `Which shirt does ${club} wear?`;
  const question = kind === "badge" ? "Which club has this badge?" : "Which club wears this shirt?";
  return `${question} ${names.join(". ")}.`;
}
