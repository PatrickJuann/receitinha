import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { useLoja } from '../dados/loja'
import { Ic } from '../ui/arte'
import { Capa } from '../ui/carta'
import { avisa, Botao, mensagem, T, Tela, Titulo, Toque, useTopo, volta, Voltar } from '../ui/kit'
import { C, fundos } from '../ui/tema'

// compartilhar receitas do próprio livro sem sair do grupo
export default function Trazer() {
  const { e, acoes, grupo, recarregar } = useLoja(), topo = useTopo(), [sel, setSel] = useState<string[]>([]), g = e.grupos.find(x => x.id === grupo)
  if (!g) return null
  const minhas = e.receitas.filter(r => r.dono === e.eu && !e.receita_grupos.some(x => x.receita_id === r.id && x.grupo_id === g.id)).sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))
  const manda = async () => {
    try {
      for (const k of sel) {
        const r = minhas.find(x => x.id === k), s = e.segredos.find(x => x.receita_id === k)
        if (!r) continue
        const indice = r.ingredientes.findIndex(i => i.secreto)
        // o segredo e quem já vê a receita continuam como estavam
        await acoes.compartilhar(k, [...e.receita_grupos.filter(x => x.receita_id === k).map(x => x.grupo_id), g.id], s && indice >= 0 ? { indice, grupo: s.grupo_id } : null, r.publica)
      }
      volta()
    } catch (x) { avisa(mensagem(x)); setSel([]); await recarregar().catch(() => {}) }
  }
  return (
    <Tela topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar ic="x" rotulo="Fechar" bg={C.cinza} /></View>}
      pe={minhas.length ? <Botao t={sel.length === 0 ? 'Escolha as receitas' : sel.length === 1 ? 'Compartilhar 1 receita' : `Compartilhar ${sel.length} receitas`} desligado={!sel.length} onPress={manda} /> : <Botao t="Escrever uma receita" onPress={() => router.replace('/nova')} />}>
      <Titulo s={32}>Levar receitas para {g.nome}</Titulo>
      {minhas.length ? <T>Marque quantas quiser. Elas continuam no seu livro e aparecem para todo mundo do grupo.</T> : <T>Todas as suas receitas já estão neste grupo.</T>}
      <View>{minhas.map(r => { const on = sel.includes(r.id); return (
        <Toque key={r.id} papel="checkbox" rotulo={r.titulo} ligado={on} onPress={() => setSel(on ? sel.filter(x => x !== r.id) : [...sel, r.id])} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 76, borderBottomWidth: 1, borderColor: C.linha }}>
          <View style={{ width: 60, height: 60, borderRadius: 14, overflow: 'hidden', backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'center' }}><Capa r={r} s={54} /></View>
          <T s={17} w={700} style={{ flex: 1 }}>{r.titulo}</T>
          <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: C.azul, backgroundColor: on ? C.azul : '#fff', alignItems: 'center', justifyContent: 'center' }}>{on ? <Ic n="check" s={18} c="#fff" /> : null}</View>
        </Toque>) })}</View>
    </Tela>
  )
}
