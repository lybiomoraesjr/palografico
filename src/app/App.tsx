import { Box, Container, MantineProvider, Text, Title } from '@mantine/core'
import { SessionPage } from '../features/session/SessionPage'
import { theme } from './theme'

export function App() {
  return (
    <MantineProvider theme={theme} forceColorScheme="light">
      <Box bg="#5aa9e6" mih="100vh" py={{ base: 'md', sm: 40 }}>
        <Container size="md">
          <Box bg="#b5cc2e" px="xl" py="md" mb="md" style={{ borderRadius: 4 }}>
            <Title order={2} c="#e8590c" ff="'Bree Serif', Georgia, serif">
              Treino Palográfico
            </Title>
            <Text c="dark.6">Sinal sonoro sem cronômetro na tela</Text>
          </Box>
          <Box bg="white" p={{ base: 'sm', sm: 'xl' }} style={{ borderRadius: 4 }}>
            <SessionPage />
          </Box>
        </Container>
      </Box>
    </MantineProvider>
  )
}
