import { router, useLocalSearchParams } from 'expo-router'
import { useRef, useState, type ComponentRef } from 'react'
import { ScrollView, View } from 'react-native'
import { escreverIngrediente, escreverPasso, ingredientes, lerIngrediente, lerPasso, pessoa } from '../dados/contas'
import { porExtenso } from '../dados/abreviacoes'
import { useLoja } from '../dados/loja'
import type { Categoria } from '../dados/tipos'
import { arteDe, Ic, Prato } from '../ui/arte'
import { EscolheCapa } from '../ui/capa'
import { pegarFoto } from '../ui/imagem'
import { avisa, Botao, Campo, Chip, Foto, Mao, mensagem, Sub, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { Linhas, nova, type Linha } from '../ui/linhas'
import { C, fundos } from '../ui/tema'

const Rot = ({ children }: { children: string }) => <T s={15} w={700} style={{ marginBottom: -8 }}>{children}</T>

export default function Editar() {
  const { id, versao } = useLocalSearchParams<{ id?: string; versao?: string }>(), { e, acoes, rascunho, porRascunho } = useLoja(), topo = useTopo()
  const base = e.receitas.find(r => r.id === (id ?? versao)), [ini] = useState(id || versao ? null : rascunho), L = ini?.lida
  const [ing0] = useState(() => base ? ingredientes(e, base).filter(i => i.n).map(i => nova(escreverIngrediente(i), i.secreto)) : L ? L.ingredientes.map(t => nova(porExtenso(t))) : [nova(), nova(), nova()])
  const [titulo, setTitulo] = useState(base ? base.titulo : (L?.titulo ?? '')), [cat, setCat] = useState<Categoria>(base?.categoria ?? L?.categoria ?? 'salgado')
  const [deQuem, setDeQuem] = useState(versao ? '' : (base?.de_quem ?? ini?.de_quem ?? '')), daVo = versao ? false : (base?.da_vo ?? false)
  const [rende, setRende] = useState(String(base?.rendimento ?? L?.rendimento ?? 4)), [unidade, setUnidade] = useState(base?.unidade ?? L?.unidade ?? 'porções'), [min, setMin] = useState(String(base?.minutos ?? L?.minutos ?? ''))
  const [ings, setIngs] = useState<Linha[]>(() => ing0), [passos, setPassos] = useState<Linha[]>(() => (base ? base.passos.map(p => nova(escreverPasso(p))) : L?.passos.length ? L.passos.map(t => nova(porExtenso(t, true))) : [nova()]))
  const [dica, setDica] = useState(base?.dica ?? L?.dica ?? ''), [mudanca, setMudanca] = useState(versao ? '' : (base?.mudanca ?? '')), [cor, setCor] = useState(base?.cor ?? 'rosa'), [foto, setFoto] = useState<string | null>(versao ? null : (base?.foto ?? null)), [local, setLocal] = useState<string | null>(null)
  const [duvidas, setDuvidas] = useState(() => (L?.duvidas ?? []).filter(d => ing0[d.ingrediente]).map(d => ({ ...d, opcoes: d.opcoes.map(o => porExtenso(o)), k: ing0[d.ingrediente].k, escolha: -1 })))
  const [verFala, setVerFala] = useState(false), ped = id ? undefined : e.pedidos.find(p => p.id === ini?.pedido_id && p.para === e.eu)
  const caderno = versao ? null : (base?.caderno ?? ini?.caderno ?? null)

  // enquanto ninguém escolhe, o desenho acompanha o nome da receita
  const [escolhida, setEscolhida] = useState(base && base.arte !== arteDe(base.titulo, base.categoria) ? base.arte : null), arte = escolhida ?? arteDe(titulo, cat)
  const lista = useRef<ComponentRef<typeof ScrollView>>(null), rolou = useRef({ y: 0, max: 0, topo: 0, alto: 0 }), [parada, setParada] = useState(false)
  const [rola] = useState(() => ({
    anda: (dy: number) => { const r = rolou.current, y = Math.max(0, Math.min(r.max, r.y + dy)), foi = y - r.y; r.y = y; lista.current?.scrollTo({ y, animated: false }); return foi },
    trava: setParada, area: () => ({ topo: rolou.current.topo, pe: rolou.current.topo + rolou.current.alto }),
  }))
  const salvar = async () => {
    const t = titulo.trim(), I = ings.filter(l => l.t.trim()).map(l => ({ ...lerIngrediente(l.t), ...(l.secreto ? { secreto: true } : {}) })), P = passos.filter(l => l.t.trim()).map(l => lerPasso(l.t))
    if (!t) return avisa('Dê um nome para a receita.')
    if (!I.length) return avisa('Escreva pelo menos um ingrediente.')
    const n = Math.round(Number(rende.replace(',', '.'))), m = Math.round(Number(min))
    // quem fez a versão sem saber o segredo fica sem ele; quem edita a própria receita não chega aqui sem saber
    const k = await acoes.salvarReceita({
      titulo: t.slice(0, 120), categoria: cat, de_quem: deQuem.trim().slice(0, 60), da_vo: daVo, rendimento: n >= 1 && n <= 500 ? n : 4, unidade: unidade.trim().slice(0, 30) || 'porções', minutos: m >= 1 && m <= 10000 ? m : null,
      ingredientes: I, passos: P, dica: dica.trim().slice(0, 500), arte: escolhida ?? arteDe(t, cat), cor, foto: local ? await acoes.enviar('fotos', local) : foto, caderno, mudanca: mudanca.trim().slice(0, 200),
      ...(id ? {} : { origem_id: versao ?? null, pedido_id: ini?.pedido_id ?? null }),
    }, id)
    // a receita pedida já vai para o grupo de quem pediu
    if (ped) { await acoes.compartilhar(k, [ped.grupo_id], null, false); await acoes.responder(ped.id, { audio: null, segundos: null, texto: ini?.fala ?? t }) }
    porRascunho(null)
    if (id) router.back(); else router.replace(`/receita/${k}`)
  }
  const trocaFoto = async (de: 'camera' | 'galeria') => { try { const u = await pegarFoto(de); if (u) setLocal(u) } catch (x) { avisa(mensagem(x)) } }
  return (
    <Tela rolagem={lista} parada={parada} aoRolar={r => { if (parada) rolou.current = { ...r, y: rolou.current.y }; else rolou.current = r }} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: caderno && L ? C.choco : C.branco, gap: 12 }}><Voltar bg={caderno && L ? '#fff' : C.cinza} />{caderno && L ? <Foto caminho={caderno} rotulo="Página do caderno" style={{ height: 200, borderRadius: 14 }} /> : null}</View>}
      pe={<Botao t={id ? 'Guardar mudanças' : ped ? `Guardar e mandar para ${pessoa(e, ped.de).nome}` : 'Guardar no meu livro'} onPress={salvar} />}>
      <Titulo s={30}>{id ? 'Editar receita' : versao ? 'A sua versão' : L ? (caderno ? 'Li o caderno. Confere?' : ini?.fala ? 'Escrevi o que você contou. Confere?' : 'Achei a receita. Confere?') : 'Nova receita'}</Titulo>
      {ini?.exemplo ? <View style={{ padding: 14, borderRadius: 14, backgroundColor: C.ceu }}><T s={15}>{ini.fala ? 'Isto é uma simulação: a fala e o bolo são de exemplo.' : 'Na família de exemplo a leitura não acontece de verdade: este é um pudim de mentirinha. Com a sua conta, a IA lê a sua foto ou o seu link.'}</T></View> : null}
      {ini?.fala ? <Toque rotulo={verFala ? 'Esconder o que você falou' : 'Ver o que você falou'} onPress={() => setVerFala(!verFala)} style={{ backgroundColor: C.rosa, borderRadius: 16, padding: 14, gap: 8 }}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Ic n="mic" s={22} /><T w={700} style={{ flex: 1 }}>{verFala ? 'O que você falou' : 'Ver o que você falou'}</T></View>{verFala ? <Mao>“{ini.fala}”</Mao> : null}</Toque> : null}
      {versao && base ? <T s={15}>Partindo de {base.titulo}, de {base.de_quem || pessoa(e, base.dono).nome}. Mude o que quiser: a original continua igual.</T> : null}
      {duvidas.map((d, i) => (
        <View key={d.k} style={{ backgroundColor: C.amarelo, borderRadius: 18, padding: 14, gap: 10 }}><T s={17} w={700}>{d.pergunta}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {d.opcoes.map((o, j) => <Chip key={o} t={o} on={d.escolha === j} bg="#fff" onPress={() => { setDuvidas(duvidas.map((x, y) => (y === i ? { ...x, escolha: j } : x))); setIngs(ings.map(l => (l.k === d.k ? { ...l, t: o } : l))) }} />)}
          <Chip t="Deixar como está" on={false} bg="#fff" onPress={() => setDuvidas(duvidas.filter((_, y) => y !== i))} /></View></View>
      ))}
      <Rot>Nome</Rot><Campo accessibilityLabel="Nome da receita" value={titulo} onChangeText={setTitulo} placeholder="Ex.: Bolo de fubá" maxLength={120} style={{ backgroundColor: C.cinza }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{([['salgado', 'Salgado'], ['doce', 'Doce'], ['bebida', 'Bebida']] as const).map(([k, t]) => <Chip key={k} t={t} on={cat === k} onPress={() => setCat(k)} />)}</View>
      <Rot>De quem é</Rot><Campo accessibilityLabel="De quem é a receita" value={deQuem} onChangeText={setDeQuem} placeholder="Sua, ou de quem ensinou" maxLength={60} style={{ backgroundColor: C.cinza }} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ width: 76, gap: 6 }}><T s={15} w={700}>Rende</T><Campo accessibilityLabel="Quanto rende" value={rende} onChangeText={setRende} keyboardType="number-pad" maxLength={3} style={{ backgroundColor: C.cinza }} /></View>
        <View style={{ flex: 1, gap: 6 }}><T s={15} w={700}>O quê</T><Campo accessibilityLabel="Unidade do rendimento" value={unidade} onChangeText={setUnidade} maxLength={30} style={{ backgroundColor: C.cinza }} /></View>
        <View style={{ width: 96, gap: 6 }}><T s={15} w={700}>Minutos</T><Campo accessibilityLabel="Tempo em minutos" value={min} onChangeText={setMin} keyboardType="number-pad" maxLength={4} style={{ backgroundColor: C.cinza }} /></View>
      </View>
      <Sub>Ingredientes</Sub><T s={14} c={C.apagado} style={{ marginTop: -8 }}>Segure nos dois risquinhos e arraste para mudar a ordem.</T><Linhas v={ings} muda={setIngs} rola={rola} dica="Ex.: 2 xícaras de farinha" mais="Mais um ingrediente" />
      <Sub>Modo de fazer</Sub><Linhas v={passos} muda={setPassos} rola={rola} dica="Ex.: Asse: 40 minutos a 180 °C" mais="Mais um passo" varias />
      <Rot>Um recado para quem for fazer</Rot><Campo accessibilityLabel="Dica" multiline value={dica} onChangeText={setDica} placeholder="Ex.: Não abre o forno antes da hora!" maxLength={500} style={{ backgroundColor: C.cinza, minHeight: 80 }} />
      {versao || base?.origem_id ? <><Rot>O que você mudou e por quê</Rot><Campo accessibilityLabel="O que mudou" multiline value={mudanca} onChangeText={setMudanca} placeholder="Ex.: Troquei o óleo por iogurte" maxLength={200} style={{ backgroundColor: C.cinza }} /></> : null}
      <Sub>Capa</Sub>
      <View style={{ height: 170, borderRadius: 18, overflow: 'hidden', backgroundColor: fundos[cor], alignItems: 'center', justifyContent: 'center' }}>{local ? <Foto caminho={local} rotulo="Foto nova" style={{ width: '100%', height: '100%' }} /> : foto ? <Foto caminho={foto} rotulo="Foto da receita" style={{ width: '100%', height: '100%' }} /> : <Prato n={arte} s={160} />}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Chip t="Tirar foto" on={false} onPress={() => trocaFoto('camera')} /><Chip t="Da galeria" on={false} onPress={() => trocaFoto('galeria')} />{local || foto ? <Chip t="Usar desenho" on={false} onPress={() => { setLocal(null); setFoto(null) }} /> : null}</View>
      {local || foto ? null : <EscolheCapa arte={arte} cor={cor} categoria={cat} onArte={setEscolhida} onCor={setCor} />}
    </Tela>
  )
}
