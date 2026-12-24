import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { dataLonga, membrosDe } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { avisa, Botao, Campo, Chip, Redondo, T, Tela, Titulo, Toque, useTopo, Voltar } from '../../ui/kit'
import { C } from '../../ui/tema'

const DIAS = Array.from({ length: 60 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() + i); d.setHours(12, 0, 0, 0); return d })
export default function NovoEncontro() {
  const { e, grupo, acoes } = useLoja(), topo = useTopo(), dom = DIAS.findIndex((d, i) => i > 0 && d.getDay() === 0)
  const [t, setT] = useState('Almoço de domingo'), [d, setD] = useState(dom), [h, setH] = useState(12.5), [onde, setOnde] = useState(''), [n, setN] = useState(() => Math.max(4, grupo ? membrosDe(e, grupo).length : 8)), [pratos, setPratos] = useState('')
  if (!grupo) return null
  const marcar = async () => {
    if (!t.trim()) return avisa('Dê um nome para o encontro.')
    const q = new Date(DIAS[d]); q.setHours(Math.floor(h), (h % 1) * 60)
    if (q.getTime() < Date.now()) return avisa('Esse horário já passou.')
    const id = await acoes.criarEncontro({ grupo_id: grupo, titulo: t.trim().slice(0, 80), quando: q.toISOString(), onde: onde.trim().slice(0, 120), pessoas: n })
    for (const nome of pratos.split(/[\n,;]/).map(x => x.trim()).filter(Boolean).slice(0, 30)) await acoes.porPrato({ encontro_id: id, nome: nome.slice(0, 80), receita_id: null })
    router.replace(`/encontro/${id}`)
  }
  return (
    <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar ic="x" rotulo="Fechar" bg={C.cinza} /></View>} pe={<Botao t="Marcar encontro" onPress={marcar} />}>
      <Titulo>Quem leva o quê</Titulo><T w={700}>O que vai ser?</T><Campo accessibilityLabel="Nome do encontro" value={t} onChangeText={setT} maxLength={80} style={{ backgroundColor: C.cinza }} />
      <T w={700}>Quando? {dataLonga(DIAS[d].toISOString())}</T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentOffset={{ x: Math.max(0, dom - 2) * 64, y: 0 }} contentContainerStyle={{ gap: 8 }}>{DIAS.map((x, i) => <Toque key={i} papel="radio" ligado={d === i} rotulo={dataLonga(x.toISOString())} onPress={() => setD(i)} style={{ width: 56, height: 68, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: d === i ? C.azul : C.cinza }}><T s={13} w={600} c={d === i ? '#fff' : C.apagado}>{['dom', 'seg', 'ter', 'qua', 'qui', 'sex', 'sáb'][x.getDay()]}</T><T s={20} w={800} c={d === i ? '#fff' : C.tinta}>{x.getDate()}</T></Toque>)}</ScrollView>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{[8, 9, 10, 11, 12, 12.5, 13, 15, 16, 18, 19, 20, 21].map(x => <Chip key={x} t={`${Math.floor(x)}h${x % 1 ? '30' : ''}`} on={h === x} onPress={() => setH(x)} />)}</ScrollView>
      <T w={700}>Onde?</T><Campo accessibilityLabel="Onde" value={onde} onChangeText={setOnde} placeholder="Ex.: Casa da vó" maxLength={120} style={{ backgroundColor: C.cinza }} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><T w={700} style={{ flex: 1 }}>Quantas pessoas?</T><Redondo ic="minus" rotulo="Menos pessoas" bg={C.amarelo} onPress={() => setN(Math.max(1, n - 1))} /><T s={20} w={800} style={{ minWidth: 40, textAlign: 'center' }}>{n}</T><Redondo ic="plus" rotulo="Mais pessoas" bg={C.amarelo} onPress={() => setN(Math.min(500, n + 1))} /></View>
      <T w={700}>O que precisa ter?</T><Campo accessibilityLabel="Pratos" multiline value={pratos} onChangeText={setPratos} placeholder={'Um por linha. Ex.:\nFarofa\nSobremesa'} style={{ backgroundColor: C.cinza, minHeight: 110 }} />
    </Tela>
  )
}
