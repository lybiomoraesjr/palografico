export type Mode = 'practice' | 'real'

export type ModeConfig = {
  label: string
  description: string
  durationMs: number
  signalEveryMs: number
}

export const MODES: Record<Mode, ModeConfig> = {
  practice: {
    label: 'Treino',
    description: '2 minutos e meio, sinal a cada 30 segundos',
    durationMs: 150_000,
    signalEveryMs: 30_000,
  },
  real: {
    label: 'Exame real',
    description: '5 minutos, sinal a cada 1 minuto',
    durationMs: 300_000,
    signalEveryMs: 60_000,
  },
}

export type ScheduledEvent = { atMs: number; kind: 'signal' | 'end' }

/** Signals at every interval before the end, then a single 'end' event at the total duration. */
export function buildSchedule({ durationMs, signalEveryMs }: ModeConfig): ScheduledEvent[] {
  const events: ScheduledEvent[] = []
  for (let at = signalEveryMs; at < durationMs; at += signalEveryMs) {
    events.push({ atMs: at, kind: 'signal' })
  }
  events.push({ atMs: durationMs, kind: 'end' })
  return events
}
