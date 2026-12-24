import { useState } from 'react'
import { View } from 'react-native'
import { pessoa } from '../dados/contas'
import { recomecarDemo } from '../dados/demo'
import { useLoja } from '../dados/loja'
import type { Avatar } from '../dados/tipos'
import { avatarPadrao, cabelos, opcoes, Rosto } from '../ui/arte'
import { avisa, Botao, Campo, confirma, mensagem, T, Tela, Titulo, Toque, useTopo, volta, Voltar } from '../ui/kit'
import { C } from '../ui/tema'

export default function PerfilTela() {
  const { e, acoes, modo, sair, recarregar } = useLoja(), topo = useTopo(), eu = pessoa(e, e.eu), [nome, setNome] = useState(eu.nome), [a, setA] = useState<Avatar>({ ...avatarPadrao, ...eu.avatar })
  const cores = (t: string, k: 'pele' | 'cabelo' | 'roupa' | 'fundo', l: string[]) => <View style={{ gap: 8 }}><T s={15} w={700}>{t}</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>{l.map((c, i) => <Toque key={c} papel="radio" rotulo={`${t} ${i + 1}`} ligado={a[k] === c} onPress={() => setA({ ...a, [k]: c })} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: a[k] === c ? 4 : 1, borderColor: a[k] === c ? C.tinta : C.linha }} />)}</View></View>
  const link = (t: string, f: () => void) => <Toque rotulo={t} onPress={f} style={{ minHeight: 48, justifyContent: 'center' }}><T w={700} c={C.vermelho}>{t}</T></Toque>
  const apagar = async () => {
    if (!(await confirma('Apagar a sua conta?', 'Suas receitas, fotos e áudios somem de vez, também dos grupos. Não dá para desfazer.', 'Apagar tudo'))) return
    try { await acoes.apagarConta(); await sair() } catch (x) { avisa(mensagem(x)) }
  }
  return (
    <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar bg={C.cinza} /></View>} pe={<Botao t="Guardar" onPress={async () => { if (!nome.trim()) return avisa('Escreva o seu nome.'); await acoes.salvarPerfil({ nome: nome.trim().slice(0, 60), avatar: a }); volta() }} />}>
      <Rosto a={a} s={132} style={{ alignSelf: 'center' }} /><Titulo style={{ textAlign: 'center' }}>Esse é você na mesa</Titulo>
      <T s={15} w={700}>Como a família te chama</T><Campo accessibilityLabel="Seu nome" value={nome} onChangeText={setNome} maxLength={60} style={{ backgroundColor: C.cinza }} />
      <T s={15} w={700}>Cabelo</T><View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>{cabelos.map((c, i) => <Toque key={c} papel="radio" rotulo={`Cabelo ${i + 1}`} ligado={a.corte === c} onPress={() => setA({ ...a, corte: c })} style={{ borderRadius: 34, borderWidth: 4, borderColor: a.corte === c ? C.tinta : 'transparent' }}><Rosto a={{ ...a, corte: c }} s={54} /></Toque>)}</View>
      {cores('Cor do cabelo', 'cabelo', opcoes.corCabelo)}{cores('Pele', 'pele', opcoes.pele)}{cores('Roupa', 'roupa', opcoes.roupa)}{cores('Fundo', 'fundo', opcoes.fundo)}
      {e.bloqueios.length ? <View style={{ gap: 4 }}><T s={15} w={700}>Pessoas bloqueadas</T>{e.bloqueios.map(b => <View key={b.alvo} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 52 }}><Rosto a={pessoa(e, b.alvo).avatar} s={36} /><T style={{ flex: 1 }}>{pessoa(e, b.alvo).nome}</T><Toque rotulo={`Desbloquear ${pessoa(e, b.alvo).nome}`} onPress={() => acoes.bloquear(b.alvo, false)} style={{ minHeight: 44, justifyContent: 'center' }}><T s={15} w={700} c={C.azul}>Desbloquear</T></Toque></View>)}</View> : null}
      <View style={{ borderTopWidth: 1, borderColor: C.linha, paddingTop: 10 }}>
        {modo === 'demo' ? <><T s={15}>Você está na família de exemplo.</T>{link('Recomeçar o exemplo do zero', async () => { await recomecarDemo(); await recarregar(); avisa('Pronto, tudo voltou ao começo.') })}{link('Sair do exemplo', sair)}</> : <>{link('Sair da conta', async () => { if (await confirma('Sair da conta?', 'Suas receitas continuam guardadas.', 'Sair')) await sair() })}{link('Apagar minha conta', apagar)}</>}
      </View>
    </Tela>
  )
}
