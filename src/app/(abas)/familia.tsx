import { router } from 'expo-router'
import { useEffect, useState } from 'react'
import { ScrollView, useWindowDimensions, View } from 'react-native'
import { ligarAvisos } from '../../dados/avisos'
import { dataLonga, feedDoGrupo, membrosDe, panelaAtual, pessoa, receitasDoGrupo, vezDaPanela } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Ic, Prato, Rosto } from '../../ui/arte'
import { CartaReceita } from '../../ui/carta'
import type { Icone } from '../../ui/desenhos'
import { Botao, Redondo, T, Tela, Titulo, Toque, useTopo } from '../../ui/kit'
import { Pediram } from '../../ui/pediram'
import { Post, PostReceita } from '../../ui/post'
import { C } from '../../ui/tema'

const ABAS = [['feed', 'Feed'], ['juntos', 'Juntos'], ['receitas', 'Receitas']] as const
export default function Familia() {
  const { e, grupo, escolherGrupo, modo } = useLoja(), { width } = useWindowDimensions(), [aba, setAba] = useState<(typeof ABAS)[number][0]>('feed'), [ate, setAte] = useState(15), topo = useTopo(), [agora] = useState(() => Date.now()), g = e.grupos.find(x => x.id === grupo)
  // com o grupo formado, a permissão faz sentido: os avisos são dos parentes
  useEffect(() => { if (modo === 'conta' && grupo) ligarAvisos(true) }, [modo, grupo])
  if (!g) return (
    <Tela bg={C.amarelo} dentro={{ paddingTop: topo + 20 }}><Prato n="feijao" s={220} style={{ alignSelf: 'center' }} /><Titulo s={38}>Chame a família para a cozinha</Titulo><T s={17}>Crie um grupo e mande o convite, ou toque no link que alguém te mandou.</T><View style={{ marginTop: 'auto', gap: 10 }}><Botao t="Criar um grupo" onPress={() => router.push('/grupo')} /><Botao t="Tenho um convite" bg="#fff" fg={C.tinta} borda onPress={() => router.push('/grupo?codigo=1')} /></View></Tela>
  )
  const ms = membrosDe(e, g.id), p = panelaAtual(e, g.id), vez = vezDaPanela(e, g.id), fez = p ? new Set(e.feitos.filter(f => f.panela_id === p.id).map(f => f.quem)).size : 0
  const rp = e.receitas.find(r => r.id === p?.receita_id), en = e.encontros.filter(x => x.grupo_id === g.id && new Date(x.quando).getTime() > agora - 12 * 3600e3).sort((a, b) => a.quando.localeCompare(b.quando))[0]
  const faltam = en ? e.pratos.filter(x => x.encontro_id === en.id && !x.quem).length : 0, abertos = e.pedidos.filter(x => x.grupo_id === g.id && x.de === e.eu && !x.respondido_em)
  const feed = feedDoGrupo(e, g.id), rs = receitasDoGrupo(e, g.id), cols = width >= 700 ? 4 : 2, lado = (width - 40 - 14 * (cols - 1)) / cols
  const carta = (ic: Icone, t: string, s: string, bg: string, fg: string, vai: () => void) => <Toque papel="link" rotulo={`${t}. ${s}`} onPress={vai} style={{ flex: 1, borderRadius: 20, backgroundColor: bg, padding: 14, gap: 4, minHeight: 112 }}><Ic n={ic} s={26} c={fg} /><View style={{ marginTop: 'auto' }}><T w={700} c={fg} style={{ lineHeight: 20 }} n={2}>{t}</T><T s={14} c={fg}>{s}</T></View></Toque>
  const levar = <Toque papel="link" rotulo="Compartilhar uma receita com o grupo" onPress={() => router.push('/trazer')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderRadius: 18, paddingHorizontal: 12, backgroundColor: C.ceu }}><View style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: C.azul, alignItems: 'center', justifyContent: 'center' }}><Ic n="book" s={22} c="#fff" /></View><T style={{ flex: 1 }}>Compartilhar uma receita</T><Ic n="plus" c={C.azul} /></Toque>
  return (
    <Tela topo={
      <View style={{ backgroundColor: C.vermelho, paddingTop: topo, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 }}><Titulo c="#fff" style={{ flex: 1 }}>{g.nome}</Titulo><Redondo ic="gear" rotulo="Grupos" bg="#A32311" fg="#fff" onPress={() => router.push('/grupo')} /></View>
        {e.grupos.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>{e.grupos.map(x => <Toque key={x.id} rotulo={x.nome} ligado={x.id === g.id} onPress={() => escolherGrupo(x.id)} style={{ minHeight: 44, borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: x.id === g.id ? '#fff' : '#A32311' }}><T s={15} w={700} c={x.id === g.id ? C.tinta : '#fff'}>{x.nome}</T></Toque>)}</ScrollView> : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 20 }}><Redondo ic="plus" rotulo="Convidar parente" fg={C.vermelho} onPress={() => router.push('/convite')} />{ms.map(m => <Toque key={m.user_id} papel="link" rotulo={`Ver o perfil de ${pessoa(e, m.user_id).nome}`} onPress={() => router.push(`/pessoa/${m.user_id}`)}><Rosto a={pessoa(e, m.user_id).avatar} /></Toque>)}</ScrollView>
        <View style={{ flexDirection: 'row', gap: 4, paddingHorizontal: 20 }}>{ABAS.map(([k, t]) => <Toque key={k} rotulo={t} ligado={aba === k} onPress={() => setAba(k)} style={{ flex: 1, height: 46, borderTopLeftRadius: 14, borderTopRightRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: aba === k ? '#fff' : '#A32311' }}><T s={15} w={700} c={aba === k ? C.tinta : '#fff'}>{t}</T></Toque>)}</View>
      </View>}>
      <Pediram />
      {aba === 'feed' ? <>
        <Toque papel="link" rotulo="Mostrar o que você cozinhou" onPress={() => router.push('/mostrar')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderRadius: 18, paddingHorizontal: 12, backgroundColor: C.cinza }}><Rosto a={pessoa(e, e.eu).avatar} s={40} /><T style={{ flex: 1 }}>O que saiu do forno hoje?</T><View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: C.vermelho, alignItems: 'center', justifyContent: 'center' }}><Ic n="cam" c="#fff" /></View></Toque>
        {levar}
        {feed.length ? feed.slice(0, ate).map(x => <View key={x.tipo === 'feito' ? x.feito.id : 'r' + x.receita.id} style={{ borderTopWidth: 1, borderColor: C.linha, paddingTop: 12 }}>{x.tipo === 'feito' ? <Post f={x.feito} /> : <PostReceita r={x.receita} quando={x.quando} />}</View>) : <T>Ninguém mostrou nada ainda. Cozinhou? Poste a foto e conte para a família.</T>}
        {feed.length > ate ? <Botao t="Ver mais" bg={C.cinza} fg={C.tinta} onPress={() => setAte(ate + 15)} /> : null}
      </> : aba === 'juntos' ? <>
      <Toque papel="link" rotulo="Panela da vez" onPress={() => router.push('/panela')} style={{ minHeight: 172, borderRadius: 22, overflow: 'hidden', backgroundColor: C.amarelo, padding: 18, gap: 4 }}>
        <Prato n={rp?.arte ?? 'panela'} s={154} style={{ position: 'absolute', right: 4, top: 8 }} /><T s={15} w={700}>Panela da vez</T>
        <Titulo s={26} style={{ width: '56%' }}>{p ? `${pessoa(e, p.escolhida_por).nome} escolheu ${p.titulo}` : vez === e.eu ? 'É a sua vez de escolher' : `É a vez de ${pessoa(e, vez).nome}`}</Titulo><T s={15} style={{ marginTop: 'auto' }}>{p ? `${fez} de ${ms.length} já fizeram` : 'A panela está vazia'}</T>
      </Toque>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {carta('cal', en ? en.titulo : 'Quem leva o quê', en ? (faltam ? (faltam === 1 ? 'Falta 1 prato' : `Faltam ${faltam} pratos`) : dataLonga(en.quando)) : 'Marcar um encontro', C.azul, '#fff', () => (en ? router.push(`/encontro/${en.id}`) : router.push('/encontro/novo')))}
        {carta('chat', 'Pedir uma receita', abertos.length ? (abertos.length === 1 ? 'Esperando 1 resposta' : `Esperando ${abertos.length} respostas`) : 'Para quem sabe fazer', C.rosa, C.tinta, () => router.push('/pedidos'))}
      </View>
      </> : <>
        {levar}
        {rs.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 18 }}>{rs.map(r => <CartaReceita key={r.id} r={r} lado={lado} />)}</View> : <T>Compartilhe a primeira receita com o grupo.</T>}
      <Toque papel="link" rotulo="Montar o livro da família" onPress={() => router.push('/impresso')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, borderTopWidth: 1, borderColor: C.linha }}><Ic n="book" c={C.azul} /><T w={700} style={{ flex: 1 }}>Montar o livro da família</T><Ic n="next" s={20} /></Toque>
      </>}
    </Tela>
  )
}
