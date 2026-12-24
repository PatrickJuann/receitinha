import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { membrosDe, pessoa } from '../dados/contas'
import { useLoja } from '../dados/loja'
import type { Pedido } from '../dados/tipos'
import { Ic, Prato, Rosto } from '../ui/arte'
import { avisa, Botao, Campo, confirma, Redondo, Sub, T, Tela, Titulo, Toque, useTopo, Voltar, zap } from '../ui/kit'
import { C } from '../ui/tema'

const recado = (nome: string, texto: string) => `${nome}, quero aprender a sua receita: ${texto}. Abre o Receitinha e toca em "Falar a receita". É só contar, o app escreve sozinho.`
export default function Pedidos() {
  const { e, grupo, acoes, porRascunho } = useLoja(), topo = useTopo(), [t, setT] = useState(''), [para, setPara] = useState<string | null>(null), [foi, setFoi] = useState<{ nome: string; texto: string; avisou: boolean } | null>(null)
  const topoDaTela = <View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>
  if (!grupo) return <Tela bg={C.rosa} topo={topoDaTela}><Titulo>Pedir uma receita</Titulo><T s={17}>Para pedir uma receita a alguém, primeiro crie o grupo da família.</T><Botao t="Criar um grupo" onPress={() => router.replace('/grupo')} /></Tela>
  const ms = membrosDe(e, grupo).filter(m => m.user_id !== e.eu), ps = e.pedidos.filter(p => p.grupo_id === grupo && p.de === e.eu).sort((a, b) => b.criado_em.localeCompare(a.criado_em)), nome = para ? pessoa(e, para).nome : '', paraMim = e.pedidos.filter(p => p.para === e.eu && !p.respondido_em)
  const pedir = async () => {
    if (!para) return avisa('Escolha quem faz a receita.')
    const texto = t.trim().slice(0, 300)
    if (!texto) return avisa('Escreva qual receita você quer.')
    const avisou = await acoes.pedir({ grupo_id: grupo, para, para_nome: nome.slice(0, 60), texto }); setFoi({ nome, texto, avisou }); setT(''); setPara(null)
  }
  if (foi) return (
    <Tela bg={C.rosa} topo={topoDaTela} pe={<><Botao t="Avisar no WhatsApp" ic="chat" bg={C.verde} onPress={() => zap(recado(foi.nome, foi.texto))} /><Botao t="Agora não" bg={C.rosa} fg={C.tinta} onPress={() => setFoi(null)} /></>}>
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 14 }}><Prato n="panela" s={200} /><Titulo style={{ textAlign: 'center' }}>Pedido enviado</Titulo><T s={18} style={{ textAlign: 'center' }}>{foi.nome} {foi.avisou ? 'recebeu uma notificação no celular.' : 'vai ver o pedido ao abrir o app.'} Quando contar a receita, ela aparece pronta aqui para você.</T></View>
    </Tela>
  )
  const meu = (p: Pedido) => {
    const feita = e.receitas.find(r => r.pedido_id === p.id)
    const abre = () => { if (feita) return router.push(`/receita/${feita.id}`); porRascunho({ pedido_id: p.id, de_quem: p.para_nome }); router.push('/editar') }
    return (
      <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 20, padding: 12, minHeight: 80 }}>
        <Rosto a={pessoa(e, p.para).avatar} s={48} /><View style={{ flex: 1 }}><T w={700} n={2}>{feita?.titulo ?? p.texto}</T><T s={15}>{p.respondido_em ? `${p.para_nome} já contou` : `Esperando ${p.para_nome}`}</T></View>
        {p.respondido_em ? <Botao t={feita ? 'Ver' : 'Escrever'} s={16} bg={C.azul} onPress={abre} />
          : <><Redondo ic="chat" rotulo="Lembrar no WhatsApp" bg={C.cinza} onPress={() => zap(recado(p.para_nome, p.texto))} /><Redondo ic="x" rotulo="Apagar pedido" bg={C.cinza} onPress={async () => { if (await confirma('Apagar este pedido?', `${p.para_nome} deixa de ver.`, 'Apagar')) await acoes.apagarPedido(p.id) }} /></>}
      </View>
    )
  }
  return (
    <Tela bg={C.rosa} topo={topoDaTela}>
      <Titulo s={38}>Pedir uma receita</Titulo>
      <T s={18} w={700}>Quem faz?</T>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', rowGap: 14 }}>{ms.map(m => { const p = pessoa(e, m.user_id), on = para === m.user_id; return (
        <Toque key={m.user_id} papel="radio" rotulo={p.nome} ligado={on} onPress={() => setPara(m.user_id)} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}><View style={{ borderRadius: 44, borderWidth: 5, borderColor: on ? C.vermelho : C.rosa }}><Rosto a={p.avatar} s={74} /></View><T s={15} w={on ? 800 : 600} style={{ textAlign: 'center' }}>{p.nome}</T></Toque>) })}
        <Toque rotulo="Convidar alguém" onPress={() => router.push('/convite')} style={{ width: '33.33%', alignItems: 'center', gap: 6 }}><View style={{ margin: 5, width: 74, height: 74, borderRadius: 37, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Ic n="plus" s={30} c={C.vermelho} /></View><T s={15} w={600}>Convidar</T></Toque>
      </View>
      <T s={18} w={700} style={{ marginTop: 4 }}>Qual receita?</T>
      <Campo accessibilityLabel="Qual receita" value={t} onChangeText={setT} placeholder="Ex.: Doce de abóbora" maxLength={300} />
      <Botao t={para ? `Pedir para ${nome}` : 'Pedir'} onPress={pedir} />
      {paraMim.length ? <><Sub style={{ marginTop: 10 }}>Pediram para você</Sub>{paraMim.map(p => { const q = pessoa(e, p.de); return (
        <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: '#fff', borderRadius: 20, padding: 12, minHeight: 80 }}>
          <Rosto a={q.avatar} s={48} /><View style={{ flex: 1 }}><T w={700} n={2}>{p.texto}</T><T s={15}>{q.nome} pediu</T></View><Botao t="Falar" ic="mic" s={16} onPress={() => router.push(`/falar?pedido=${p.id}`)} />
        </View>) })}</> : null}
      {ps.length ? <><Sub style={{ marginTop: 10 }}>Seus pedidos</Sub>{ps.map(meu)}</> : null}
    </Tela>
  )
}
