import { router } from 'expo-router'
import { View } from 'react-native'
import { pessoa } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Rosto } from './arte'
import { Botao, Redondo, T, Toque } from './kit'
import { C } from './tema'

// aparece no livro e no grupo de quem recebeu o pedido, até contar a receita ou fechar; depois de fechado, continua em Pedir uma receita
export const Pediram = () => {
  const { e, porRascunho, fechados, fecharPedido } = useLoja()
  return e.pedidos.filter(p => p.para === e.eu && !p.respondido_em && !fechados.includes(p.id)).map(p => { const q = pessoa(e, p.de); return (
    <View key={p.id} style={{ backgroundColor: C.rosa, borderRadius: 22, padding: 16, gap: 14 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><Rosto a={q.avatar} s={56} /><View style={{ flex: 1 }}><T s={15}>{q.nome} quer aprender com você</T><T s={20} w={700}>{p.texto}</T></View><Redondo ic="x" rotulo={`Fechar o pedido de ${q.nome}`} onPress={() => fecharPedido(p.id)} /></View>
      <Botao t="Falar a receita" ic="mic" onPress={() => router.push(`/falar?pedido=${p.id}`)} />
      <Toque rotulo="Prefiro escrever" onPress={() => { porRascunho({ pedido_id: p.id }); router.push('/editar') }} style={{ minHeight: 44, marginVertical: -8, alignItems: 'center', justifyContent: 'center' }}><T w={700}>Prefiro escrever</T></Toque>
    </View>) })
}
