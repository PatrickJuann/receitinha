import { router } from 'expo-router'
import { View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Ic } from './arte'
import type { Icone } from './desenhos'
import { T, Toque } from './kit'
import { C } from './tema'

export const Abas = ({ atual }: { atual: string }) => {
  const m = useSafeAreaInsets()
  const aba = (k: string, t: string, ic: Icone, para: '/' | '/familia') => (
    <Toque papel="link" rotulo={t} ligado={atual === k} onPress={() => router.navigate(para)} style={{ flex: 1, alignItems: 'center', gap: 2, minHeight: 48, justifyContent: 'center' }}>
      <Ic n={ic} s={26} c={atual === k ? C.azul : C.apagado} /><T s={13} w={700} c={atual === k ? C.azul : C.apagado}>{t}</T>
    </Toque>
  )
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 28, paddingTop: 8, paddingBottom: Math.max(m.bottom, 12), backgroundColor: C.branco, borderTopWidth: 1, borderTopColor: C.linha }}>
      {aba('index', 'Meu livro', 'book', '/')}
      <Toque rotulo="Guardar nova receita" onPress={() => router.push('/nova')} style={{ width: 60, height: 60, borderRadius: 30, backgroundColor: C.vermelho, alignItems: 'center', justifyContent: 'center' }}><Ic n="plus" s={30} c="#fff" /></Toque>
      {aba('familia', 'Família', 'fam', '/familia')}
    </View>
  )
}
