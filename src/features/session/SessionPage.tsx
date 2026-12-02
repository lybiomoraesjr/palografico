import { Badge, Button, Group, Paper, Stack, Switch, Text, Title } from '@mantine/core'
import { useState } from 'react'
import { beep, say, speechAvailable, unlockAudio } from '../../lib/audio'
import { MODES, type Mode } from '../../lib/schedule'
import { useSession } from './useSession'
import classes from './SessionPage.module.css'

const MODE_ORDER: Mode[] = ['practice', 'real']

export function SessionPage() {
  const { status, mode, flash, start, stop } = useSession()
  const [voice, setVoice] = useState(speechAvailable())

  function testSound() {
    unlockAudio()
    if (voice && speechAvailable()) say('Sinal')
    else beep()
  }

  return (
    <Paper className={classes.board} data-flash={flash ?? undefined} p={{ base: 'lg', sm: 48 }}>
      {status === 'idle' && (
        <Stack gap="lg">
          <Title className={classes.title} ta="center">
            Palográfico
          </Title>
          <Text className={classes.serif} fz={{ base: 20, sm: 26 }} fw={700}>
            Prepare papel e lápis. Ao ouvir o sinal, faça um traço e continue.
          </Text>
          <Text className={classes.serif} fz={{ base: 18, sm: 22 }}>
            Nenhum cronômetro é mostrado, igual ao exame.
          </Text>

          <Group justify="center" gap="xl" mt="md">
            {MODE_ORDER.map((m) => (
              <Stack key={m} gap={6} align="center">
                <Button
                  className={classes.startButton}
                  size="xl"
                  variant="white"
                  onClick={() => start(m, { voice })}
                >
                  {MODES[m].label}
                </Button>
                <Text size="sm" fw={600}>
                  {MODES[m].description}
                </Text>
              </Stack>
            ))}
          </Group>

          <Group justify="space-between" mt="lg">
            <Switch
              label='Voz dizendo "sinal" (desligada: bipe)'
              checked={voice}
              disabled={!speechAvailable()}
              onChange={(e) => setVoice(e.currentTarget.checked)}
              color="dark"
              fw={600}
            />
            <Button variant="white" color="teal" onClick={testSound}>
              Testar som
            </Button>
          </Group>
        </Stack>
      )}

      {status === 'running' && (
        <Stack gap="xl" align="center" justify="center" mih={360}>
          <Badge size="lg" color="dark" variant="light">
            {MODES[mode].label}
          </Badge>
          <Title className={classes.title} ta="center">
            {flash === 'signal' ? 'Sinal!' : 'Em andamento'}
          </Title>
          <Text className={classes.serif} fz={22} ta="center">
            Continue fazendo os traços.
          </Text>
          <Button variant="subtle" color="dark" onClick={stop} mt="xl">
            Interromper
          </Button>
        </Stack>
      )}

      {status === 'finished' && (
        <Stack gap="xl" align="center" justify="center" mih={360}>
          <Title className={classes.title} ta="center">
            Pare!
          </Title>
          <Text className={classes.serif} fz={22} ta="center">
            Tempo encerrado. Solte o lápis.
          </Text>
          <Button className={classes.startButton} size="xl" variant="white" onClick={stop}>
            Voltar ao início
          </Button>
        </Stack>
      )}
    </Paper>
  )
}
