import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { ingredientes, membrosDe, pessoa, textoDaReceita } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Ic, Prato, Rosto, Xadrez } from '../../ui/arte'
import { avisa, Botao, Chip, T, Tela, Titulo, Toque, useTopo, volta, Voltar, mandar } from '../../ui/kit'
import { C, fundos } from '../../ui/tema'

export default function Compartilhar() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes } = useLoja(), topo = useTopo(), r = e.receitas.find(x => x.id === id)
  const s = e.segredos.find(x => x.receita_id === id)
  const [gs, setGs] = useState(() => e.receita_grupos.filter(x => x.receita_id === id).map(x => x.grupo_id))
  const [qual, setQual] = useState<number | null>(() => { const i = r?.ingredientes.findIndex(x => x.secreto) ?? -1; return i >= 0 ? i : null })
  const [fam, setFam] = useState(s?.grupo_id ?? null), [abre, setAbre] = useState(!!s)
  if (!r) return null
  const ings = ingredientes(e, r), dono = fam ?? gs[0] ?? null
  const guardar = async () => {
    if (abre && qual === null) return avisa('Escolha qual ingrediente é segredo.')
    if (abre && !dono) return avisa('Escolha um grupo que pode saber o segredo.')
    await acoes.compartilhar(r.id, gs, abre && qual !== null ? { indice: qual, grupo: dono! } : null); volta()
  }
  return (
    <Tela topo={<View style={{ height: 176 + topo, backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'flex-end' }}><Xadrez /><Prato n={r.arte} s={190} /><View style={{ position: 'absolute', left: 20, top: topo }}><Voltar /></View></View>}
      pe={<><Botao t={gs.length ? 'Compartilhar' : 'Guardar só para mim'} onPress={guardar} /><Botao t="Mandar por WhatsApp ou outro app" bg="#fff" fg={C.tinta} borda onPress={() => mandar(textoDaReceita(e, { ...r, ingredientes: ings.map(({ secreto: _, ...x }, k) => (abre && k === qual ? { ...x, secreto: true } : x)) }, true))} /></>}>
      <Titulo s={32}>Quem ganha {r.titulo}?</Titulo>
      {e.grupos.length ? e.grupos.map(g => { const on = gs.includes(g.id), ms = membrosDe(e, g.id); return (
        <Toque key={g.id} papel="checkbox" rotulo={g.nome} ligado={on} onPress={() => setGs(on ? gs.filter(x => x !== g.id) : [...gs, g.id])} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, borderBottomWidth: 1, borderColor: C.linha }}>
          <View style={{ flexDirection: 'row', width: 66 }}>{ms.slice(0, 2).map((m, i) => <Rosto key={m.user_id} a={pessoa(e, m.user_id).avatar} s={42} style={i ? { marginLeft: -18, borderWidth: 2, borderColor: '#fff' } : undefined} />)}</View>
          <View style={{ flex: 1 }}><T s={17} w={700}>{g.nome}</T><T s={14} c={C.apagado}>{ms.length === 1 ? 'Só você, por enquanto' : `${ms.length} pessoas`}</T></View>
          <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.azul, backgroundColor: on ? C.azul : '#fff', alignItems: 'center', justifyContent: 'center' }}>{on ? <Ic n="check" s={18} c="#fff" /> : null}</View>
        </Toque>) }) : <><T>Você ainda não tem um grupo de família.</T><Botao t="Criar ou entrar num grupo" bg={C.azul} onPress={() => router.push('/grupo')} /></>}
      {e.grupos.length ? (
        <View style={{ borderRadius: 18, backgroundColor: C.ceu, padding: 16, gap: 12 }}>
          <Toque papel="switch" rotulo="Segredo de família" ligado={abre} onPress={() => setAbre(!abre)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}><Ic n="lock" s={26} c={C.azul} /><View style={{ flex: 1 }}><T w={700}>Segredo de família</T><T s={15}>Quem é de fora vê a receita com um ingrediente escondido.</T></View>
            <View style={{ width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: abre ? C.azul : '#6B6A80', alignItems: abre ? 'flex-end' : 'flex-start' }}><View style={{ width: 24, height: 24, borderRadius: 12, backgroundColor: '#fff' }} /></View></Toque>
          {abre ? <><T s={15} w={700}>Qual é o segredo?</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{ings.map((i, k) => <Chip key={k} t={i.n} on={qual === k} bg="#fff" onPress={() => setQual(k)} />)}</View>
            <T s={15} w={700}>Quem pode saber?</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{e.grupos.map(g => <Chip key={g.id} t={g.nome} on={dono === g.id} bg="#fff" onPress={() => setFam(g.id)} />)}</View>
            <T s={14}>Só o ingrediente fica escondido. Confira se o modo de fazer ou o recado não entregam o segredo.</T></> : null}
        </View>) : null}
    </Tela>
  )
}
