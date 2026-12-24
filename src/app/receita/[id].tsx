import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { de, duracao, ingredientes, pessoa, quantidade, textoDaReceita, versoes } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Ic, Prato, Rosto, Xadrez } from '../../ui/arte'
import { Audio } from '../../ui/audio'
import { Botao, confirma, Foto, Mao, Redondo, Sub, T, Tela, Titulo, Toque, useTopo, volta, Voltar, mandar } from '../../ui/kit'
import { C, fundos } from '../../ui/tema'

export default function ReceitaTela() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes } = useLoja(), topo = useTopo()
  const r = e.receitas.find(x => x.id === id)
  const [rende, setRende] = useState<number | null>(null), [feito, setFeito] = useState<Record<number, boolean>>({})
  if (!r) return <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar bg={C.cinza} /></View>}><T>Esta receita não está mais disponível para você.</T></Tela>
  const n = rende ?? r.rendimento, fator = n / r.rendimento, minha = r.dono === e.eu, vs = versoes(e, r).length, ings = ingredientes(e, r), dona = pessoa(e, r.dono)
  const salva = e.guardadas.some(g => g.receita_id === r.id), ped = e.pedidos.find(p => p.id === r.pedido_id), passo = r.rendimento >= 10 ? Math.max(1, Math.round(r.rendimento / 6)) : 1
  const linha = (ic: 'tree' | 'cam' | 'pen', t: string, vai: () => void) => <Toque papel="link" rotulo={t} onPress={vai} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.ceu }}><Ic n={ic} c={C.azul} /><T s={15} w={600} style={{ flex: 1 }}>{t}</T><Ic n="next" s={20} /></Toque>
  return (
    <Tela topo={
      <View style={{ height: 226 + topo, backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'flex-end' }}>
        {r.foto ? <Foto caminho={r.foto} rotulo={`Foto de ${r.titulo}`} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} /> : <><Xadrez /><Prato n={r.arte} s={236} /></>}
        <View style={{ position: 'absolute', left: 20, right: 20, top: topo, flexDirection: 'row', justifyContent: 'space-between' }}><Voltar /><View style={{ flexDirection: 'row', gap: 8 }}>
          {minha ? <Redondo ic="pen" rotulo="Editar receita" onPress={() => router.push(`/editar?id=${r.id}`)} /> : <Redondo ic="heart" rotulo={salva ? 'Tirar do meu livro' : 'Guardar no meu livro'} bg={salva ? C.vermelho : '#fff'} fg={salva ? '#fff' : C.tinta} onPress={() => acoes.guardar(r.id, !salva)} />}
          <Redondo ic="share" rotulo="Compartilhar" onPress={() => (minha ? router.push(`/compartilhar/${r.id}`) : mandar(textoDaReceita(e, r, true)))} /></View></View>
      </View>}
      pe={<Botao t="Começar a cozinhar" ic="play" onPress={() => router.push(`/cozinhar/${r.id}?fator=${fator}`)} />}>
      <View style={{ gap: 10 }}><Titulo>{r.titulo}</Titulo><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Rosto a={dona.avatar} s={36} nome={dona.nome} /><T s={15} style={{ flex: 1 }}>De <T s={15} w={700}>{de(e, r)}</T>{r.minutos ? `, ${duracao(r.minutos)}` : ''}</T></View></View>
      {linha('tree', vs > 1 ? `${vs} versões na família` : 'Fazer a sua versão', () => router.push(`/arvore/${r.id}`))}
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Sub>Ingredientes</Sub>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Redondo ic="minus" rotulo="Render menos" bg={C.amarelo} onPress={() => setRende(Math.max(1, n - passo))} /><T s={15} w={700} style={{ minWidth: 84, textAlign: 'center' }}>{n} {r.unidade}</T><Redondo ic="plus" rotulo="Render mais" bg={C.amarelo} onPress={() => setRende(Math.min(500, n + passo))} /></View></View>
      <View>{ings.map((i, k) => i.secreto && !i.n ? (
        <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, borderBottomWidth: 1, borderColor: C.linha }}><Ic n="lock" s={22} c={C.azul} /><T style={{ flex: 1, fontStyle: 'italic' }}>Ingrediente secreto da família</T></View>
      ) : (
        <Toque key={k} papel="checkbox" ligado={!!feito[k]} rotulo={`${quantidade(i, fator)} ${i.n}`} onPress={() => setFeito({ ...feito, [k]: !feito[k] })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingVertical: 6, borderBottomWidth: 1, borderColor: C.linha, opacity: feito[k] ? 0.6 : 1 }}>
          <View style={{ width: 22, height: 22, borderWidth: 2, borderColor: C.azul, borderRadius: 7, backgroundColor: feito[k] ? C.azul : '#fff', alignItems: 'center', justifyContent: 'center' }}>{feito[k] ? <Ic n="check" s={16} c="#fff" /> : null}</View>
          <T style={{ flex: 1, textDecorationLine: feito[k] ? 'line-through' : 'none' }}>{i.n}</T>{i.secreto ? <Ic n="lock" s={18} c={C.azul} /> : null}<T w={700} style={{ maxWidth: '45%', textAlign: 'right' }}>{quantidade(i, fator)}</T>
        </Toque>))}</View>
      {r.dica ? <View style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.amarelo }}><Rosto a={dona.avatar} s={36} /><Mao style={{ flex: 1 }}>{r.dica}</Mao></View> : null}
      {r.passos.length ? <Sub style={{ marginTop: 6 }}>Modo de fazer</Sub> : null}
      {r.passos.map((p, i) => <View key={i} style={{ flexDirection: 'row', gap: 12 }}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.azul, alignItems: 'center', justifyContent: 'center' }}><T s={15} w={800} c="#fff">{i + 1}</T></View><T style={{ flex: 1, paddingTop: 3 }}>{p.titulo ? <T w={700}>{p.titulo}. </T> : null}{p.texto}</T></View>)}
      {ped && (ped.audio || ped.resposta) ? <View style={{ padding: 14, borderRadius: 18, backgroundColor: C.rosa, gap: 10 }}><T w={700}>Na voz de {ped.para_nome}</T>{ped.audio ? <Audio caminho={ped.audio} segundos={ped.segundos} /> : null}{ped.resposta ? <Mao>“{ped.resposta}”</Mao> : null}</View> : null}
      {r.caderno && (minha || !ings.some(i => i.secreto && !i.n)) ? <View style={{ gap: 8 }}><Sub>A página do caderno</Sub><Foto caminho={r.caderno} rotulo="Foto da página do caderno" style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: 18 }} /></View> : null}
      {minha ? <Toque rotulo="Apagar receita" onPress={async () => { if (await confirma('Apagar esta receita?', 'Ela sai do seu livro e dos grupos. As versões que a família fez continuam.', 'Apagar')) { volta(); await acoes.apagarReceita(r.id) } }} style={{ alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 }}><T s={15} w={700} c={C.vermelho}>Apagar receita</T></Toque> : null}
    </Tela>
  )
}
