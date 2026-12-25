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
