import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { dataLonga, membrosDe, panelaAtual, pessoa, receitasDoGrupo, souAdmin, vezDaPanela } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Prato, Rosto } from '../ui/arte'
import { avisa, Botao, Chip, Foto, Sub, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { C, fundos } from '../ui/tema'

export default function Panela() {
  const { e, grupo, acoes } = useLoja(), topo = useTopo(), [esc, setEsc] = useState<string | null>(null), [dias, setDias] = useState(7)
  if (!grupo) return null
  const p = panelaAtual(e, grupo), vez = vezDaPanela(e, grupo), ms = membrosDe(e, grupo), r = e.receitas.find(x => x.id === p?.receita_id), posso = vez === e.eu || souAdmin(e, grupo), nomeVez = pessoa(e, vez).nome
  const cab = (arte: string) => <View style={{ paddingTop: topo, alignItems: 'center' }}><View style={{ position: 'absolute', left: 20, top: topo, zIndex: 1 }}><Voltar /></View><Prato n={arte} s={190} /><Titulo s={36}>Panela da vez</Titulo></View>
  if (!p) {
    const rs = receitasDoGrupo(e, grupo)
    return (
      <Tela bg={C.amarelo} topo={cab('panela')} pe={posso && rs.length ? <Botao t="Pôr no fogo" bg={C.tinta} onPress={async () => { if (!esc) return avisa('Escolha a receita.'); await acoes.escolherPanela(grupo, esc, dias) }} /> : null}>
        <T s={17} style={{ textAlign: 'center' }}>{vez === e.eu ? 'É a sua vez! Escolha uma receita do grupo. Todo mundo cozinha a mesma e mostra como ficou.' : `É a vez de ${nomeVez} escolher.${posso ? ' Você cuida do grupo, então pode escolher também.' : ' Quando escolher, a receita aparece aqui.'}`}</T>
        {posso ? rs.length ? <><Sub>Qual receita?</Sub>{rs.map(x => <Toque key={x.id} papel="radio" ligado={esc === x.id} rotulo={x.titulo} onPress={() => setEsc(x.id)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 8, borderRadius: 16, backgroundColor: esc === x.id ? C.tinta : '#fff' }}><View style={{ width: 54, height: 54, borderRadius: 12, backgroundColor: fundos[x.cor], alignItems: 'center', justifyContent: 'center' }}><Prato n={x.arte} s={48} /></View><T s={17} w={700} c={esc === x.id ? '#fff' : C.tinta} style={{ flex: 1 }}>{x.titulo}</T></Toque>)}
          <Sub>Por quanto tempo?</Sub><View style={{ flexDirection: 'row', gap: 8 }}>{[[3, '3 dias'], [7, '1 semana'], [14, '2 semanas']].map(([d, t]) => <Chip key={d} t={t as string} on={dias === d} bg="#fff" onPress={() => setDias(d as number)} />)}</View></> : <T style={{ textAlign: 'center' }}>Compartilhe uma receita com o grupo primeiro.</T> : null}
      </Tela>
    )
  }
  const feitos = e.feitos.filter(f => f.panela_id === p.id).sort((a, b) => a.criado_em.localeCompare(b.criado_em)), meu = feitos.some(f => f.quem === e.eu), faltam = ms.filter(m => !feitos.some(f => f.quem === m.user_id))
  return (
    <Tela bg={C.amarelo} topo={cab(r?.arte ?? 'panela')} pe={<>{r ? <Botao t="Ver a receita" bg="#fff" fg={C.tinta} onPress={() => router.push(`/receita/${r.id}`)} /> : null}<Botao t={meu ? 'Mostrar outra' : 'Mostrar a minha'} ic="cam" bg={C.tinta} onPress={() => router.push(`/mostrar?panela=${p.id}${r ? `&receita=${r.id}` : ''}`)} /></>}>
      <T s={17} style={{ textAlign: 'center' }}>{pessoa(e, p.escolhida_por).nome} escolheu <T s={17} w={700}>{p.titulo}</T>. Todo mundo cozinha a mesma receita até {dataLonga(p.ate)} e mostra como ficou.</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
        {feitos.map((f, i) => <View key={f.id} style={{ width: '30.5%', gap: 6 }}><View style={{ height: 104, borderRadius: 16, overflow: 'hidden', backgroundColor: ['#fff', C.rosa, C.ceu, C.coral][i % 4], alignItems: 'center', justifyContent: 'center' }}>{f.foto ? <Foto caminho={f.foto} rotulo={`Foto de ${pessoa(e, f.quem).nome}`} style={{ width: '100%', height: '100%' }} /> : <Prato n={r?.arte ?? 'panela'} s={92} />}<Rosto a={pessoa(e, f.quem).avatar} s={32} style={{ position: 'absolute', left: 6, bottom: 6, borderWidth: 2, borderColor: '#fff' }} /></View><T s={14}>{f.recado || pessoa(e, f.quem).nome}</T></View>)}
        {faltam.map(m => <View key={m.user_id} style={{ width: '30.5%', gap: 6 }}><View style={{ height: 104, borderRadius: 16, borderWidth: 2, borderStyle: 'dashed', borderColor: C.tinta, alignItems: 'center', justifyContent: 'center' }}><Rosto a={pessoa(e, m.user_id).avatar} s={46} /></View><T s={14}>{m.user_id === e.eu ? 'Falta a sua' : `Falta ${pessoa(e, m.user_id).nome}`}</T></View>)}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 18, padding: 14 }}><Rosto a={pessoa(e, vez).avatar} /><View style={{ flex: 1 }}><T s={15} w={700}>{vez === e.eu ? 'A próxima panela é sua.' : `Depois é a vez de ${nomeVez}.`}</T><T s={15}>A vez roda e todos escolhem.</T></View></View>
    </Tela>
  )
}
