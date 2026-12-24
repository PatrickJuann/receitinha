import { router } from 'expo-router'
import { useState } from 'react'
import { FlatList, TextInput, useWindowDimensions, View } from 'react-native'
import { de, ingredientes, meuLivro, pessoa } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Ic, Prato, Rosto } from '../../ui/arte'
import { CartaReceita } from '../../ui/carta'
import { avisa, Redondo, T, Titulo, Toque, useTopo } from '../../ui/kit'
import { Pediram } from '../../ui/pediram'
import { C, F } from '../../ui/tema'

const semAcento = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const ABAS = [['todas', 'Todas'], ['doce', 'Doces'], ['salgado', 'Salgados']] as const
export default function Livro() {
  const { e, semRede, recarregar } = useLoja(), topo = useTopo(), { width } = useWindowDimensions()
  const [aba, setAba] = useState<string>('todas'), [q, setQ] = useState(''), [puxando, setPuxando] = useState(false)
  const eu = pessoa(e, e.eu), cols = width >= 700 ? 4 : 2, lado = (width - 40 - 14 * (cols - 1)) / cols, livro = meuLivro(e), b = semAcento(q.trim())
  const lista = livro.filter(r => (aba === 'todas' || r.categoria === aba) && (!b || semAcento([r.titulo, de(e, r), ...ingredientes(e, r).map(i => i.n)].join(' ')).includes(b)))
  return (
    <View style={{ flex: 1, backgroundColor: C.branco }}>
      <View style={{ backgroundColor: C.azul, paddingTop: topo, paddingHorizontal: 20, gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <Titulo s={36} c="#fff" style={{ flex: 1 }}>Livro de {eu.nome}</Titulo>
          <Redondo ic="globe" rotulo="Procurar receitas públicas" bg={C.azulEscuro} fg="#fff" s={48} onPress={() => router.push('/descobrir')} />
          <Toque rotulo="Meu perfil" onPress={() => router.push(`/pessoa/${e.eu}`)}><Rosto a={eu.avatar} s={48} /></Toque>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#fff' }}>
          <Ic n="search" s={22} c={C.apagado} />
          <TextInput accessibilityLabel="Buscar receita" placeholder="Receita, ingrediente ou parente" placeholderTextColor={C.apagado} value={q} onChangeText={setQ} returnKeyType="search" style={{ flex: 1, fontFamily: F[500], fontSize: 16, color: C.tinta, height: 48 }} />
          {q ? <Toque rotulo="Limpar busca" onPress={() => setQ('')} style={{ padding: 10, marginRight: -10 }}><Ic n="x" s={20} c={C.apagado} /></Toque> : null}
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {ABAS.map(([k, t]) => <Toque key={k} rotulo={t} ligado={aba === k} onPress={() => setAba(k)} style={{ flexGrow: 1, height: 46, borderTopLeftRadius: 14, borderTopRightRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: aba === k ? '#fff' : C.azulEscuro }}><T s={15} w={700} c={aba === k ? C.tinta : '#fff'}>{t}</T></Toque>)}
        </View>
      </View>
      {semRede ? <View style={{ backgroundColor: C.amarelo, paddingHorizontal: 20, paddingVertical: 8 }}><T s={14} w={600}>Sem internet. Você está vendo a última cópia do livro.</T></View> : null}
      <FlatList key={cols} data={lista} numColumns={cols} keyExtractor={r => r.id} columnWrapperStyle={{ gap: 14 }} contentContainerStyle={{ padding: 20, gap: 18, flexGrow: 1 }} keyboardShouldPersistTaps="handled"
        refreshing={puxando} onRefresh={async () => { setPuxando(true); try { await recarregar() } catch { avisa('Sem internet agora.') } finally { setPuxando(false) } }}
        ListHeaderComponent={aba === 'todas' && !b ? <View style={{ gap: 12 }}><Pediram /></View> : undefined}
        ListEmptyComponent={<View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}><Prato n="panela" s={150} /><T s={17} style={{ textAlign: 'center' }}>{livro.length ? 'Nada por aqui ainda. Que tal pedir essa receita para a família?' : 'Seu livro está em branco. Toque no + e guarde a primeira receita.'}</T></View>}
        renderItem={({ item: r }) => <CartaReceita r={r} lado={lado} />} />
    </View>
  )
}
