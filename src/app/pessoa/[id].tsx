import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, useWindowDimensions, View } from 'react-native'
import { pessoa } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Prato, Rosto } from '../../ui/arte'
import { CartaReceita } from '../../ui/carta'
import { avisa, Botao, confirma, denunciar, Foto, mensagem, T, Tela, Titulo, Toque, useTopo, volta, Voltar } from '../../ui/kit'
import { C, fundos } from '../../ui/tema'

export default function PessoaTela() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes, visitar } = useLoja(), topo = useTopo(), { width } = useWindowDimensions(), [aba, setAba] = useState<'receitas' | 'fotos'>('receitas'), [vindo, setVindo] = useState(true)
  // as públicas da pessoa vêm na hora; as da família já estão no aparelho
  useEffect(() => {
    let vale = true
    acoes.perfilDe(id).then(v => { if (vale) visitar(v) }).catch(() => {}).finally(() => { if (vale) setVindo(false) })
    return () => { vale = false }
  }, [id, acoes, visitar])
  const eu = id === e.eu, conheco = e.perfis.some(p => p.id === id), p = pessoa(e, id), bloqueada = e.bloqueios.some(b => b.alvo === id), cols = width >= 700 ? 4 : 2, lado = (width - 40 - 14 * (cols - 1)) / cols, quadro = (width - 40 - 2 * 8) / 3
  const topoTela = (dentro?: React.ReactNode) => <View style={{ backgroundColor: C.azul, paddingTop: topo, paddingHorizontal: 20, gap: 14 }}><View style={{ flexDirection: 'row' }}><Voltar /></View>{dentro}</View>
  if (!conheco) return <Tela topo={topoTela(<View style={{ height: 8 }} />)}>{vindo ? <ActivityIndicator color={C.azul} /> : <T>Este perfil não está disponível.</T>}</Tela>
  const rs = e.receitas.filter(r => r.dono === id).sort((a, b) => b.criado_em.localeCompare(a.criado_em)), fs = e.feitos.filter(f => f.quem === id).sort((a, b) => b.criado_em.localeCompare(a.criado_em)), curtidas = e.curtidas.filter(c => fs.some(f => f.id === c.feito_id)).length
  const numero = (n: number, um: string, mais: string) => <View style={{ alignItems: 'center', flex: 1 }}><Titulo s={26} c="#fff">{n}</Titulo><T s={14} c="#fff" style={{ textAlign: 'center' }}>{n === 1 ? um : mais}</T></View>
  const bloquear = async () => {
    if (!(await confirma(`Bloquear ${p.nome}?`, 'Vocês deixam de ver as receitas públicas um do outro, e as fotos e os comentários dessa pessoa somem para você.', 'Bloquear'))) return
    try { await acoes.bloquear(id, true); volta() } catch (x) { avisa(mensagem(x)) }
  }
  const link = (t: string, f: () => void) => <Toque rotulo={t} onPress={f} style={{ minHeight: 48, justifyContent: 'center', paddingHorizontal: 12 }}><T s={15} w={700} c={C.apagado}>{t}</T></Toque>
  return (
    <Tela topo={topoTela(<>
      <View pointerEvents="box-none" style={{ alignItems: 'center', gap: 6, marginTop: -44 }}><Rosto a={p.avatar} s={104} style={{ borderWidth: 4, borderColor: '#fff' }} /><Titulo c="#fff">{p.nome}</Titulo></View>
      <View style={{ flexDirection: 'row' }}>{numero(rs.length, 'receita', 'receitas')}{numero(fs.length, 'prato no feed', 'pratos no feed')}{numero(curtidas, 'água na boca', 'águas na boca')}</View>
      <View style={{ flexDirection: 'row', gap: 4 }}>{([['receitas', 'Receitas'], ['fotos', 'Pratos e fotos']] as const).map(([k, t]) => <Toque key={k} rotulo={t} ligado={aba === k} onPress={() => setAba(k)} style={{ flex: 1, height: 46, borderTopLeftRadius: 14, borderTopRightRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: aba === k ? '#fff' : C.azulEscuro }}><T s={15} w={700} c={aba === k ? C.tinta : '#fff'}>{t}</T></Toque>)}</View>
    </>)}>
      {eu ? <Botao t="Editar meu perfil" ic="pen" bg={C.ceu} fg={C.tinta} s={16} onPress={() => router.push('/perfil')} /> : null}
      {bloqueada ? <><T>Você bloqueou {p.nome}.</T><Botao t="Desbloquear" bg={C.azul} onPress={() => acoes.bloquear(id, false)} /></>
        : aba === 'receitas' ? rs.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 14, rowGap: 18 }}>{rs.map(r => <CartaReceita key={r.id} r={r} lado={lado} selo={eu} />)}</View> : <T>{eu ? 'Você ainda não guardou nenhuma receita.' : vindo ? 'Procurando receitas...' : `${p.nome} ainda não mostrou nenhuma receita para você.`}</T>
        : fs.length ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{fs.map(f => { const r = e.receitas.find(x => x.id === f.receita_id); return <Toque key={f.id} papel="link" rotulo={`Abrir ${f.titulo}`} onPress={() => router.push(`/feito/${f.id}`)} style={{ width: quadro, height: quadro, borderRadius: 14, overflow: 'hidden', backgroundColor: fundos[r?.cor ?? 'ceu'], alignItems: 'center', justifyContent: 'center' }}>{f.foto ? <Foto caminho={f.foto} rotulo="" style={{ width: '100%', height: '100%' }} /> : <Prato n={r?.arte ?? 'panela'} s={quadro - 10} />}</Toque> })}</View> : <T>{eu ? 'Mostre no feed o que você cozinhou e a foto aparece aqui.' : `${p.nome} ainda não postou nenhum prato.`}</T>}
      {eu || bloqueada ? null : <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 'auto' }}>{link('Bloquear', bloquear)}{link('Denunciar', () => denunciar(acoes, 'pessoa', id))}</View>}
    </Tela>
  )
}
