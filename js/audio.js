let currentAudio = null;
let sequenceToken = 0;

function pickEnglishVoice() {
  if (!window.speechSynthesis) return null;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  return (
    voices.find((v) => /en-US/i.test(v.lang) && /natural|google|aria|jenny|samantha/i.test(v.name)) ||
    voices.find((v) => /^en-US$/i.test(v.lang)) ||
    voices.find((v) => /^en/i.test(v.lang)) ||
    null
  );
}

export function stopSpeaking() {
  sequenceToken += 1;
  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
    } catch {}
    currentAudio = null;
  }
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
}

export function speak(text, audioUrl = "", { rate = 0.94, onEnd } = {}) {
  stopSpeaking();
  const cleanText = String(text || "").trim();
  if (!cleanText && !audioUrl) {
    onEnd?.();
    return;
  }

  if (audioUrl) {
    const audio = new Audio(audioUrl);
    currentAudio = audio;
    audio.onended = () => {
      if (currentAudio === audio) currentAudio = null;
      onEnd?.();
    };
    audio.onerror = () => {
      if (currentAudio === audio) currentAudio = null;
      speakWithTts(cleanText, rate, onEnd);
    };
    audio.play().catch(() => {
      if (currentAudio === audio) currentAudio = null;
      speakWithTts(cleanText, rate, onEnd);
    });
    return;
  }

  speakWithTts(cleanText, rate, onEnd);
}

function speakWithTts(text, rate, onEnd) {
  if (!window.speechSynthesis || !text) {
    onEnd?.();
    return;
  }
  const utter = new SpeechSynthesisUtterance(text);
  const voice = pickEnglishVoice();
  if (voice) utter.voice = voice;
  utter.lang = voice?.lang || "en-US";
  utter.rate = rate;
  utter.onend = () => onEnd?.();
  utter.onerror = () => onEnd?.();
  window.speechSynthesis.speak(utter);
}

export function speakLines(lines, onLineChange) {
  stopSpeaking();
  const token = ++sequenceToken;
  let index = 0;

  function playNext() {
    if (token !== sequenceToken) return;
    if (index >= lines.length) {
      onLineChange?.(-1);
      return;
    }
    onLineChange?.(index);
    const text = lines[index];
    index += 1;
    if (!window.speechSynthesis) {
      onLineChange?.(-1);
      return;
    }
    const utter = new SpeechSynthesisUtterance(text);
    const voice = pickEnglishVoice();
    if (voice) utter.voice = voice;
    utter.lang = voice?.lang || "en-US";
    utter.rate = 0.94;
    utter.onend = () => {
      if (token === sequenceToken) setTimeout(playNext, 320);
    };
    utter.onerror = () => {
      if (token === sequenceToken) onLineChange?.(-1);
    };
    window.speechSynthesis.speak(utter);
  }

  playNext();
}

export function listenAndCompare(target, onUpdate) {
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) {
    onUpdate({
      status: "unsupported",
      message: "Your browser does not support speech recognition. Try Chrome or Edge, or practice by listening and repeating.",
    });
    return;
  }

  stopSpeaking();
  const rec = new Recognition();
  rec.lang = "en-US";
  rec.interimResults = false;
  rec.maxAlternatives = 1;

  onUpdate({ status: "listening", message: "Listening... speak clearly into your microphone." });

  rec.onresult = (event) => {
    const said = event.results?.[0]?.[0]?.transcript || "";
    const norm = (s) =>
      String(s || "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, "")
        .trim()
        .split(/\s+/)
        .filter(Boolean);

    const targetWords = norm(target);
    const saidWords = norm(said);
    const saidSet = new Set(saidWords);
    const matches = targetWords.filter((w) => saidSet.has(w)).length;
    const score = targetWords.length ? Math.round((matches / targetWords.length) * 100) : 0;
    const ok = score >= 65;

    onUpdate({
      status: ok ? "ok" : "retry",
      ok,
      score,
      said,
      message: ok
        ? `Great (${score}% match): "${said}"`
        : `You said: "${said}" (${score}% match). Target: "${target}"`,
    });
  };

  rec.onerror = (event) => {
    const reason =
      event.error === "not-allowed"
        ? "Microphone permission was denied. Allow mic access in your browser settings."
        : "Could not hear clearly. Try again closer to the microphone.";
    onUpdate({ status: "error", message: reason });
  };

  try {
    rec.start();
  } catch {
    onUpdate({ status: "error", message: "Microphone could not start. Please try again." });
  }
}
