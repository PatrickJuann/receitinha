import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, useWindowDimensions, View } from 'react-native'
import Svg, { Path } from 'react-native-svg'
import { de, diferencas, pessoa, versoes } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import type { Receita } from '../../dados/tipos'
import { Rosto } from '../../ui/arte'
import { Botao, Mao, T, Tela, Titulo, Toque, useTopo, Voltar } from '../../ui/kit'
import { C } from '../../ui/tema'

const L = 124, H = 150
export default function Arvore() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e } = useLoja(), topo = useTopo(), { width } = useWindowDimensions(), r = e.receitas.find(x => x.id === id), [s, setS] = useState(id)
  if (!r) return null
  // cada folha ganha uma coluna, e a receita de cima fica no meio das filhas
  const vs = versoes(e, r), filhas = (p: Receita | null) => vs.filter(v => (p ? v.origem_id === p.id : !vs.some(x => x.id === v.origem_id))), pos = new Map<string, { x: number; y: number }>()
  let col = 0
  const por = (v: Receita, y: number): number => { const f = filhas(v).map(k => por(k, y + 1)), x = f.length ? (f[0] + f[f.length - 1]) / 2 : col++; pos.set(v.id, { x, y }); return x }
  filhas(null).forEach(v => por(v, 0))
  const larg = Math.max(col * L, width - 40), alt = (Math.max(...[...pos.values()].map(p => p.y)) + 1) * H, folga = (larg - col * L) / 2, sel = vs.find(v => v.id === s) ?? r, dif = diferencas(e, sel), cx = (v: Receita) => folga + pos.get(v.id)!.x * L + L / 2
  return (
    <Tela topo={
      <View style={{ backgroundColor: C.ceu, paddingTop: topo, paddingBottom: 12, gap: 14 }}><View style={{ flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 20 }}><Voltar /><Titulo s={26} style={{ flex: 1 }}>{vs[0].titulo}</Titulo></View>
        <ScrollView style={{ maxHeight: 420 }} contentContainerStyle={{ paddingHorizontal: 20 }}><ScrollView horizontal showsHorizontalScrollIndicator={false}><View style={{ width: larg, height: alt }}>
          <Svg width={larg} height={alt} style={{ position: 'absolute' }}>{vs.map(v => { const p = vs.find(x => x.id === v.origem_id); if (!p) return null; const y1 = pos.get(p.id)!.y * H + 60, y2 = pos.get(v.id)!.y * H + 20, a = cx(p), b = cx(v); return <Path key={v.id} d={`M${a} ${y1}C${a} ${y2 - 20} ${b} ${y2 - 50} ${b} ${y2}`} stroke={C.azul} strokeWidth={5} strokeLinecap="round" fill="none" /> })}</Svg>
          {vs.map(v => <Toque key={v.id} papel="radio" ligado={sel.id === v.id} rotulo={`${v.titulo}, de ${de(e, v)}`} onPress={() => setS(v.id)} style={{ position: 'absolute', left: cx(v) - 60, top: pos.get(v.id)!.y * H, width: 120, alignItems: 'center' }}>
            <View style={{ borderRadius: 40, padding: 4, backgroundColor: sel.id === v.id ? C.vermelho : '#fff' }}><Rosto a={pessoa(e, v.dono).avatar} s={68} /></View><View style={{ backgroundColor: C.ceu, paddingHorizontal: 6, alignItems: 'center' }}><T s={15} w={700} n={1}>{de(e, v)}</T><T s={14}>{new Date(v.criado_em).getFullYear()}</T></View></Toque>)}
        </View></ScrollView></ScrollView></View>}
      pe={<><Botao t="Fazer a minha a partir desta" bg={C.azul} onPress={() => router.push(`/editar?versao=${sel.id}`)} />{sel.id !== id ? <Botao t="Abrir esta versão" onPress={() => router.push(`/receita/${sel.id}`)} /> : null}</>}>
      <Titulo s={25}>{sel.origem_id ? sel.titulo : 'A receita que começou tudo'}</Titulo>
      {dif.map((d, i) => <View key={i} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 44, paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: d.sai ? C.rosa : C.amarelo }}><T s={14} w={600} style={{ width: 50 }}>{d.sai ? 'Sai' : 'Entra'}</T><T w={600} style={{ flex: 1, textDecorationLine: d.sai ? 'line-through' : 'none' }}>{d.t}</T></View>)}
      {sel.mudanca ? <Mao s={18}>{sel.mudanca}</Mao> : null}
      {vs.length === 1 ? <T>Ainda não há outras versões. Mude um ingrediente, conte o porquê, e a árvore cresce.</T> : null}
    </Tela>
  )
}
