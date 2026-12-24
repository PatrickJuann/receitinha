import { useEffect, useState } from 'react'
import { View } from 'react-native'
import { pessoa } from '../dados/contas'
import { recomecarDemo } from '../dados/demo'
import { abrirPrivacidade, abrirTermos, desligarIA, EMAIL, falarComAGente, iaLigada, temPaginas } from '../dados/legal'
import { useLoja } from '../dados/loja'
import type { Avatar } from '../dados/tipos'
import { Rosto } from '../ui/arte'
import { avisa, Botao, Campo, confirma, mensagem, T, Tela, Titulo, Toque, useTopo, volta, Voltar } from '../ui/kit'
import { avatarPadrao, barbas, cabelos, enfeites, estampas, opcoes, surpresa } from '../ui/pessoas'
import { C } from '../ui/tema'

const PARTES = [['cabelo', 'Cabelo'], ['rosto', 'Rosto'], ['roupa', 'Roupa'], ['enfeite', 'Enfeite'], ['fundo', 'Fundo']] as const
export default function PerfilTela() {
  const { e, acoes, modo, sair, recarregar } = useLoja(), topo = useTopo(), eu = pessoa(e, e.eu), [nome, setNome] = useState(eu.nome), [a, setA] = useState<Avatar>({ ...avatarPadrao, ...eu.avatar }), [parte, setParte] = useState<string>('cabelo')
  const cores = (t: string, k: 'pele' | 'cabelo' | 'roupa' | 'fundo', l: string[]) => <View style={{ gap: 8 }}><T s={15} w={700}>{t}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{l.map((c, i) => <Toque key={c} papel="radio" rotulo={`${t} ${i + 1}`} ligado={a[k] === c} onPress={() => setA({ ...a, [k]: c })} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: a[k] === c ? 4 : 1, borderColor: a[k] === c ? C.tinta : C.linha }} />)}</View></View>
  // cada opção aparece já vestida no boneco da pessoa
  const jeitos = (t: string, k: 'corte' | 'barba' | 'enfeite' | 'estampa', l: readonly string[]) => <View style={{ gap: 8 }}><T s={15} w={700}>{t}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>{l.map((c, i) => { const on = (a[k] ?? l[0]) === c; return <Toque key={c} papel="radio" rotulo={`${t} ${i + 1}`} ligado={on} onPress={() => setA({ ...a, [k]: c })} style={{ borderRadius: 38, borderWidth: 4, borderColor: on ? C.tinta : 'transparent' }}><Rosto a={{ ...a, [k]: c }} s={62} /></Toque> })}</View></View>
  const link = (t: string, f: () => void) => <Toque rotulo={t} onPress={f} style={{ minHeight: 48, justifyContent: 'center' }}><T w={700} c={C.vermelho}>{t}</T></Toque>
  const [ia, setIa] = useState(false)
  useEffect(() => { if (modo === 'conta') iaLigada(e.eu).then(setIa) }, [modo, e.eu])
  const apagar = async () => {
    if (!(await confirma('Apagar a sua conta?', 'Suas receitas, fotos e áudios somem de vez, também dos grupos. Não dá para desfazer.', 'Apagar tudo'))) return
    try { await acoes.apagarConta(); await sair() } catch (x) { avisa(mensagem(x)) }
  }
  return (
    <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar bg={C.cinza} /></View>} pe={<Botao t="Guardar" onPress={async () => { if (!nome.trim()) return avisa('Escreva o seu nome.'); await acoes.salvarPerfil({ nome: nome.trim().slice(0, 60), avatar: a }); volta() }} />}>
      <Rosto a={a} s={148} style={{ alignSelf: 'center' }} /><Botao t="Me surpreenda" ic="dado" s={15} bg={C.amarelo} fg={C.tinta} style={{ alignSelf: 'center', minHeight: 44 }} onPress={() => setA(surpresa())} /><Titulo style={{ textAlign: 'center' }}>Esse é você na mesa</Titulo>
      <T s={15} w={700}>Como a família te chama</T><Campo accessibilityLabel="Seu nome" value={nome} onChangeText={setNome} maxLength={60} style={{ backgroundColor: C.cinza }} />
      <View style={{ flexDirection: 'row', gap: 5 }}>{PARTES.map(([k, t]) => <Toque key={k} rotulo={t} ligado={parte === k} onPress={() => setParte(k)} style={{ flexGrow: 1, minHeight: 44, borderRadius: 12, alignItems: 'center', justifyContent: 'center', backgroundColor: parte === k ? C.tinta : C.cinza }}><T s={14} w={700} c={parte === k ? '#fff' : C.tinta}>{t}</T></Toque>)}</View>
      {parte === 'cabelo' ? <>{cores('Cor do cabelo', 'cabelo', opcoes.corCabelo)}{jeitos('Cabelo', 'corte', cabelos)}</> : parte === 'rosto' ? <>{cores('Pele', 'pele', opcoes.pele)}{jeitos('Barba', 'barba', barbas)}</> : parte === 'roupa' ? <>{cores('Cor da blusa', 'roupa', opcoes.roupa)}{jeitos('Estampa', 'estampa', estampas)}</> : parte === 'enfeite' ? jeitos('Enfeite', 'enfeite', enfeites) : cores('Fundo', 'fundo', opcoes.fundo)}
      {e.bloqueios.length ? <View style={{ gap: 4 }}><T s={15} w={700}>Pessoas bloqueadas</T>{e.bloqueios.map(b => <View key={b.alvo} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}><Rosto a={pessoa(e, b.alvo).avatar} s={36} /><T style={{ flex: 1 }}>{pessoa(e, b.alvo).nome}</T><Toque rotulo={`Desbloquear ${pessoa(e, b.alvo).nome}`} onPress={() => acoes.bloquear(b.alvo, false)} style={{ minHeight: 44, justifyContent: 'center' }}><T s={15} w={700} c={C.azul}>Desbloquear</T></Toque></View>)}</View> : null}
      <View style={{ borderTopWidth: 1, borderColor: C.linha, paddingTop: 10 }}>
        {modo === 'demo' ? <><T s={15}>Você está na família de exemplo.</T>{link('Recomeçar o exemplo do zero', async () => { await recomecarDemo(); await recarregar(); avisa('Pronto, tudo voltou ao começo.') })}{link('Sair do exemplo', sair)}</> : <>{ia ? link('Parar de usar a IA', async () => { await desligarIA(e.eu); setIa(false); avisa('Pronto. Se quiser usar de novo, o app pergunta antes.') }) : null}{link('Sair da conta', async () => { if (await confirma('Sair da conta?', 'Suas receitas continuam guardadas.', 'Sair')) await sair() })}{link('Apagar minha conta', apagar)}</>}
        {temPaginas ? <>{link('Termos de uso', abrirTermos)}{link('Política de privacidade', abrirPrivacidade)}</> : null}{EMAIL ? link('Falar com a gente', falarComAGente) : null}
      </View>
    </Tela>
  )
}
