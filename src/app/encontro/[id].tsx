import { router, useLocalSearchParams } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { dataLonga, hora, listaDeCompras, pessoa, quantidade, receitasDoGrupo, souAdmin } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Prato, Rosto } from '../../ui/arte'
import { avisa, Botao, Campo, Chip, confirma, Mao, mensagem, Redondo, Sub, T, Tela, Titulo, Toque, useTopo, volta, Voltar, mandar } from '../../ui/kit'
import { C, fundos } from '../../ui/tema'

export default function EncontroTela() {
  const { id } = useLocalSearchParams<{ id: string }>(), { e, acoes } = useLoja(), topo = useTopo(), en = e.encontros.find(x => x.id === id), [lista, setLista] = useState(false), [mais, setMais] = useState(false), [nome, setNome] = useState(''), [rec, setRec] = useState<string | null>(null)
  if (!en) return null
  const ps = e.pratos.filter(p => p.encontro_id === id).sort((a, b) => a.criado_em.localeCompare(b.criado_em)), faltam = ps.filter(p => !p.quem).length, meus = ps.filter(p => p.quem === e.eu), meu = en.criado_por === e.eu || souAdmin(e, en.grupo_id), itens = lista ? listaDeCompras(e, en.id) : []
  const semReceita = meus.filter(p => !e.receitas.some(r => r.id === p.receita_id))
  const leva = async (p: string, s: boolean) => { try { await acoes.levar(p, s) } catch (x) { avisa(mensagem(x)) } }
  const por = async () => { const r = e.receitas.find(x => x.id === rec), t = nome.trim() || r?.titulo; if (!t) return avisa('Escreva o prato ou escolha uma receita.'); await acoes.porPrato({ encontro_id: en.id, nome: t.slice(0, 80), receita_id: rec }); setNome(''); setRec(null); setMais(false) }
  const texto = [...itens.map(i => `• ${i.n}${quantidade(i) ? `: ${quantidade(i)}` : ''}`), ...semReceita.map(p => `• O que for preciso para ${p.nome}`)]
  return (
    <Tela topo={<View style={{ backgroundColor: C.azul, paddingTop: topo, paddingHorizontal: 20, paddingBottom: 20, gap: 12 }}><View style={{ flexDirection: 'row', justifyContent: 'space-between' }}><Voltar /><Redondo ic="plus" rotulo="Marcar outro encontro" onPress={() => router.push('/encontro/novo')} /></View><Titulo s={36} c="#fff">{en.titulo}</Titulo><T w={600} c="#fff">{dataLonga(en.quando)}, {hora(en.quando)}{en.onde ? `, ${en.onde}` : ''}</T></View>}
      pe={<Botao t={lista ? 'Ver os pratos' : 'Minha lista de compras'} ic="list" bg={C.amarelo} fg={C.tinta} onPress={() => setLista(!lista)} />}>
      {lista ? <>
        <Titulo s={28}>Minha lista</Titulo>
        {texto.length ? <><T s={15}>Já ajustada para {en.pessoas} pessoas.</T>{itens.map((i, k) => <View key={k} style={{ flexDirection: 'row', gap: 12, minHeight: 44, alignItems: 'center', borderBottomWidth: 1, borderColor: C.linha }}><T s={17} style={{ flex: 1 }}>{i.n}</T><T s={17} w={700}>{quantidade(i)}</T></View>)}{semReceita.map(p => <Mao key={p.id}>{p.nome}: sem receita ligada, anote o que precisa.</Mao>)}<Botao t="Mandar a lista" ic="share" bg="#fff" fg={C.tinta} borda onPress={async () => { await mandar(`Compras para ${en.titulo}\n${texto.join('\n')}`) }} /></> : <T>Escolha um prato para levar e os ingredientes aparecem aqui.</T>}
      </> : <>
        <Sub>{!ps.length ? 'Ponha os pratos na lista' : faltam === 0 ? 'Mesa completa!' : faltam === 1 ? 'Falta 1 prato' : `Faltam ${faltam} pratos`}</Sub>
        {ps.map(p => { const r = e.receitas.find(x => x.id === p.receita_id), eu = p.quem === e.eu; return (
          <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 72, borderBottomWidth: 1, borderColor: C.linha }}>
            <Toque papel="link" rotulo={r ? `Abrir ${r.titulo}` : p.nome} desligado={!r} onPress={() => r && router.push(`/receita/${r.id}`)} style={[{ width: 58, height: 58, borderRadius: 14, alignItems: 'center', justifyContent: 'center' }, r ? { backgroundColor: fundos[r.cor] ?? C.ceu } : { borderWidth: 2, borderStyle: 'dashed', borderColor: C.apagado }]}>{r ? <Prato n={r.arte} s={54} /> : p.quem ? <Rosto a={pessoa(e, p.quem).avatar} s={40} /> : null}</Toque>
            <View style={{ flex: 1 }}><T s={17} w={700}>{p.nome}</T><T s={15} c={C.apagado}>{eu ? 'Você leva' : p.quem ? `${pessoa(e, p.quem).nome} leva` : 'Ninguém ainda'}</T></View>
            {p.quem && !eu ? <Rosto a={pessoa(e, p.quem).avatar} s={42} /> : <Toque rotulo={eu ? `Desistir de ${p.nome}` : `Eu levo ${p.nome}`} onPress={() => leva(p.id, !eu)} style={{ minHeight: 46, paddingHorizontal: 16, borderRadius: 13, justifyContent: 'center', backgroundColor: eu ? C.cinza : C.vermelho }}><T w={700} c={eu ? C.tinta : '#fff'}>{eu ? 'Desistir' : 'Eu levo'}</T></Toque>}
            {!p.quem && (p.criado_por === e.eu || meu) ? <Redondo ic="x" s={36} rotulo={`Tirar ${p.nome}`} bg="transparent" fg={C.apagado} onPress={() => acoes.tirarPrato(p.id)} /> : null}
          </View>) })}
        {mais ? <View style={{ padding: 14, borderRadius: 18, backgroundColor: C.ceu, gap: 10 }}><Campo accessibilityLabel="Nome do prato" value={nome} onChangeText={setNome} placeholder="Ex.: Arroz" maxLength={80} /><T s={15} w={700}>Ligar a uma receita do grupo</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{receitasDoGrupo(e, en.grupo_id).map(r => <Chip key={r.id} t={r.titulo} bg="#fff" on={rec === r.id} onPress={() => setRec(rec === r.id ? null : r.id)} />)}</View><Botao t="Pôr na lista" bg={C.tinta} onPress={por} /></View> : <Botao t="Mais um prato" ic="plus" bg={C.cinza} fg={C.tinta} onPress={() => setMais(true)} />}
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><T s={15} style={{ flex: 1 }}>As receitas já se ajustam para <T s={15} w={700}>{en.pessoas} pessoas</T>.</T>{meu ? <><Redondo ic="minus" rotulo="Menos pessoas" bg={C.amarelo} onPress={() => acoes.mudarPessoas(en.id, Math.max(1, en.pessoas - 1))} /><Redondo ic="plus" rotulo="Mais pessoas" bg={C.amarelo} onPress={() => acoes.mudarPessoas(en.id, Math.min(500, en.pessoas + 1))} /></> : null}</View>
        {meu ? <Toque rotulo="Desmarcar encontro" onPress={async () => { if (await confirma('Desmarcar o encontro?', 'A lista de pratos some para todo o grupo.', 'Desmarcar')) { volta(); await acoes.apagarEncontro(en.id) } }} style={{ minHeight: 48, justifyContent: 'center' }}><T s={15} w={700} c={C.vermelho}>Desmarcar encontro</T></Toque> : null}
      </>}
    </Tela>
  )
}
