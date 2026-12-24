import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { escreverIngrediente, escreverPasso, ingredientes, lerIngrediente, lerPasso, pessoa } from '../dados/contas'
import { useLoja } from '../dados/loja'
import type { Categoria } from '../dados/tipos'
import { arteDe, Ic, Prato } from '../ui/arte'
import { pegarFoto } from '../ui/imagem'
import { avisa, Botao, Campo, Chip, Foto, mensagem, Redondo, Sub, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { C, fundos } from '../ui/tema'

type Linha = { k: number; t: string; secreto?: boolean }
let conta = 0
const nova = (t = '', secreto?: boolean): Linha => ({ k: ++conta, t, secreto })
const Linhas = ({ v, muda, dica, mais, varias }: { v: Linha[]; muda: (l: Linha[]) => void; dica: string; mais: string; varias?: boolean }) => (
  <View style={{ gap: 8 }}>
    {v.map((l, i) => (
      <View key={l.k} style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        {l.secreto ? <Ic n="lock" s={20} c={C.azul} /> : null}
        <Campo accessibilityLabel={`${dica} ${i + 1}`} multiline value={l.t} placeholder={i === 0 ? dica : ''} style={{ flex: 1, backgroundColor: C.cinza, minHeight: varias ? 76 : 50 }}
          onChangeText={t => { const p = t.split('\n').map(x => x.trimStart()); if (p.length > 1) { const r = p.slice(1).filter(Boolean); muda([...v.slice(0, i), { ...l, t: p[0] }, ...(r.length ? r : ['']).map(x => nova(x)), ...v.slice(i + 1)]) } else muda(v.map(x => (x.k === l.k ? { ...x, t } : x))) }} />
        <Redondo ic="x" rotulo="Tirar linha" bg="transparent" fg={C.apagado} onPress={() => muda(v.length > 1 ? v.filter(x => x.k !== l.k) : [nova()])} />
      </View>
    ))}
    <Toque rotulo={mais} onPress={() => muda([...v, nova()])} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 }}><Ic n="plus" s={20} c={C.azul} /><T w={700} c={C.azul}>{mais}</T></Toque>
  </View>
)
const Rot = ({ children }: { children: string }) => <T s={15} w={700} style={{ marginBottom: -8 }}>{children}</T>

export default function Editar() {
  const { id, versao } = useLocalSearchParams<{ id?: string; versao?: string }>(), { e, acoes, rascunho, porRascunho } = useLoja(), topo = useTopo()
  const base = e.receitas.find(r => r.id === (id ?? versao)), [ini] = useState(id || versao ? null : rascunho), L = ini?.lida
  const [ing0] = useState(() => base ? ingredientes(e, base).filter(i => i.n).map(i => nova(escreverIngrediente(i), i.secreto)) : L ? L.ingredientes.map(t => nova(t)) : [nova(), nova(), nova()])
  const [titulo, setTitulo] = useState(base ? base.titulo : (L?.titulo ?? '')), [cat, setCat] = useState<Categoria>(base?.categoria ?? L?.categoria ?? 'salgado')
  const [deQuem, setDeQuem] = useState(versao ? '' : (base?.de_quem ?? ini?.de_quem ?? '')), [daVo, setDaVo] = useState(versao ? false : (base?.da_vo ?? false))
  const [rende, setRende] = useState(String(base?.rendimento ?? L?.rendimento ?? 4)), [unidade, setUnidade] = useState(base?.unidade ?? L?.unidade ?? 'porções'), [min, setMin] = useState(String(base?.minutos ?? L?.minutos ?? ''))
  const [ings, setIngs] = useState<Linha[]>(() => ing0), [passos, setPassos] = useState<Linha[]>(() => (base ? base.passos.map(p => nova(escreverPasso(p))) : L?.passos.length ? L.passos.map(t => nova(t)) : [nova()]))
  const [dica, setDica] = useState(base?.dica ?? L?.dica ?? ''), [mudanca, setMudanca] = useState(versao ? '' : (base?.mudanca ?? '')), [cor, setCor] = useState(base?.cor ?? 'rosa'), [foto, setFoto] = useState<string | null>(versao ? null : (base?.foto ?? null)), [local, setLocal] = useState<string | null>(null)
  const [duvidas, setDuvidas] = useState(() => (L?.duvidas ?? []).filter(d => ing0[d.ingrediente]).map(d => ({ ...d, k: ing0[d.ingrediente].k, escolha: -1 })))
  const caderno = versao ? null : (base?.caderno ?? ini?.caderno ?? null)

  const salvar = async () => {
    const t = titulo.trim(), I = ings.filter(l => l.t.trim()).map(l => ({ ...lerIngrediente(l.t), ...(l.secreto ? { secreto: true } : {}) })), P = passos.filter(l => l.t.trim()).map(l => lerPasso(l.t))
    if (!t) return avisa('Dê um nome para a receita.')
    if (!I.length) return avisa('Escreva pelo menos um ingrediente.')
    const n = Math.round(Number(rende.replace(',', '.'))), m = Math.round(Number(min))
    // quem fez a versão sem saber o segredo fica sem ele; quem edita a própria receita não chega aqui sem saber
    const k = await acoes.salvarReceita({
      titulo: t.slice(0, 120), categoria: cat, de_quem: deQuem.trim().slice(0, 60), da_vo: daVo, rendimento: n >= 1 && n <= 500 ? n : 4, unidade: unidade.trim().slice(0, 30) || 'porções', minutos: m >= 1 && m <= 10000 ? m : null,
      ingredientes: I, passos: P, dica: dica.trim().slice(0, 500), arte: arteDe(t, cat), cor, foto: local ? await acoes.enviar('fotos', local) : foto, caderno, mudanca: mudanca.trim().slice(0, 200),
      ...(id ? {} : { origem_id: versao ?? null, pedido_id: ini?.pedido_id ?? null }),
    }, id)
    porRascunho(null)
    if (id) router.back(); else router.replace(`/receita/${k}`)
  }
  const trocaFoto = async (de: 'camera' | 'galeria') => { try { const u = await pegarFoto(de); if (u) setLocal(u) } catch (x) { avisa(mensagem(x)) } }
  return (
    <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20, paddingBottom: 12, backgroundColor: caderno && L ? C.choco : C.branco, gap: 12 }}><Voltar bg={caderno && L ? '#fff' : C.cinza} />{caderno && L ? <Foto caminho={caderno} rotulo="Página do caderno" style={{ height: 200, borderRadius: 14 }} /> : null}</View>}
      pe={<Botao t={id ? 'Guardar mudanças' : 'Guardar no meu livro'} onPress={salvar} />}>
      <Titulo s={30}>{id ? 'Editar receita' : versao ? 'A sua versão' : L ? (caderno ? 'Li o caderno. Confere?' : 'Achei a receita. Confere?') : 'Nova receita'}</Titulo>
      {ini?.exemplo ? <View style={{ padding: 14, borderRadius: 14, backgroundColor: C.ceu }}><T s={15}>Na família de exemplo a leitura não acontece de verdade: este é um pudim de mentirinha. Com a sua conta, a IA lê a sua foto ou o seu link.</T></View> : null}
      {versao && base ? <T s={15}>Partindo de {base.titulo}, de {base.de_quem || pessoa(e, base.dono).nome}. Mude o que quiser: a original continua igual.</T> : null}
      {duvidas.map((d, i) => (
        <View key={d.k} style={{ backgroundColor: C.amarelo, borderRadius: 18, padding: 14, gap: 10 }}><T s={17} w={700}>{d.pergunta}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          {d.opcoes.map((o, j) => <Chip key={o} t={o} on={d.escolha === j} bg="#fff" onPress={() => { setDuvidas(duvidas.map((x, y) => (y === i ? { ...x, escolha: j } : x))); setIngs(ings.map(l => (l.k === d.k ? { ...l, t: o } : l))) }} />)}
          <Chip t="Deixar como está" on={false} bg="#fff" onPress={() => setDuvidas(duvidas.filter((_, y) => y !== i))} /></View></View>
      ))}
      <Rot>Nome</Rot><Campo accessibilityLabel="Nome da receita" value={titulo} onChangeText={setTitulo} placeholder="Ex.: Bolo de fubá" maxLength={120} style={{ backgroundColor: C.cinza }} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{([['salgado', 'Salgado'], ['doce', 'Doce'], ['bebida', 'Bebida']] as const).map(([k, t]) => <Chip key={k} t={t} on={cat === k} onPress={() => setCat(k)} />)}<Chip t="Da vó" on={daVo} onPress={() => setDaVo(!daVo)} /></View>
      <Rot>De quem é</Rot><Campo accessibilityLabel="De quem é a receita" value={deQuem} onChangeText={setDeQuem} placeholder="Sua, ou de quem ensinou" maxLength={60} style={{ backgroundColor: C.cinza }} />
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <View style={{ width: 76, gap: 6 }}><T s={15} w={700}>Rende</T><Campo accessibilityLabel="Quanto rende" value={rende} onChangeText={setRende} keyboardType="number-pad" maxLength={3} style={{ backgroundColor: C.cinza }} /></View>
        <View style={{ flex: 1, gap: 6 }}><T s={15} w={700}>O quê</T><Campo accessibilityLabel="Unidade do rendimento" value={unidade} onChangeText={setUnidade} maxLength={30} style={{ backgroundColor: C.cinza }} /></View>
        <View style={{ width: 96, gap: 6 }}><T s={15} w={700}>Minutos</T><Campo accessibilityLabel="Tempo em minutos" value={min} onChangeText={setMin} keyboardType="number-pad" maxLength={4} style={{ backgroundColor: C.cinza }} /></View>
      </View>
      <Sub>Ingredientes</Sub><Linhas v={ings} muda={setIngs} dica="Ex.: 2 xícaras de farinha" mais="Mais um ingrediente" />
      <Sub>Modo de fazer</Sub><Linhas v={passos} muda={setPassos} dica="Ex.: Asse: 40 minutos a 180 °C" mais="Mais um passo" varias />
      <Rot>Um recado para quem for fazer</Rot><Campo accessibilityLabel="Dica" multiline value={dica} onChangeText={setDica} placeholder="Ex.: Não abre o forno antes da hora!" maxLength={500} style={{ backgroundColor: C.cinza, minHeight: 80 }} />
      {versao || base?.origem_id ? <><Rot>O que você mudou e por quê</Rot><Campo accessibilityLabel="O que mudou" multiline value={mudanca} onChangeText={setMudanca} placeholder="Ex.: Troquei o óleo por iogurte" maxLength={200} style={{ backgroundColor: C.cinza }} /></> : null}
      <Sub>Capa</Sub>
      <View style={{ height: 170, borderRadius: 18, overflow: 'hidden', backgroundColor: fundos[cor], alignItems: 'center', justifyContent: 'center' }}>{local ? <Foto caminho={local} rotulo="Foto nova" style={{ width: '100%', height: '100%' }} /> : foto ? <Foto caminho={foto} rotulo="Foto da receita" style={{ width: '100%', height: '100%' }} /> : <Prato n={arteDe(titulo, cat)} s={150} />}</View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}><Chip t="Tirar foto" on={false} onPress={() => trocaFoto('camera')} /><Chip t="Da galeria" on={false} onPress={() => trocaFoto('galeria')} />{local || foto ? <Chip t="Usar desenho" on={false} onPress={() => { setLocal(null); setFoto(null) }} /> : null}</View>
      {local || foto ? null : <View style={{ flexDirection: 'row', gap: 12 }}>{Object.entries(fundos).map(([k, h]) => <Toque key={k} papel="radio" rotulo={`Fundo ${k}`} ligado={cor === k} onPress={() => setCor(k)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: h, borderWidth: cor === k ? 3 : 0, borderColor: C.tinta }} />)}</View>}
    </Tela>
  )
}
