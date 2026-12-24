import { useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { ingredientes } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Prato, Xadrez } from '../../ui/arte'
import { EscolheCapa } from '../../ui/capa'
import { pegarFoto } from '../../ui/imagem'
import { avisa, Botao, Foto, mensagem, T, Tela, Titulo, useTopo, volta, Voltar } from '../../ui/kit'
import { C, fundos } from '../../ui/tema'

// trocar só a capa, sem abrir a receita inteira para editar
export default function Capa() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes } = useLoja(), topo = useTopo(), r = e.receitas.find(x => x.id === id)
  const [arte, setArte] = useState(r?.arte ?? 'panela'), [cor, setCor] = useState(r?.cor ?? 'rosa'), [foto, setFoto] = useState(r?.foto ?? null), [local, setLocal] = useState<string | null>(null)
  if (!r || r.dono !== e.eu) return null
  const guardar = async () => {
    const { titulo, categoria, de_quem, da_vo, rendimento, unidade, minutos, passos, dica, caderno, mudanca } = r
    await acoes.salvarReceita({ titulo, categoria, de_quem, da_vo, rendimento, unidade, minutos, passos, dica, caderno, mudanca, ingredientes: ingredientes(e, r), arte, cor, foto: local ? await acoes.enviar('fotos', local) : foto }, r.id); volta()
  }
  const pega = async (de: 'camera' | 'galeria') => { try { const u = await pegarFoto(de); if (u) setLocal(u) } catch (x) { avisa(mensagem(x)) } }
  const imagem = local ?? foto
  return (
    <Tela topo={<View style={{ height: 210 + topo, backgroundColor: fundos[cor] ?? C.rosa, alignItems: 'center', justifyContent: 'flex-end' }}>
      {imagem ? <Foto caminho={imagem} rotulo="Foto da capa" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} /> : <><Xadrez /><Prato n={arte} s={216} /></>}<View style={{ position: 'absolute', left: 20, top: topo }}><Voltar /></View></View>}
      pe={<Botao t="Guardar capa" onPress={guardar} />}>
      <Titulo s={30}>Capa de {r.titulo}</Titulo>
      {imagem ? <T s={15}>Se você escolher um desenho, a foto sai da capa.</T> : null}
      <EscolheCapa arte={imagem ? '' : arte} cor={cor} categoria={r.categoria} onCor={setCor} onArte={a => { setArte(a); setFoto(null); setLocal(null) }} />
      <View style={{ flexDirection: 'row', gap: 10 }}><Botao t="Tirar foto" ic="cam" s={16} bg={C.cinza} fg={C.tinta} style={{ flex: 1 }} onPress={() => pega('camera')} /><Botao t="Da galeria" s={16} bg={C.cinza} fg={C.tinta} style={{ flex: 1 }} onPress={() => pega('galeria')} /></View>
    </Tela>
  )
}
