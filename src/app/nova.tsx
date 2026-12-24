import { router } from 'expo-router'
import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { permiteIA } from '../dados/legal'
import { useLoja, type Rascunho } from '../dados/loja'
import { Ic, Prato } from '../ui/arte'
import type { Icone } from '../ui/desenhos'
import { pegarFoto } from '../ui/imagem'
import { avisa, Botao, Campo, mensagem, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { C } from '../ui/tema'

const Jeito = ({ ic, t, s, bg, fg = C.tinta, onPress }: { ic: Icone; t: string; s: string; bg: string; fg?: string; onPress: () => void }) => (
  <Toque rotulo={`${t}. ${s}`} onPress={onPress} style={{ flexDirection: 'row', alignItems: 'center', gap: 16, paddingHorizontal: 18, minHeight: 88, borderRadius: 22, backgroundColor: bg }}>
    <View style={{ width: 52, height: 52, borderRadius: 26, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Ic n={ic} s={28} /></View><View style={{ flex: 1 }}><T s={18} w={700} c={fg}>{t}</T><T s={15} c={fg}>{s}</T></View>
  </Toque>
)
export default function Nova() {
  const { e, acoes, porRascunho, modo } = useLoja(), topo = useTopo(), [lendo, setLendo] = useState(''), [abre, setAbre] = useState<'' | 'foto' | 'link'>(''), [link, setLink] = useState('')
  const vai = (r: Rascunho | null) => { porRascunho(r); router.replace('/editar') }
  const doCaderno = async (de: 'camera' | 'galeria') => {
    try {
      if (modo === 'conta' && !(await permiteIA(e.eu))) return
      const uri = await pegarFoto(de, 2000)
      if (!uri) return
      setLendo('Lendo a letra do caderno')
      const caderno = await acoes.enviar('fotos', uri)
      try { vai({ caderno, exemplo: modo === 'demo', lida: await acoes.ler({ foto: caderno }) }) } catch (x) { avisa(`${mensagem(x)} A foto ficou guardada, e você pode digitar a receita.`); vai({ caderno }) }
    } catch (x) { avisa(mensagem(x)) } finally { setLendo('') }
  }
  const daInternet = async () => {
    const m = link.trim().match(/https?:\/\/\S+/i)?.[0] ?? (/^[\w-]+(\.[\w-]+)+\/?\S*$/.test(link.trim()) ? 'https://' + link.trim() : null)
    if (!m) return avisa('Cole o endereço completo da receita.')
    if (modo === 'conta' && !(await permiteIA(e.eu))) return
    setLendo('Buscando a receita no site')
    try { vai({ exemplo: modo === 'demo', lida: await acoes.ler({ link: m }) }) } catch (x) { avisa(mensagem(x)) } finally { setLendo('') }
  }
  if (lendo) return <View style={{ flex: 1, backgroundColor: C.amarelo, alignItems: 'center', justifyContent: 'center', gap: 20, padding: 30 }}><Prato n="panela" s={220} /><Titulo s={32} style={{ textAlign: 'center' }}>{lendo}</Titulo><ActivityIndicator size="large" color={C.tinta} /><T style={{ textAlign: 'center' }}>Pode levar até um minuto.</T></View>
  return (
    <Tela bg={C.amarelo} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar ic="x" rotulo="Fechar" bg={C.tinta} fg="#fff" /></View>}>
      <Titulo s={40}>Como está a receita hoje?</Titulo><T s={17}>Traga do jeito que tiver. O app organiza ingredientes e passos.</T>
      <Jeito ic="cam" t="No caderno" s="A foto vira receita" bg={C.vermelho} fg="#fff" onPress={() => setAbre(abre === 'foto' ? '' : 'foto')} />
      {abre === 'foto' ? <View style={{ flexDirection: 'row', gap: 10 }}><Botao t="Tirar foto" bg={C.tinta} style={{ flex: 1 }} onPress={() => doCaderno('camera')} /><Botao t="Da galeria" bg="#fff" fg={C.tinta} style={{ flex: 1 }} onPress={() => doCaderno('galeria')} /></View> : null}
      <Jeito ic="mic" t="Vou falar" s="Conte em voz alta, o app escreve" bg={C.azul} fg="#fff" onPress={() => router.replace('/falar')} />
      <Jeito ic="link" t="Na internet" s="Cole o link do site" bg="#fff" onPress={() => setAbre(abre === 'link' ? '' : 'link')} />
      {abre === 'link' ? <View style={{ gap: 10 }}><Campo accessibilityLabel="Endereço da receita" placeholder="https://" value={link} onChangeText={setLink} autoCapitalize="none" autoCorrect={false} keyboardType="url" /><Botao t="Buscar receita" bg={C.tinta} onPress={daInternet} /></View> : null}
      <Jeito ic="pen" t="Vou digitar" s="Comece numa página em branco" bg="#fff" onPress={() => vai(null)} />
      <View style={{ marginTop: 'auto', flexDirection: 'row', alignItems: 'center', gap: 12 }}><Ic n="lock" s={22} /><T s={15} style={{ flex: 1 }}>Só você vê, até escolher com quem compartilhar.</T></View>
    </Tela>
  )
}
