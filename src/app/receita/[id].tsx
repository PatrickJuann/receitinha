import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { alcance, de, duracao, ingredientes, partes, pessoa, versoes } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Ic, Prato, Rosto, Xadrez } from '../../ui/arte'
import { Audio } from '../../ui/audio'
import { Botao, confirma, denunciar, Foto, Mao, Redondo, Sub, T, Tela, Titulo, Toque, useTopo, volta, Voltar } from '../../ui/kit'
import { Medida } from '../../ui/medida'
import { C, fundos } from '../../ui/tema'

export default function ReceitaTela() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes } = useLoja(), topo = useTopo()
  const r = e.receitas.find(x => x.id === id)
  const [rende, setRende] = useState<number | null>(null), [feito, setFeito] = useState<Record<number, boolean>>({})
  if (!r) return <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar bg={C.cinza} /></View>}><T>Esta receita não está mais disponível para você.</T></Tela>
  const n = rende ?? r.rendimento, fator = n / r.rendimento, minha = r.dono === e.eu, vs = versoes(e, r).length, ings = ingredientes(e, r), dona = pessoa(e, r.dono)
  const salva = e.guardadas.some(g => g.receita_id === r.id), ped = e.pedidos.find(p => p.id === r.pedido_id), passo = r.rendimento >= 10 ? Math.max(1, Math.round(r.rendimento / 6)) : 1
  const nivel = alcance(e, r), daCasa = minha || e.receita_grupos.some(g => g.receita_id === r.id)
  const linha = (ic: 'tree' | 'cam' | 'pen', t: string, vai: () => void) => <Toque papel="link" rotulo={t} onPress={vai} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: C.ceu }}><Ic n={ic} c={C.azul} /><T s={15} w={600} style={{ flex: 1 }}>{t}</T><Ic n="next" s={20} /></Toque>
  return (
    <Tela topo={
      <View style={{ height: 226 + topo, backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'flex-end' }}>
        {r.foto ? <Foto caminho={r.foto} rotulo={`Foto de ${r.titulo}`} style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0 }} /> : <><Xadrez /><Prato n={r.arte} s={236} /></>}
        <View style={{ position: 'absolute', left: 20, right: 20, top: topo, flexDirection: 'row', justifyContent: 'space-between' }}><Voltar /><View style={{ flexDirection: 'row', gap: 8 }}>
          {minha ? <Redondo ic="pen" rotulo="Editar receita" onPress={() => router.push(`/editar?id=${r.id}`)} /> : <Redondo ic="heart" rotulo={salva ? 'Tirar do meu livro' : 'Guardar no meu livro'} bg={salva ? C.vermelho : '#fff'} fg={salva ? '#fff' : C.tinta} onPress={() => acoes.guardar(r.id, !salva)} />}
          <Redondo ic="share" rotulo="Compartilhar" onPress={() => router.push(minha ? `/compartilhar/${r.id}` : `/mandar/${r.id}`)} /></View></View>
        {minha ? <Toque rotulo="Trocar capa" onPress={() => router.push(`/capa/${r.id}`)} style={{ position: 'absolute', right: 20, bottom: 14, flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 22, backgroundColor: '#fff' }}><Ic n="paleta" s={20} /><T s={14} w={700}>Capa</T></Toque> : null}
      </View>}
      pe={<Botao t="Começar a cozinhar" ic="play" onPress={() => router.push(`/cozinhar/${r.id}?fator=${fator}`)} />}>
      <View style={{ gap: 10 }}><Titulo>{r.titulo}</Titulo><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
        <Toque papel="link" rotulo={`Ver o perfil de ${dona.nome}`} onPress={() => router.push(`/pessoa/${r.dono}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 44 }}><Rosto a={dona.avatar} s={36} /><T s={15} style={{ flex: 1 }}>De <T s={15} w={700}>{de(e, r)}</T>{r.minutos ? `, ${duracao(r.minutos)}` : ''}</T></Toque>
        {minha || nivel === 'publica' ? <Toque desligado={!minha} rotulo={{ publica: 'Receita pública', familia: 'Só a família vê', privada: 'Só você vê' }[nivel]} onPress={() => router.push(`/compartilhar/${r.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12, borderRadius: 12, backgroundColor: C.cinza, opacity: 1 }}><Ic n={({ publica: 'globe', familia: 'fam', privada: 'lock' } as const)[nivel]} s={18} /><T s={14} w={700}>{{ publica: 'Pública', familia: 'Família', privada: 'Só você' }[nivel]}</T></Toque> : null}</View></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Sub>Ingredientes</Sub>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}><Redondo ic="minus" rotulo="Render menos" bg={C.amarelo} onPress={() => setRende(Math.max(1, n - passo))} /><T s={15} w={700} style={{ minWidth: 84, textAlign: 'center' }}>{n} {r.unidade}</T><Redondo ic="plus" rotulo="Render mais" bg={C.amarelo} onPress={() => setRende(Math.min(500, n + passo))} /></View></View>
      <View>{ings.map((i, k) => i.secreto && !i.n ? (
        <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, borderBottomWidth: 1, borderColor: C.linha }}><Medida i={i} style={{ flex: 1 }} /><Ic n="lock" s={22} c={C.azul} /></View>
      ) : (
        <Toque key={k} papel="checkbox" ligado={!!feito[k]} rotulo={Object.values(partes(i, fator)).join(' ').trim()} onPress={() => setFeito({ ...feito, [k]: !feito[k] })} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingVertical: 6, borderBottomWidth: 1, borderColor: C.linha, opacity: feito[k] ? 0.6 : 1 }}>
          <Medida i={i} fator={fator} style={{ flex: 1, textDecorationLine: feito[k] ? 'line-through' : 'none' }} />{i.secreto ? <Ic n="lock" s={18} c={C.azul} /> : null}
          <View style={{ width: 26, height: 26, borderWidth: 2, borderColor: C.azul, borderRadius: 8, backgroundColor: feito[k] ? C.azul : '#fff', alignItems: 'center', justifyContent: 'center' }}>{feito[k] ? <Ic n="check" s={18} c="#fff" /> : null}</View>
        </Toque>))}</View>
      {r.dica ? <View style={{ flexDirection: 'row', gap: 12, padding: 14, borderRadius: 14, backgroundColor: C.amarelo }}><Rosto a={dona.avatar} s={36} /><Mao style={{ flex: 1 }}>{r.dica}</Mao></View> : null}
      {r.passos.length ? <Sub style={{ marginTop: 6 }}>Modo de fazer</Sub> : null}
      {r.passos.map((p, i) => <View key={i} style={{ flexDirection: 'row', gap: 12 }}><View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: C.azul, alignItems: 'center', justifyContent: 'center' }}><T s={15} w={800} c="#fff">{i + 1}</T></View><T style={{ flex: 1, paddingTop: 3 }}>{p.titulo ? <T w={700}>{p.titulo}. </T> : null}{p.texto}</T></View>)}
      <Botao t="Mandar no WhatsApp" ic="chat" bg={C.verde} s={16} onPress={() => router.push(`/mandar/${r.id}`)} />
      {linha('tree', vs > 1 ? `${vs} versões na família` : 'Fazer a sua versão', () => router.push(`/arvore/${r.id}`))}
      {ped && (ped.audio || ped.resposta) ? <View style={{ padding: 14, borderRadius: 18, backgroundColor: C.rosa, gap: 10 }}><T w={700}>Na voz de {ped.para_nome}</T>{ped.audio ? <Audio caminho={ped.audio} segundos={ped.segundos} /> : null}{ped.resposta ? <Mao>“{ped.resposta}”</Mao> : null}</View> : null}
      {r.caderno && daCasa && (minha || !ings.some(i => i.secreto && !i.n)) ? <View style={{ gap: 8 }}><Sub>A página do caderno</Sub><Foto caminho={r.caderno} rotulo="Foto da página do caderno" style={{ width: '100%', aspectRatio: 3 / 4, borderRadius: 18 }} /></View> : null}
      {minha ? <Toque rotulo="Apagar receita" onPress={async () => { if (await confirma('Apagar esta receita?', 'Ela sai do seu livro e dos grupos. As versões que a família fez continuam.', 'Apagar')) { volta(); await acoes.apagarReceita(r.id) } }} style={{ alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 }}><T s={15} w={700} c={C.vermelho}>Apagar receita</T></Toque>
        : <Toque rotulo="Denunciar receita" onPress={() => denunciar(acoes, 'receita', r.id)} style={{ alignSelf: 'center', minHeight: 48, justifyContent: 'center', paddingHorizontal: 16 }}><T s={15} w={700} c={C.apagado}>Denunciar receita</T></Toque>}
    </Tela>
  )
}
