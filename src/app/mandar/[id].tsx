import { useLocalSearchParams } from 'expo-router'
import * as Sharing from 'expo-sharing'
import { useRef, useState, type ComponentRef } from 'react'
import { Platform, View } from 'react-native'
import { ingredientes, textoDaReceita } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Cartao } from '../../ui/cartao'
import { avisa, Botao, mandar, T, Tela, Titulo, useTopo, useUrl, Voltar, zap } from '../../ui/kit'
import { C } from '../../ui/tema'

export default function Mandar() {
  // segredo: qual ingrediente esconder, quando a pessoa acabou de escolher e ainda não guardou
  const { id, segredo } = useLocalSearchParams<{ id: string; segredo?: string }>(), { e } = useLoja(), topo = useTopo(), cartao = useRef<ComponentRef<typeof View>>(null), r = e.receitas.find(x => x.id === id), url = useUrl('fotos', r?.foto), [foto, setFoto] = useState<'vindo' | 'ok' | 'falhou'>('vindo')
  if (!r) return null
  const novo = segredo === undefined ? null : segredo === '' ? -1 : Number(segredo)
  const ings = (novo === null ? r.ingredientes : ingredientes(e, r)).map((i, k) => { const s = novo === null ? !!i.secreto : k === novo || !i.n; return s ? { q: null, u: '', n: '', secreto: true } : { q: i.q, u: i.u, n: i.n } }), texto = textoDaReceita(e, { ...r, ingredientes: ings }, true)
  const imagem = async () => {
    if (Platform.OS === 'web') return avisa('No navegador o cartão não sai como imagem. No celular ele vai direto para a conversa.')
    const { captureRef } = (require('react-native-view-shot') as typeof import('react-native-view-shot'))
    const arquivo = await captureRef(cartao, { format: 'jpg', quality: 0.92, result: 'tmpfile', fileName: 'receita' })
    await Sharing.shareAsync(arquivo, { mimeType: 'image/jpeg', UTI: 'public.jpeg', dialogTitle: `Mandar ${r.titulo}` })
  }
  return (
    <Tela bg={C.ceu} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>}
      pe={<><Botao t="Mandar o texto no WhatsApp" ic="chat" bg={C.verde} onPress={() => zap(texto)} /><Botao t="Mandar este cartão como imagem" ic="share" bg="#fff" fg={C.tinta} borda desligado={!!r.foto && foto === 'vindo'} onPress={imagem} /><Botao t="Outro aplicativo" bg="transparent" fg={C.tinta} style={{ minHeight: 44 }} s={15} onPress={() => mandar(texto)} /></>}>
      <Titulo s={30}>Mandar no WhatsApp</Titulo>
      <T>Mande a receita escrita ou este cartão. Quem recebe não precisa ter o app.{ings.some(i => i.secreto) ? ' O ingrediente secreto vai escondido.' : ''}</T>
      <View ref={cartao} collapsable={false} style={{ backgroundColor: C.ceu }}><Cartao e={e} r={r} ings={ings} foto={r.foto && foto !== 'falhou' ? url : null} pronta={ok => setFoto(ok ? 'ok' : 'falhou')} /></View>
    </Tela>
  )
}
