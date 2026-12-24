import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useRef, useState, type ComponentRef } from 'react'
import { ActivityIndicator, ScrollView, View } from 'react-native'
import { pessoa, relogio } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Ic, Prato, Rosto } from '../ui/arte'
import { useFala } from '../ui/fala'
import { avisa, Botao, mensagem, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { C } from '../ui/tema'

export default function Falar() {
  const { pedido } = useLocalSearchParams<{ pedido?: string }>(), { e, acoes, porRascunho, modo } = useLoja(), topo = useTopo(), f = useFala(), [lendo, setLendo] = useState(false)
  const p = e.pedidos.find(x => x.id === pedido), quem = p ? pessoa(e, p.de) : null, papel = useRef<ComponentRef<typeof ScrollView>>(null)
  useEffect(() => { papel.current?.scrollToEnd({ animated: true }) }, [f.texto])
  const pronto = async () => {
    f.para()
    const fala = modo === 'demo' ? f.exemplo : f.texto.trim()
    if (!fala) return avisa('Não ouvi nada. Toque no microfone e fale de novo.')
    setLendo(true)
    try { const lida = await acoes.ler({ texto: fala }); porRascunho({ lida, fala, pedido_id: p?.id, exemplo: modo === 'demo' }); router.replace('/editar') } catch (x) { avisa(mensagem(x)); setLendo(false) }
  }
  if (lendo) return <View style={{ flex: 1, backgroundColor: C.amarelo, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 30 }}><Prato n="panela" s={220} /><Titulo s={32} style={{ textAlign: 'center' }}>Escrevendo a receita</Titulo><ActivityIndicator size="large" color={C.tinta} /></View>
  return (
    <Tela bg={C.azul} rola={false} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar ic="x" rotulo="Fechar" /></View>}>
      {p && quem ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: C.azulEscuro, borderRadius: 20, padding: 14 }}><Rosto a={quem.avatar} s={56} /><View style={{ flex: 1 }}><T s={15} c="#fff">{quem.nome} quer aprender</T><T s={20} w={700} c="#fff">{p.texto}</T></View></View> : null}
      {f.ouvindo ? <>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.coral }} /><Titulo s={30} c="#fff" style={{ flex: 1 }}>Estou ouvindo</Titulo><T s={18} w={700} c="#fff">{relogio(f.seg)}</T></View>
        <View style={{ flex: 1, backgroundColor: '#fff', borderRadius: 24, overflow: 'hidden' }}><ScrollView ref={papel} contentContainerStyle={{ padding: 20 }}><T s={22} w={500}>{f.texto || 'Pode falar.'}</T></ScrollView></View>
        <Botao t="Pronto, terminei" bg={C.amarelo} fg={C.tinta} s={20} style={{ minHeight: 68 }} onPress={pronto} />
        <Toque rotulo="Começar de novo" onPress={f.comeca} style={{ minHeight: 48, alignItems: 'center', justifyContent: 'center' }}><T w={700} c="#fff">Começar de novo</T></Toque>
      </> : <>
        <Titulo s={p ? 34 : 40} c="#fff">Conte como você faz</Titulo><T s={18} c="#fff">Fale do seu jeito, sem se preocupar com a ordem. O app escreve a receita para você.</T>
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', gap: 16 }}>
          <Toque rotulo="Começar a falar" onPress={f.comeca} style={{ width: 172, height: 172, borderRadius: 86, borderWidth: 12, borderColor: C.azulEscuro, backgroundColor: C.amarelo, alignItems: 'center', justifyContent: 'center' }}><Ic n="mic" s={76} /></Toque>
          <T s={22} w={700} c="#fff">Toque e comece a falar</T>
        </View>
      </>}
    </Tela>
  )
}
