export function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  const utterance = new SpeechSynthesisUtterance(text);
  const tamilRegex = /[\u0B80-\u0BFF]/;
  utterance.lang = tamilRegex.test(text) ? 'ta-IN' : 'en-US';
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}
