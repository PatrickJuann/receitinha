import { useLocalSearchParams } from 'expo-router'
import { useRef, useState, type ComponentRef } from 'react'
import { ScrollView, View } from 'react-native'
import { useLoja } from '../../dados/loja'
import { Botao, Campo, T, Tela, useTopo, volta, Voltar } from '../../ui/kit'
import { Post } from '../../ui/post'
import { C } from '../../ui/tema'

export default function FeitoTela() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes } = useLoja(), topo = useTopo(), rolagem = useRef<ComponentRef<typeof ScrollView>>(null), [t, setT] = useState(''), f = e.feitos.find(x => x.id === id)
  const topoTela = <View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar bg={C.cinza} /></View>
  if (!f) return <Tela topo={topoTela}><T>Esta foto não está mais no grupo.</T></Tela>
  const mandar = async () => { const x = t.trim(); if (!x) return; await acoes.comentar(f.id, x.slice(0, 500)); setT(''); setTimeout(() => rolagem.current?.scrollToEnd({ animated: true }), 120) }
  return (
    <Tela rolagem={rolagem} topo={topoTela} pe={<View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-end' }}><Campo accessibilityLabel="Escreva um comentário" value={t} onChangeText={setT} multiline maxLength={500} placeholder="Escreva um comentário" style={{ flex: 1, backgroundColor: C.cinza, maxHeight: 120 }} /><Botao t="Mandar" bg={C.azul} s={16} desligado={!t.trim()} onPress={mandar} /></View>}>
      <Post f={f} inteiro aoApagar={volta} />
    </Tela>
  )
}
