const getVoice = (): SpeechSynthesisVoice | null => {
  const voices = window.speechSynthesis.getVoices();
  return (
    voices.find(v => v.name.includes("Google UK English Male")) ||
    voices.find(v => v.lang === "en-GB") ||
    voices.find(v => v.lang.startsWith("en")) ||
    null
  );
};

export const speak = (text: string) => {
  window.speechSynthesis.cancel();
  const utter = new SpeechSynthesisUtterance(text);
  utter.rate = 0.88;
  utter.pitch = 0.55;
  utter.volume = 1;
  const voice = getVoice();
  if (voice) utter.voice = voice;
  // Voices may not be loaded yet — retry once
  if (!voice && window.speechSynthesis.getVoices().length === 0) {
    window.speechSynthesis.onvoiceschanged = () => {
      const v = getVoice();
      if (v) utter.voice = v;
      window.speechSynthesis.speak(utter);
    };
    return;
  }
  window.speechSynthesis.speak(utter);
};
