import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { Ic, Prato } from './arte'
import { nomesDosPratos, type Arte } from './desenhos'
import { Chip, T, Toque } from './kit'
import { C, fundos } from './tema'

const GRUPOS = [['salgado', 'Salgados'], ['bolo', 'Bolos'], ['torta', 'Tortas'], ['doce', 'Doces'], ['bebida', 'Bebidas']] as const
const CORES: Record<string, string> = { rosa: 'rosa', amarelo: 'amarelo', ceu: 'azul-claro', coral: 'coral', menta: 'verde-claro', lilas: 'lilás' }
// escolher o desenho e a cor da capa
export const EscolheCapa = ({ arte, cor, categoria, onArte, onCor }: { arte: string; cor: string; categoria: string; onArte: (a: Arte) => void; onCor: (c: string) => void }) => {
  const [grupo, setGrupo] = useState<string>(nomesDosPratos[arte as Arte]?.[1] ?? categoria)
  return (
    <View style={{ gap: 12 }}>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', justifyContent: 'space-between', maxWidth: 360 }}>{Object.entries(fundos).map(([k, h]) => <Toque key={k} papel="radio" rotulo={`Fundo ${CORES[k] ?? k}`} ligado={cor === k} onPress={() => onCor(k)} style={{ width: 46, height: 46, borderRadius: 23, backgroundColor: h, borderWidth: cor === k ? 3 : 0, borderColor: C.tinta, alignItems: 'center', justifyContent: 'center' }}>{cor === k ? <Ic n="check" s={20} /> : null}</Toque>)}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{GRUPOS.map(([k, t]) => <Chip key={k} t={t} on={grupo === k} onPress={() => setGrupo(k)} />)}</View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ paddingHorizontal: 20 }}>
        <View style={{ flexDirection: 'column', gap: 10 }}>{[0, 1].map(l => <View key={l} style={{ flexDirection: 'row', gap: 10 }}>{(Object.entries(nomesDosPratos) as [Arte, [string, string]][]).filter(([, [, g]]) => g === grupo).filter((_, i) => i % 2 === l).map(([k, [nome]]) => (
          <Toque key={k} papel="radio" rotulo={nome} ligado={arte === k} onPress={() => onArte(k)} style={{ width: 98, alignItems: 'center', gap: 4 }}>
            <View style={{ width: 98, height: 98, borderRadius: 18, backgroundColor: fundos[cor] ?? C.rosa, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: arte === k ? C.tinta : 'transparent' }}><Prato n={k} s={80} /></View>
            <T s={13} w={arte === k ? 700 : 500} n={2} style={{ textAlign: 'center', lineHeight: 16, minHeight: 32 }}>{nome}</T>
          </Toque>))}</View>)}</View>
      </ScrollView>
    </View>
  )
}
