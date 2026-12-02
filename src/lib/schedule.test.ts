import { describe, expect, it } from 'vitest'
import { MODES, buildSchedule } from './schedule'

describe('buildSchedule', () => {
  it('treino: 4 sinais a cada 30s e fim em 2min30', () => {
    expect(buildSchedule(MODES.practice)).toEqual([
      { atMs: 30_000, kind: 'signal' },
      { atMs: 60_000, kind: 'signal' },
      { atMs: 90_000, kind: 'signal' },
      { atMs: 120_000, kind: 'signal' },
      { atMs: 150_000, kind: 'end' },
    ])
  })

  it('real: 4 sinais a cada minuto e fim em 5min', () => {
    const schedule = buildSchedule(MODES.real)
    expect(schedule.map((e) => e.atMs)).toEqual([60_000, 120_000, 180_000, 240_000, 300_000])
    expect(schedule.at(-1)?.kind).toBe('end')
  })
})
