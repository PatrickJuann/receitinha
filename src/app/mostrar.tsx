import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { panelaAtual, receitasDoGrupo } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Prato } from '../ui/arte'
import { pegarFoto } from '../ui/imagem'
import { avisa, Botao, Campo, Chip, Foto, mensagem, T, Tela, Titulo, useTopo, volta, Voltar } from '../ui/kit'
import { C, fundos } from '../ui/tema'

export default function Mostrar() {
  const q = useLocalSearchParams<{ receita?: string; panela?: string }>(), { e, grupo, escolherGrupo, acoes } = useLoja(), topo = useTopo()
  const [uri, setUri] = useState<string | null>(null), [recado, setRecado] = useState(''), [rec, setRec] = useState(q.receita ?? null), [nome, setNome] = useState('')
  if (!grupo) return null
  const r = e.receitas.find(x => x.id === rec), p = panelaAtual(e, grupo), na = p && (q.panela === p.id || (r && p.receita_id === r.id)) ? p : null, titulo = r?.titulo ?? na?.titulo ?? nome.trim()
  const foto = async (de: 'camera' | 'galeria') => { try { const u = await pegarFoto(de); if (u) setUri(u) } catch (x) { avisa(mensagem(x)) } }
  const postar = async () => {
    if (!titulo) return avisa('Conte o que você fez.')
    await acoes.postarFeito({ grupo_id: grupo, receita_id: r?.id ?? null, panela_id: na?.id ?? null, titulo: titulo.slice(0, 120), foto: uri ? await acoes.enviar('fotos', uri) : null, recado: recado.trim().slice(0, 200) })
    if (q.panela) volta(); else router.dismissTo('/familia')
  }
  return (
    <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar ic="x" rotulo="Fechar" bg={C.cinza} /></View>} pe={<Botao t="Mostrar pra família" onPress={postar} />}>
      <Titulo>{titulo ? `Como ficou: ${titulo}` : 'O que saiu do forno?'}</Titulo>
      <View style={{ height: 240, borderRadius: 22, overflow: 'hidden', backgroundColor: fundos[r?.cor ?? 'rosa'], alignItems: 'center', justifyContent: 'center' }}>{uri ? <Foto caminho={uri} rotulo="Sua foto" style={{ width: '100%', height: '100%' }} /> : <Prato n={r?.arte ?? 'panela'} s={200} />}</View>
      <View style={{ flexDirection: 'row', gap: 10 }}><Botao t="Tirar foto" ic="cam" bg={C.tinta} style={{ flex: 1 }} onPress={() => foto('camera')} /><Botao t="Da galeria" bg={C.cinza} fg={C.tinta} style={{ flex: 1 }} onPress={() => foto('galeria')} /></View>
      {!q.receita && !q.panela ? <><T w={700}>Qual receita?</T><ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>{receitasDoGrupo(e, grupo).map(x => <Chip key={x.id} t={x.titulo} on={rec === x.id} onPress={() => setRec(rec === x.id ? null : x.id)} />)}</ScrollView>{r ? null : <Campo accessibilityLabel="Outra coisa" value={nome} onChangeText={setNome} placeholder="Ou escreva o que fez" maxLength={120} style={{ backgroundColor: C.cinza }} />}</> : null}
      <Campo accessibilityLabel="Recado" value={recado} onChangeText={setRecado} multiline placeholder="Um recado. Ex.: Faltou louro, mas ficou bom" maxLength={200} style={{ backgroundColor: C.cinza, minHeight: 80 }} />
      {e.grupos.length > 1 && !q.panela ? <><T w={700}>Para qual grupo?</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{e.grupos.map(g => <Chip key={g.id} t={g.nome} on={g.id === grupo} onPress={() => escolherGrupo(g.id)} />)}</View></> : null}
    </Tela>
  )
}
