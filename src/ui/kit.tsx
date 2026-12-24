import * as Clipboard from 'expo-clipboard'
import { Image } from 'expo-image'
import { router } from 'expo-router'
import { useEffect, useRef, useState, type ReactNode, type ComponentRef, type Ref } from 'react'
import { ActivityIndicator, Alert, KeyboardAvoidingView, Linking, Platform, Pressable, ScrollView, Share, Text, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { useLoja } from '../dados/loja'
import type { Acoes } from '../dados/tipos'
import { Ic } from './arte'
import type { Icone } from './desenhos'
import { C, F } from './tema'

type Peso = 400 | 500 | 600 | 700 | 800
export const T = ({ s = 16, w = 400, c = C.tinta, style, children, n }: { s?: number; w?: Peso; c?: string; style?: StyleProp<TextStyle>; children?: ReactNode; n?: number }) => (
  <Text numberOfLines={n} style={[{ fontFamily: F[w], fontSize: s, lineHeight: Math.round(s * 1.35), color: c }, style]}>{children}</Text>
)
export const Titulo = ({ s = 34, c = C.tinta, style, children }: { s?: number; c?: string; style?: StyleProp<TextStyle>; children?: ReactNode }) => (
  <Text accessibilityRole="header" style={[{ fontFamily: F.titulo, fontSize: s, lineHeight: Math.round(s * 1.12), color: c }, style]}>{children}</Text>
)
export const Sub = ({ children, style }: { children?: ReactNode; style?: StyleProp<TextStyle> }) => <Text accessibilityRole="header" style={[{ fontFamily: F[800], fontSize: 19, color: C.tinta }, style]}>{children}</Text>
export const Mao = ({ s = 17, c = C.tinta, style, children }: { s?: number; c?: string; style?: StyleProp<TextStyle>; children?: ReactNode }) => (
  <Text style={[{ fontFamily: F.mao, fontSize: s, lineHeight: Math.round(s * 1.4), color: c }, style]}>{children}</Text>
)

export const Toque = ({ onPress, children, style, rotulo, ligado, papel = 'button', desligado }: { onPress?: () => void; children?: ReactNode; style?: StyleProp<ViewStyle>; rotulo?: string; ligado?: boolean; papel?: 'button' | 'link' | 'checkbox' | 'switch' | 'radio'; desligado?: boolean }) => (
  <Pressable onPress={onPress} disabled={desligado} accessibilityRole={papel} accessibilityLabel={rotulo}
    accessibilityState={{ disabled: desligado, ...(ligado === undefined ? {} : papel === 'button' ? { selected: ligado } : { checked: ligado }) }}
    style={({ pressed }) => [desligado && { opacity: 0.5 }, style, pressed && { opacity: 0.75 }]}>{children}</Pressable>
)

export const Botao = ({ t, onPress, bg = C.vermelho, fg = C.branco, ic, style, s = 17, borda, desligado }: { t: string; onPress: () => unknown; bg?: string; fg?: string; ic?: Icone; style?: StyleProp<ViewStyle>; s?: number; borda?: boolean; desligado?: boolean }) => {
  const [indo, setIndo] = useState(false)
  const vivo = useRef(true)
  useEffect(() => { vivo.current = true; return () => { vivo.current = false } }, [])
  const toca = async () => {
    const r = onPress()
    if (!(r instanceof Promise)) return
    setIndo(true)
    try { await r } catch (e) { avisa(mensagem(e)) } finally { if (vivo.current) setIndo(false) }
  }
  return (
    <Toque onPress={toca} rotulo={t} desligado={indo || desligado} style={[{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 54, paddingHorizontal: 18, paddingVertical: 8, borderRadius: 16, backgroundColor: bg }, borda && { borderWidth: 2, borderColor: C.tinta }, style]}>
      {indo ? <ActivityIndicator color={fg} /> : ic ? <Ic n={ic} s={22} c={fg} /> : null}
      <T s={s} w={700} c={fg} style={{ textAlign: 'center', flexShrink: 1 }}>{t}</T>
    </Toque>
  )
}

export const Redondo = ({ ic, onPress, rotulo, bg = C.branco, fg = C.tinta, s = 44 }: { ic: Icone; onPress: () => void; rotulo: string; bg?: string; fg?: string; s?: number }) => (
  <Toque onPress={onPress} rotulo={rotulo} style={{ width: s, height: s, borderRadius: s / 2, backgroundColor: bg, alignItems: 'center', justifyContent: 'center' }}><Ic n={ic} c={fg} /></Toque>
)
export const volta = () => (router.canGoBack() ? router.back() : router.replace('/'))
export const Voltar = ({ ic = 'back', rotulo = 'Voltar', bg, fg }: { ic?: Icone; rotulo?: string; bg?: string; fg?: string }) => <Redondo ic={ic} rotulo={rotulo} onPress={volta} bg={bg} fg={fg} />

export const Campo = ({ style, ...p }: TextInputProps) => (
  <TextInput placeholderTextColor="#6B6A80" rows={p.multiline ? 1 : undefined} {...p} style={[{ minHeight: 52, borderRadius: 16, paddingHorizontal: 16, paddingVertical: 12, backgroundColor: C.branco, fontFamily: F[500], fontSize: 16, color: C.tinta }, p.multiline && { textAlignVertical: 'top' }, style]} />
)

type Rolagem = { y: number; max: number; topo: number; alto: number }
const medidor = () => { const c = { y: 0, topo: 0, alto: 0, todo: 0 }; return (n: Partial<typeof c>, f: (r: Rolagem) => void) => { Object.assign(c, n); f({ y: c.y, topo: c.topo, alto: c.alto, max: Math.max(0, c.todo - c.alto) }) } }
export const Tela = ({ bg = C.branco, topo, pe, children, rola = true, dentro, rolagem, parada, aoRolar }: { parada?: boolean; aoRolar?: (r: Rolagem) => void; rolagem?: Ref<ComponentRef<typeof ScrollView>>; bg?: string; topo?: ReactNode; pe?: ReactNode; children?: ReactNode; rola?: boolean; dentro?: StyleProp<ViewStyle> }) => {
  const m = useSafeAreaInsets()
  const caixa = useRef<ComponentRef<typeof View>>(null), [medir] = useState(medidor), mede = aoRolar && ((n: Parameters<typeof medir>[0]) => medir(n, aoRolar))
  const corpo: StyleProp<ViewStyle> = [{ padding: 20, gap: 14, flexGrow: 1, paddingBottom: pe ? 20 : 24 + m.bottom }, dentro]
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, backgroundColor: bg }}>
      {topo}
      {rola ? <View ref={caixa} collapsable={false} style={{ flex: 1 }} onLayout={mede && (ev => { mede({ alto: ev.nativeEvent.layout.height }); caixa.current?.measureInWindow((_x, y) => mede({ topo: y })) })}><ScrollView ref={rolagem} scrollEnabled={!parada} scrollEventThrottle={16} onScroll={mede && (ev => mede({ y: ev.nativeEvent.contentOffset.y }))} onContentSizeChange={mede && ((_w, h) => mede({ todo: h }))} style={{ flex: 1 }} contentContainerStyle={corpo} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView></View> : <View style={[{ flex: 1 }, corpo]}>{children}</View>}
      {pe ? <View style={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 14 + m.bottom, gap: 10, borderTopWidth: bg === C.branco ? 1 : 0, borderTopColor: C.linha }}>{pe}</View> : null}
    </KeyboardAvoidingView>
  )
}
export const useTopo = () => useSafeAreaInsets().top + 12

export const Chip = ({ t, on, onPress, bg = C.cinza }: { t: string; on: boolean; onPress: () => void; bg?: string }) => (
  <Toque onPress={onPress} rotulo={t} ligado={on} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, backgroundColor: on ? C.tinta : bg, justifyContent: 'center' }}><T s={15} w={700} c={on ? C.branco : C.tinta}>{t}</T></Toque>
)

const guardadas = new Map<string, { url: string; ate: number }>()
export const useUrl = (balde: 'fotos' | 'audios', caminho?: string | null) => {
  const { acoes } = useLoja()
  // a foto que acabou de ser tirada ainda está no aparelho
  const local = !!caminho && /^(file|blob|data|content):/.test(caminho)
  const k = balde + caminho, [achei, setAchei] = useState<{ k: string; url: string } | null>(null)
  useEffect(() => {
    if (!caminho || local) return
    let vale = true
    const g = guardadas.get(k), pega = g && g.ate > Date.now() ? Promise.resolve(g.url) : acoes.url(balde, caminho).then(url => { guardadas.set(k, { url, ate: Date.now() + 50 * 60000 }); return url })
    pega.then(url => { if (vale) setAchei({ k, url }) }).catch(() => {})
    return () => { vale = false }
  }, [balde, caminho, local, k, acoes])
  return local ? caminho : achei?.k === k ? achei.url : null
}
export const Foto = ({ caminho, style, rotulo }: { caminho: string; style?: any; rotulo: string }) => {
  const url = useUrl('fotos', caminho)
  return <Image source={url ? { uri: url, cacheKey: caminho } : undefined} contentFit="cover" transition={150} accessibilityLabel={rotulo} style={[{ backgroundColor: C.cinza }, style]} />
}

export const mensagem = (e: unknown) => {
  const m = String((e as { message?: string })?.message ?? '')
  if (/network|fetch|conex/i.test(m)) return 'Sem internet agora. Tente de novo quando a conexão voltar.'
  return m && m.length < 160 ? m : 'Não deu certo agora. Tente de novo.'
}
type Aviso = { t: string; d?: string; sim: string; nao?: boolean; fim: (ok: boolean) => void }
let mostra: ((a: Aviso | null) => void) | null = null
// no navegador os avisos são desenhados pelo próprio app; no celular são os do sistema
export const Avisos = () => {
  const [a, setA] = useState<Aviso | null>(null)
  useEffect(() => { mostra = setA; return () => { mostra = null } }, [])
  if (!a) return null
  const fecha = (ok: boolean) => { setA(null); a.fim(ok) }
  return (
    <View accessibilityRole="alert" style={{ position: 'absolute', left: 0, top: 0, right: 0, bottom: 0, zIndex: 9, backgroundColor: 'rgba(27,26,46,.6)', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <View style={{ width: '100%', maxWidth: 360, backgroundColor: C.branco, borderRadius: 22, padding: 20, gap: 14 }}>
        <T s={18} w={700}>{a.t}</T>{a.d ? <T>{a.d}</T> : null}
        <View style={{ flexDirection: 'row', gap: 10 }}>{a.nao ? <Botao t="Cancelar" bg={C.cinza} fg={C.tinta} style={{ flex: 1 }} onPress={() => fecha(false)} /> : null}<Botao t={a.sim} style={{ flex: 1 }} onPress={() => fecha(true)} /></View>
      </View>
    </View>
  )
}
export const avisa = (t: string) => { if (Platform.OS === 'web') mostra?.({ t, sim: 'Entendi', fim: () => {} }); else Alert.alert(t) }
export const confirma = (t: string, d: string, sim: string) => new Promise<boolean>(r => {
  if (Platform.OS === 'web') { if (mostra) mostra({ t, d, sim, nao: true, fim: r }); else r(false); return }
  Alert.alert(t, d, [{ text: 'Cancelar', style: 'cancel', onPress: () => r(false) }, { text: sim, style: 'destructive', onPress: () => r(true) }], { onDismiss: () => r(false) })
})
// abre o menu de compartilhar; onde ele não existe, copia o texto
export const mandar = async (texto: string) => {
  if (Platform.OS !== 'web' || typeof navigator.share === 'function') { try { await Share.share({ message: texto }); return } catch (e) { if ((e as Error).name === 'AbortError' || Platform.OS !== 'web') return } }
  try { await Clipboard.setStringAsync(texto); avisa('Copiei o texto. Agora é só colar na conversa.') } catch { avisa('Este navegador não deixou copiar. No celular, abre o menu de compartilhar.') }
}
// abre a conversa direto no WhatsApp; sem ele, cai no menu de compartilhar
export const zap = async (texto: string) => {
  const url = `https://wa.me/?text=${encodeURIComponent(texto)}`
  if (Platform.OS === 'web') { if (globalThis.open?.(url, '_blank')) return } else try { await Linking.openURL(url); return } catch {}
  await mandar(texto)
}
export const denunciar = async (acoes: Acoes, tipo: Parameters<Acoes['denunciar']>[0], alvo: string) => {
  if (!(await confirma('Denunciar isto?', 'Vamos olhar se tem algo ofensivo, falso ou que não devia estar aqui. Quem postou não fica sabendo.', 'Denunciar'))) return
  try { await acoes.denunciar(tipo, alvo); avisa('Obrigado. A denúncia foi enviada.') } catch (x) { avisa(mensagem(x)) }
}
