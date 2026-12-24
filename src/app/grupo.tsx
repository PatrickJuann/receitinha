import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { codigoDoConvite, membrosDe, pessoa, souAdmin } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Rosto } from '../ui/arte'
import { avisa, Botao, Campo, confirma, Redondo, Sub, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { C } from '../ui/tema'

export default function Grupo() {
  const { codigo } = useLocalSearchParams<{ codigo?: string }>(), { e, acoes, grupo, escolherGrupo } = useLoja(), topo = useTopo(), [nome, setNome] = useState(''), [cod, setCod] = useState('')
  const g = e.grupos.find(x => x.id === grupo), adm = g ? souAdmin(e, g.id) : false
  const criar = async () => { if (!nome.trim()) return avisa('Dê um nome para o grupo.'); escolherGrupo(await acoes.criarGrupo(nome.trim().slice(0, 60))); router.replace('/convite') }
  const entrar = async () => {
    if (!cod.trim()) return avisa('Cole o link ou escreva o código do convite.')
    const c = codigoDoConvite(cod), v = await acoes.verConvite(c)
    if (v && !(await confirma(`Entrar em ${v.grupo}?`, v.pessoas === 1 ? '1 pessoa já está no grupo.' : `${v.pessoas} pessoas já estão no grupo.`, 'Entrar'))) return
    escolherGrupo(await acoes.entrar(c)); router.dismissTo('/familia')
  }
  const novo = <View key="n" style={{ gap: 10 }}><Sub>Criar um grupo</Sub><Campo accessibilityLabel="Nome do grupo" value={nome} onChangeText={setNome} placeholder="Ex.: Família Silva" maxLength={60} style={{ backgroundColor: C.cinza }} /><Botao t="Criar grupo" onPress={criar} /></View>
  const entra = <View key="e" style={{ gap: 10 }}><Sub>Entrar com um convite</Sub><Campo accessibilityLabel="Link ou código do convite" value={cod} onChangeText={setCod} placeholder="Cole o link ou o código" autoCapitalize="none" autoCorrect={false} maxLength={200} style={{ backgroundColor: C.cinza }} /><Botao t="Entrar no grupo" bg={C.azul} onPress={entrar} /></View>
  return (
    <Tela dentro={{ gap: 24 }} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar ic="x" rotulo="Fechar" bg={C.cinza} /></View>}>
      <Titulo>Seus grupos</Titulo>
      {codigo ? [entra, novo] : [novo, entra]}
      {g ? <View><Sub style={{ marginBottom: 8 }}>{g.nome}</Sub>{membrosDe(e, g.id).map(m => { const p = pessoa(e, m.user_id); return <View key={m.user_id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, borderBottomWidth: 1, borderColor: C.linha }}><Toque papel="link" rotulo={`Ver o perfil de ${p.nome}`} onPress={() => router.push(`/pessoa/${p.id}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 }}><Rosto a={p.avatar} /><View style={{ flex: 1 }}><T w={700}>{p.nome}</T>{m.papel === 'admin' ? <T s={14} c={C.apagado}>Cuida do grupo</T> : null}</View></Toque>{adm && m.user_id !== e.eu ? <Redondo ic="x" rotulo={`Tirar ${p.nome} do grupo`} bg="transparent" fg={C.apagado} onPress={async () => { if (await confirma(`Tirar ${p.nome} do grupo?`, 'As receitas dessa pessoa também saem do grupo.', 'Tirar')) await acoes.sairDoGrupo(g.id, m.user_id) }} /> : null}</View> })}
        <Toque rotulo="Sair deste grupo" onPress={async () => { if (await confirma(`Sair de ${g.nome}?`, 'As suas receitas saem do grupo e continuam no seu livro.', 'Sair')) await acoes.sairDoGrupo(g.id) }} style={{ minHeight: 52, justifyContent: 'center' }}><T w={700} c={C.vermelho}>Sair deste grupo</T></Toque></View> : null}
    </Tela>
  )
}
