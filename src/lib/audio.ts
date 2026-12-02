/**
 * Beep via Web Audio and spoken words via the browser's speech synthesis (pt-BR).
 * Browsers (iOS especially) only allow sound after a user gesture, so call `unlock()`
 * inside the click handler that starts the session.
 */
let context: AudioContext | null = null

export function unlockAudio() {
  context ??= new AudioContext()
  void context.resume()
  if ('speechSynthesis' in window) {
    // An empty utterance spoken during the click unlocks speech for later, timer-driven calls.
    const warmup = new SpeechSynthesisUtterance('')
    warmup.volume = 0
    window.speechSynthesis.speak(warmup)
  }
}

export function beep(frequency = 880, durationMs = 350) {
  if (!context) return
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const now = context.currentTime
  oscillator.type = 'sine'
  oscillator.frequency.value = frequency
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.5, now + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationMs / 1000)
  oscillator.connect(gain).connect(context.destination)
  oscillator.start(now)
  oscillator.stop(now + durationMs / 1000 + 0.05)
}

function portugueseVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((v) => v.lang.replace('_', '-') === 'pt-BR') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('pt'))
  )
}

export function speechAvailable() {
  return 'speechSynthesis' in window
}

export function say(text: string) {
  if (!speechAvailable()) return
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'pt-BR'
  const voice = portugueseVoice()
  if (voice) utterance.voice = voice
  utterance.rate = 1
  window.speechSynthesis.cancel()
  window.speechSynthesis.speak(utterance)
}
