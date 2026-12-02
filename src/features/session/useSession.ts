import { useCallback, useEffect, useRef, useState } from 'react'
import { beep, say, speechAvailable, unlockAudio } from '../../lib/audio'
import { MODES, buildSchedule, type Mode, type ScheduledEvent } from '../../lib/schedule'

export type SessionStatus = 'idle' | 'running' | 'finished'

export type SessionOptions = { voice: boolean }

const TICK_MS = 100

/** Speaks the word; the beep is only a fallback when voice is off or unsupported. */
function announce(kind: ScheduledEvent['kind'], { voice }: SessionOptions) {
  if (voice && speechAvailable()) {
    say(kind === 'signal' ? 'Sinal' : 'Pare')
  } else if (kind === 'signal') {
    beep(880, 300)
  } else {
    beep(660, 700)
  }
}

/** Keeps the screen on while the session runs (supported browsers only). */
async function requestWakeLock(): Promise<WakeLockSentinel | null> {
  try {
    return (await navigator.wakeLock?.request('screen')) ?? null
  } catch {
    return null
  }
}

export function useSession() {
  const [status, setStatus] = useState<SessionStatus>('idle')
  const [mode, setMode] = useState<Mode>('practice')
  const [flash, setFlash] = useState<ScheduledEvent['kind'] | null>(null)

  const timerRef = useRef<number | null>(null)
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)

  const cleanup = useCallback(() => {
    if (timerRef.current !== null) window.clearInterval(timerRef.current)
    timerRef.current = null
    void wakeLockRef.current?.release()
    wakeLockRef.current = null
  }, [])

  useEffect(() => cleanup, [cleanup])

  const start = useCallback(
    (selected: Mode, options: SessionOptions) => {
      cleanup()
      unlockAudio()
      setMode(selected)
      setStatus('running')
      void requestWakeLock().then((lock) => (wakeLockRef.current = lock))

      // Compare against a monotonic clock on every tick instead of counting ticks,
      // so the signals never drift even if the browser delays the interval.
      const pending = buildSchedule(MODES[selected])
      const startedAt = performance.now()
      timerRef.current = window.setInterval(() => {
        const elapsed = performance.now() - startedAt
        while (pending.length > 0 && pending[0].atMs <= elapsed) {
          const event = pending.shift()!
          announce(event.kind, options)
          setFlash(event.kind)
          if (event.kind === 'signal') window.setTimeout(() => setFlash(null), 1500)
          if (event.kind === 'end') {
            cleanup()
            setStatus('finished')
          }
        }
      }, TICK_MS)
    },
    [cleanup],
  )

  const stop = useCallback(() => {
    cleanup()
    window.speechSynthesis?.cancel()
    setFlash(null)
    setStatus('idle')
  }, [cleanup])

  return { status, mode, flash, start, stop }
}
