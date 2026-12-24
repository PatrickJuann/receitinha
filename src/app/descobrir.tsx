import { useCallback, useEffect, useRef, useState } from 'react'
import { ActivityIndicator, FlatList, TextInput, useWindowDimensions, View } from 'react-native'
import { useLoja } from '../dados/loja'
import { Ic, Prato } from '../ui/arte'
import { CartaReceita } from '../ui/carta'
import { mensagem, T, Titulo, useTopo, Voltar } from '../ui/kit'
import { C, F } from '../ui/tema'

export default function Descobrir() {
  const { e, acoes, visitar } = useLoja(), topo = useTopo(), { width } = useWindowDimensions(), [q, setQ] = useState(''), [ids, setIds] = useState<string[]>([]), [vindo, setVindo] = useState(true), [erro, setErro] = useState(''), acabou = useRef(false), vez = useRef(0)
  const cols = width >= 700 ? 4 : 2, lado = (width - 40 - 14 * (cols - 1)) / cols
  const busca = useCallback(async (texto: string, pular: number) => {
    const n = ++vez.current
    setVindo(true)
    try {
      const v = await acoes.buscarPublicas(texto, pular)
      if (n !== vez.current) return
      visitar(v); setErro(''); acabou.current = v.receitas.length < 30
      setIds(a => [...new Set([...(pular ? a : []), ...v.receitas.map(r => r.id)])])
    } catch (x) { if (n === vez.current) setErro(mensagem(x)) } finally { if (n === vez.current) setVindo(false) }
  }, [acoes, visitar])
  useEffect(() => { const t = setTimeout(() => busca(q, 0), q ? 350 : 0); return () => clearTimeout(t) }, [q, busca])
  const lista = ids.flatMap(i => e.receitas.find(r => r.id === i) ?? [])
  return (
    <View style={{ flex: 1, backgroundColor: C.branco }}>
      <View style={{ backgroundColor: C.amarelo, paddingTop: topo, paddingHorizontal: 20, paddingBottom: 18, gap: 14 }}><View style={{ flexDirection: 'row' }}><Voltar /></View><Titulo>Receitas de outras cozinhas</Titulo>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, height: 48, paddingHorizontal: 14, borderRadius: 14, backgroundColor: '#fff' }}><Ic n="search" s={22} c={C.apagado} /><TextInput accessibilityLabel="Buscar receita pública" placeholder="Receita ou pessoa" placeholderTextColor={C.apagado} value={q} onChangeText={setQ} returnKeyType="search" style={{ flex: 1, fontFamily: F[500], fontSize: 16, color: C.tinta, height: 48 }} /></View></View>
      <FlatList key={cols} data={lista} numColumns={cols} keyExtractor={r => r.id} columnWrapperStyle={{ gap: 14 }} contentContainerStyle={{ padding: 20, gap: 18, flexGrow: 1 }} keyboardShouldPersistTaps="handled" renderItem={({ item }) => <CartaReceita r={item} lado={lado} />}
        onEndReached={() => { if (!vindo && !acabou.current && ids.length) busca(q, ids.length) }} ListFooterComponent={vindo ? <ActivityIndicator color={C.azul} /> : undefined}
        ListEmptyComponent={vindo ? undefined : <View style={{ alignItems: 'center', gap: 12, paddingVertical: 24 }}><Prato n="panela" s={150} /><T s={17} style={{ textAlign: 'center' }}>{erro || (q ? 'Ninguém publicou essa receita ainda.' : 'Ainda não há receitas públicas. Que tal publicar a primeira?')}</T></View>} />
    </View>
  )
}
