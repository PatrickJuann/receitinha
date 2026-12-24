import { useEffect, useRef, useState, type RefObject } from 'react'
import { Animated, PanResponder, Platform, View, type ViewStyle } from 'react-native'
import { Ic } from './arte'
import { Campo, Redondo, T, Toque } from './kit'
import { C } from './tema'

export type Linha = { k: number; t: string; secreto?: boolean }
let conta = 0
export const nova = (t = '', secreto?: boolean): Linha => ({ k: ++conta, t, secreto })
const VAO = 8
const mover = (v: Linha[], de: number, para: number) => { const n = [...v]; n.splice(para, 0, ...n.splice(de, 1)); return n }

type Rola = { anda: (dy: number) => number; trava: (sim: boolean) => void; area: () => { topo: number; pe: number } }
type Arrasto = { comeca: (k: number, y: number) => void; anda: (dy: number, y: number) => void; solta: () => void }
const Alca = ({ k, n, arrasto, pula }: { k: number; n: number; arrasto: RefObject<Arrasto | null>; pula: (n: number) => void }) => {
  const [dedo] = useState(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true, onMoveShouldSetPanResponder: () => true, onPanResponderTerminationRequest: () => false, onShouldBlockNativeResponder: () => true,
    onPanResponderGrant: ev => arrasto.current?.comeca(k, ev.nativeEvent.pageY),
    onPanResponderMove: (ev, g) => arrasto.current?.anda(g.dy, ev.nativeEvent.pageY),
    onPanResponderRelease: () => arrasto.current?.solta(), onPanResponderTerminate: () => arrasto.current?.solta(),
  }))
  return (
    <View {...dedo.panHandlers} accessible accessibilityRole="adjustable" accessibilityLabel={`Mudar a linha ${n} de lugar`} accessibilityActions={[{ name: 'increment', label: 'Descer' }, { name: 'decrement', label: 'Subir' }]}
      onAccessibilityAction={ev => pula(ev.nativeEvent.actionName === 'increment' ? 1 : -1)}
      style={[{ width: 40, minHeight: 48, alignItems: 'center', justifyContent: 'center' }, Platform.OS === 'web' ? ({ cursor: 'grab', touchAction: 'none', userSelect: 'none' } as unknown as ViewStyle) : null]}><Ic n="mover" s={24} c={C.apagado} /></View>
  )
}
// linhas que se escrevem, se tiram e se arrastam pela alça
export const Linhas = ({ v, muda, dica, mais, varias, rola }: { v: Linha[]; muda: (l: Linha[]) => void; dica: string; mais: string; varias?: boolean; rola: Rola }) => {
  const alturas = useRef<Record<number, number>>({}), [pega, setPega] = useState<{ de: number; para: number; alto: number } | null>(null), [dy] = useState(() => new Animated.Value(0)), arrasto = useRef<Arrasto | null>(null)
  const vivo = useRef({ v, muda, rola }), estado = useRef<{ de: number; para: number; dedo: number; rolado: number; y: number; relogio?: ReturnType<typeof setInterval> } | null>(null)
  useEffect(() => { vivo.current = { v, muda, rola } })
  useEffect(() => () => { if (estado.current) { clearInterval(estado.current.relogio); vivo.current.rola.trava(false) } }, [])
  const altura = (i: number) => (alturas.current[vivo.current.v[i]?.k] ?? 50) + VAO

  // a linha troca de lugar quando passa da metade da vizinha
  const ajusta = () => {
    const s = estado.current
    if (!s) return
    const anda = s.dedo + s.rolado, total = vivo.current.v.length
    dy.setValue(anda)
    let para = s.de, soma = 0
    while (anda > 0 && para < total - 1 && anda > soma + altura(para + 1) / 2) soma += altura(++para)
    while (anda < 0 && para > 0 && -anda > soma + altura(para - 1) / 2) soma += altura(--para)
    if (para !== s.para) { s.para = para; setPega({ de: s.de, para, alto: altura(s.de) }) }
  }
  const comeca = (k: number, y: number) => {
    const de = vivo.current.v.findIndex(l => l.k === k)
    if (de < 0) return
    dy.setValue(0)
    vivo.current.rola.trava(true)
    // perto da borda da tela, a lista rola sozinha
    estado.current = { de, para: de, dedo: 0, rolado: 0, y, relogio: setInterval(() => {
      const s = estado.current, { topo, pe } = vivo.current.rola.area()
      if (!s) return
      const acima = topo + 56 - s.y, abaixo = s.y - (pe - 56), passo = acima > 0 && s.dedo < 0 ? -Math.min(7, 1 + acima / 9) : abaixo > 0 && s.dedo > 0 ? Math.min(7, 1 + abaixo / 9) : 0
      if (passo) { s.rolado += vivo.current.rola.anda(passo); ajusta() }
    }, 16) }
    setPega({ de, para: de, alto: altura(de) })
  }
  const solta = () => {
    const s = estado.current
    if (!s) return
    clearInterval(s.relogio)
    estado.current = null
    vivo.current.rola.trava(false)
    if (s.para !== s.de) vivo.current.muda(mover(vivo.current.v, s.de, s.para))
    setPega(null); dy.setValue(0)
  }
  useEffect(() => { arrasto.current = { comeca, anda: (d, y) => { const s = estado.current; if (s) { s.dedo = d; s.y = y; ajusta() } }, solta } })

  const abre = (i: number) => {
    if (!pega || i === pega.de) return 0
    return i > pega.de && i <= pega.para ? -pega.alto : i < pega.de && i >= pega.para ? pega.alto : 0
  }
  const pula = (i: number, n: number) => { if (i + n >= 0 && i + n < v.length) muda(mover(v, i, i + n)) }
  return (
    <View style={{ gap: VAO }}>
      {v.map((l, i) => {
        const minha = pega?.de === i
        return (
          <Animated.View key={l.k} onLayout={ev => { alturas.current[l.k] = ev.nativeEvent.layout.height }} style={[{ flexDirection: 'row', alignItems: 'center', gap: 2, borderRadius: 16 }, minha ? { zIndex: 2, elevation: 6, backgroundColor: C.amarelo, transform: [{ translateY: dy }] } : { transform: [{ translateY: abre(i) }] }]}>
            <Alca k={l.k} n={i + 1} arrasto={arrasto} pula={n => pula(i, n)} />
            {l.secreto ? <Ic n="lock" s={20} c={C.azul} /> : null}
            <Campo accessibilityLabel={`${dica} ${i + 1}`} multiline value={l.t} placeholder={i === 0 ? dica : ''} style={{ flex: 1, backgroundColor: C.cinza, minHeight: varias ? 76 : 50 }}
              onChangeText={t => { const p = t.split('\n').map(x => x.trimStart()); if (p.length > 1) { const r = p.slice(1).filter(Boolean); muda([...v.slice(0, i), { ...l, t: p[0] }, ...(r.length ? r : ['']).map(x => nova(x)), ...v.slice(i + 1)]) } else muda(v.map(x => (x.k === l.k ? { ...x, t } : x))) }} />
            <Redondo ic="x" rotulo="Tirar linha" bg="transparent" fg={C.apagado} onPress={() => muda(v.length > 1 ? v.filter(x => x.k !== l.k) : [nova()])} />
          </Animated.View>
        )
      })}
      <Toque rotulo={mais} onPress={() => muda([...v, nova()])} style={{ flexDirection: 'row', gap: 8, alignItems: 'center', minHeight: 44 }}><Ic n="plus" s={20} c={C.azul} /><T w={700} c={C.azul}>{mais}</T></Toque>
    </View>
  )
}
