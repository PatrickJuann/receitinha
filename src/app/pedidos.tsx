import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { membrosDe, pessoa } from '../dados/contas'
import { useLoja } from '../dados/loja'
import type { Pedido } from '../dados/tipos'
import { Ic, Rosto } from '../ui/arte'
import { Audio, Gravador, type Gravado } from '../ui/audio'
import { avisa, Botao, Campo, Chip, confirma, Mao, Sub, T, Tela, Titulo, Toque, useTopo, Voltar, mandar } from '../ui/kit'
import { C } from '../ui/tema'

const Responder = ({ p, fecha }: { p: Pedido; fecha: () => void }) => {
  const { acoes } = useLoja(), [g, setG] = useState<Gravado | null>(null), [t, setT] = useState('')
  const manda = async () => { if (!g && !t.trim()) return avisa('Grave ou escreva a resposta.'); await acoes.responder(p.id, { audio: g ? await acoes.enviar('audios', g.uri) : null, segundos: g?.segundos ?? null, texto: t.trim() }); fecha() }
  return <View style={{ gap: 10 }}><Gravador valor={g} muda={setG} /><Campo accessibilityLabel="Resposta escrita" multiline value={t} onChangeText={setT} placeholder="Ou escreva como faz" maxLength={4000} style={{ backgroundColor: C.cinza, minHeight: 90 }} /><Botao t="Guardar a resposta" bg={C.tinta} onPress={manda} /></View>
}
export default function Pedidos() {
  const { e, grupo, acoes, porRascunho } = useLoja(), topo = useTopo(), [t, setT] = useState(''), [para, setPara] = useState<string | null>(null), [outro, setOutro] = useState(''), [abre, setAbre] = useState<string | null>(null)
  if (!grupo) return <Tela bg={C.rosa} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>}><Titulo>Pede pra vó</Titulo><T s={17}>Para pedir uma receita a alguém, primeiro crie o grupo da família.</T><Botao t="Criar um grupo" onPress={() => router.replace('/grupo')} /></Tela>
  const ms = membrosDe(e, grupo).filter(m => m.user_id !== e.eu), ps = e.pedidos.filter(p => p.grupo_id === grupo).sort((a, b) => b.criado_em.localeCompare(a.criado_em)), vo = ms.map(m => pessoa(e, m.user_id)).find(p => /v[óo]/i.test(p.nome)) ?? pessoa(e, ms[0]?.user_id)
  const pedir = async () => { const nome = para ? pessoa(e, para).nome : outro.trim(); if (!t.trim()) return avisa('Escreva qual receita você quer.'); if (!nome) return avisa('Escolha para quem é o pedido.'); await acoes.pedir({ grupo_id: grupo, para, para_nome: nome.slice(0, 60), texto: t.trim().slice(0, 300) }); setT(''); setOutro('') }
  return (
    <Tela bg={C.rosa} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>}>
      <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8 }}><Titulo s={35} style={{ flex: 1 }}>Pede pra vó</Titulo><Rosto a={vo.avatar} s={100} /></View>
      <T s={17}>Ou pra tia, pro pai, pro vizinho. A pessoa conta do jeito dela, e a voz fica guardada junto da receita.</T>
      <View style={{ backgroundColor: '#fff', borderRadius: 20, padding: 16, gap: 12 }}>
        <Campo accessibilityLabel="Qual receita" value={t} onChangeText={setT} multiline placeholder="Vó, como faz aquele doce de abóbora?" maxLength={300} style={{ backgroundColor: C.cinza }} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{ms.map(m => <Chip key={m.user_id} t={pessoa(e, m.user_id).nome} on={para === m.user_id} onPress={() => setPara(para === m.user_id ? null : m.user_id)} />)}</ScrollView>
        {para ? null : <Campo accessibilityLabel="Nome de quem não usa o app" value={outro} onChangeText={setOutro} placeholder="Ou o nome de quem não usa o app" maxLength={60} style={{ backgroundColor: C.cinza }} />}
        <Botao t="Pedir" bg={C.tinta} onPress={pedir} />
      </View>
      {ps.length ? <Sub>Pedidos</Sub> : null}
      {ps.map(p => { const vindo = p.para === e.eu, feita = e.receitas.find(r => r.pedido_id === p.id), pr = p.para ? pessoa(e, p.para) : null; return (
        <View key={p.id} style={{ gap: 8 }}>
          <View style={{ alignSelf: 'flex-end', maxWidth: '82%', backgroundColor: C.azul, borderRadius: 20, borderBottomRightRadius: 4, paddingHorizontal: 16, paddingVertical: 12 }}><T s={14} w={700} c={C.ceu}>{p.de === e.eu ? 'Você' : pessoa(e, p.de).nome} pediu para {vindo ? 'você' : p.para_nome}</T><T c="#fff">{p.texto}</T></View>
          <View style={{ backgroundColor: '#fff', borderRadius: 20, borderBottomLeftRadius: 4, padding: 14, gap: 12 }}>
            {p.respondido_em ? <>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>{pr ? <Rosto a={pr.avatar} s={36} /> : null}<T w={700}>{p.para_nome} contou</T></View>{p.audio ? <Audio caminho={p.audio} segundos={p.segundos} /> : null}{p.resposta ? <Mao s={18}>“{p.resposta}”</Mao> : null}
              <Toque papel="link" rotulo={feita ? `Abrir ${feita.titulo}` : 'Escrever a receita'} onPress={() => { if (feita) return router.push(`/receita/${feita.id}`); porRascunho({ pedido_id: p.id, de_quem: p.para_nome }); router.push('/editar') }} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, borderTopWidth: 1, borderColor: C.linha }}><T w={700} c={C.azul} style={{ flex: 1 }}>{feita ? `Abrir ${feita.titulo}` : 'Escrever a receita e guardar no livro'}</T><Ic n="next" s={20} c={C.azul} /></Toque></>
              : abre === p.id ? <Responder p={p} fecha={() => setAbre(null)} />
                : <><T>{vindo ? 'Esperando você contar.' : `Esperando ${p.para_nome} contar. Está com a pessoa agora? Grave por ela.`}</T><View style={{ flexDirection: 'row', gap: 8 }}><Botao t={vindo ? 'Responder' : 'Gravar'} ic="mic" s={16} style={{ flex: 1 }} onPress={() => setAbre(p.id)} />{p.de === e.eu ? <Botao t="Lembrar" s={16} bg={C.cinza} fg={C.tinta} style={{ flex: 1 }} onPress={async () => { await mandar(p.texto) }} /> : null}</View></>}
            {p.de === e.eu && !p.respondido_em ? <Toque rotulo="Apagar pedido" onPress={async () => { if (await confirma('Apagar este pedido?', 'Ele some para todo o grupo.', 'Apagar')) await acoes.apagarPedido(p.id) }} style={{ minHeight: 44, justifyContent: 'center' }}><T s={15} w={700} c={C.vermelho}>Apagar pedido</T></Toque> : null}
          </View>
        </View>) })}
    </Tela>
  )
}
