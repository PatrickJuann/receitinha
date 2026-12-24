import { useKeepAwake } from 'expo-keep-awake'
import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ScrollView, Vibration, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { ingredientes, quantidade, relogio, tempoDoPasso } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Botao, Redondo, T, Titulo, Toque, useTopo, Voltar } from '../../ui/kit'
import { C, F } from '../../ui/tema'
import { Ic } from '../../ui/arte'

type Tempo = { resta: number; fim: number | null }
export default function Cozinhar() {
  useKeepAwake()
  const { id, fator } = useLocalSearchParams<{ id: string; fator?: string }>(), { e, grupo } = useLoja(), topo = useTopo(), m = useSafeAreaInsets()
  const r = e.receitas.find(x => x.id === id), [i, setI] = useState(0), [ver, setVer] = useState(false), [tempos, setTempos] = useState<Record<number, Tempo>>({}), [agora, bate] = useState(() => Date.now())
  const correndo = Object.values(tempos).some(t => t.fim)
  useEffect(() => {
    if (!correndo) return
    const h = setInterval(() => {
      bate(Date.now())
      setTempos(ts => { let mudou = false; const n = { ...ts }; for (const k in n) if (n[k].fim && n[k].fim! <= Date.now()) { n[k] = { resta: 0, fim: null }; mudou = true; Vibration.vibrate([0, 700, 300, 700, 300, 700]) } return mudou ? n : ts })
    }, 500)
    return () => clearInterval(h)
  }, [correndo])
  if (!r) return null
  const total = r.passos.length, p = r.passos[i] ?? { titulo: '', texto: 'Esta receita ainda não tem o modo de fazer.' }, ult = i >= total - 1
  const min = tempoDoPasso(p.texto), t = min ? (tempos[i] ?? { resta: min * 60, fim: null }) : null, resta = t ? (t.fim ? Math.max(0, Math.ceil((t.fim - agora) / 1000)) : t.resta) : 0
  const outros = Object.entries(tempos).filter(([k, x]) => Number(k) !== i && (x.fim || x.resta === 0))
  return (
    <View style={{ flex: 1, backgroundColor: C.azul }}>
      <View style={{ paddingTop: topo, paddingHorizontal: 20, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Voltar ic="x" rotulo="Sair do modo cozinha" /><T s={17} w={700} c="#fff">Passo {Math.min(i + 1, Math.max(total, 1))} de {Math.max(total, 1)}</T><Redondo ic="list" rotulo="Ver ingredientes" onPress={() => setVer(!ver)} bg={ver ? C.amarelo : '#fff'} /></View>
      <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: 20, paddingTop: 18 }}>{r.passos.map((_, k) => <View key={k} style={{ flex: 1, height: 8, borderRadius: 4, backgroundColor: k <= i ? C.amarelo : C.azulEscuro }} />)}</View>
      <ScrollView contentContainerStyle={{ padding: 24, gap: 20, flexGrow: 1 }}>
        {ver ? <View style={{ backgroundColor: C.amarelo, borderRadius: 22, padding: 18, gap: 8 }}>{ingredientes(e, r).map((g, k) => <View key={k} style={{ flexDirection: 'row', gap: 12 }}><T s={18} style={{ flex: 1 }}>{g.n || 'Ingrediente secreto'}</T><T s={18} w={700}>{quantidade(g, Number(fator) || 1)}</T></View>)}</View> : null}
        {p.titulo ? <Titulo s={42} c="#fff">{p.titulo}</Titulo> : null}
        <T s={24} w={500} c="#fff">{p.texto}</T>
        {outros.map(([k, x]) => <Toque key={k} rotulo={`Voltar ao passo ${Number(k) + 1}`} onPress={() => setI(Number(k))} style={{ flexDirection: 'row', gap: 10, alignItems: 'center', padding: 12, borderRadius: 14, backgroundColor: x.fim ? C.azulEscuro : C.vermelho }}><Ic n="clock" c="#fff" /><T w={700} c="#fff">Passo {Number(k) + 1}: {x.fim ? relogio(Math.max(0, Math.ceil((x.fim - agora) / 1000))) : 'o tempo acabou!'}</T></Toque>)}
        {t ? (
          <View style={{ marginTop: 'auto', borderRadius: 28, backgroundColor: resta === 0 ? C.rosa : C.amarelo, padding: 20, alignItems: 'center', gap: 10 }}>
            <T s={resta >= 3600 ? 60 : 76} style={{ fontFamily: F.titulo, fontVariant: ['tabular-nums'] }}>{relogio(resta)}</T>
            {resta === 0 ? <T w={700}>Deu o tempo!</T> : null}
            <Botao bg={C.tinta} t={resta === 0 ? 'Recomeçar' : t.fim ? 'Pausar' : t.resta < min! * 60 ? 'Continuar' : 'Iniciar o tempo'} onPress={() => { const ja = Date.now(); bate(ja); setTempos({ ...tempos, [i]: resta === 0 ? { resta: min! * 60, fim: null } : t.fim ? { resta, fim: null } : { resta, fim: ja + resta * 1000 } }) }} />
          </View>
        ) : null}
      </ScrollView>
      <View style={{ flexDirection: 'row', gap: 12, paddingHorizontal: 20, paddingBottom: 14 + m.bottom }}>
        <Toque rotulo="Passo anterior" desligado={i === 0} onPress={() => setI(Math.max(0, i - 1))} style={{ width: 76, height: 76, borderRadius: 22, backgroundColor: C.azulEscuro, alignItems: 'center', justifyContent: 'center' }}><Ic n="back" s={32} c="#fff" /></Toque>
        {ult ? <Botao t={grupo ? 'Fiz! Mostrar pra família' : 'Fiz!'} s={19} bg="#fff" fg={C.azul} style={{ flex: 1, minHeight: 76, borderRadius: 22 }} onPress={() => (grupo ? router.replace(`/mostrar?receita=${r.id}`) : router.back())} /> : <Botao t="Próximo passo" s={22} bg="#fff" fg={C.azul} style={{ flex: 1, minHeight: 76, borderRadius: 22 }} onPress={() => setI(i + 1)} />}
      </View>
    </View>
  )
}
