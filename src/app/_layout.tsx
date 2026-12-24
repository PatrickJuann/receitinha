import { Caprasimo_400Regular } from '@expo-google-fonts/caprasimo'
import { Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold } from '@expo-google-fonts/figtree'
import { Kalam_400Regular, Kalam_700Bold } from '@expo-google-fonts/kalam'
import { useFonts } from 'expo-font'
import { Stack } from 'expo-router'
import * as SplashScreen from 'expo-splash-screen'
import { StatusBar } from 'expo-status-bar'
import { useEffect } from 'react'
import { SafeAreaProvider } from 'react-native-safe-area-context'
import { LojaProvider, useLoja } from '../dados/loja'
import { Avisos } from '../ui/kit'

SplashScreen.preventAutoHideAsync().catch(() => {})

const Rotas = () => {
  const { modo } = useLoja(), dentro = modo === 'demo' || modo === 'conta'
  useEffect(() => { if (modo !== 'abrindo') SplashScreen.hideAsync().catch(() => {}) }, [modo])
  if (modo === 'abrindo') return null
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#fff' } }}>
      <Stack.Protected guard={!dentro}><Stack.Screen name="entrar" /></Stack.Protected>
      <Stack.Protected guard={dentro}>
        <Stack.Screen name="(abas)" />
        {['receita/[id]', 'cozinhar/[id]', 'arvore/[id]', 'compartilhar/[id]', 'editar', 'convite', 'panela', 'pedidos', 'encontro/[id]', 'impresso', 'perfil', 'pessoa/[id]', 'feito/[id]', 'mandar/[id]', 'descobrir'].map(n => <Stack.Screen key={n} name={n} />)}
        {['nova', 'encontro/novo', 'mostrar', 'grupo'].map(n => <Stack.Screen key={n} name={n} options={{ presentation: 'modal' }} />)}
      </Stack.Protected>
    </Stack>
  )
}
export default function Raiz() {
  const [pronto, erro] = useFonts({ Caprasimo_400Regular, Figtree_400Regular, Figtree_500Medium, Figtree_600SemiBold, Figtree_700Bold, Figtree_800ExtraBold, Kalam_400Regular, Kalam_700Bold })
  if (!pronto && !erro) return null
  return <SafeAreaProvider><LojaProvider><StatusBar style="auto" /><Rotas /><Avisos /></LojaProvider></SafeAreaProvider>
}
