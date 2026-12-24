import { memo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Defs, Pattern, Rect, SvgXml } from 'react-native-svg'
import type { Avatar } from '../dados/tipos'
import { icones, pratos, type Arte, type Icone } from './desenhos'

export const Ic = memo(({ n, s = 24, c = '#1B1A2E' }: { n: Icone; s?: number; c?: string }) => (
  <SvgXml width={s} height={s} xml={`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icones[n]}</svg>`} />
))

export const Prato = memo(({ n, s = 128, style }: { n: string; s?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={style} accessible={false} importantForAccessibility="no-hide-descendants">
    <SvgXml width={s} height={s} xml={`<svg viewBox="0 0 200 200">${pratos[n as Arte] ?? pratos.panela}</svg>`} />
  </View>
))

const pistas: [RegExp, Arte][] = [
  [/brigadeiro|beijinho|trufa|bombom|cajuzinho|docinho/, 'brig'], [/p[ãa]o de queijo|biscoito|rosquinha|broa|sequilho|bolinh/, 'pao'],
  [/pudim|flan|manjar|quindim|mousse|gelatina/, 'pudim'], [/bolo|torta doce|cuca|panetone|brownie/, 'bolo'],
  [/lasanha|macarr|massa|nhoque|canelone|torta|quiche|escondidinho/, 'lasanha'], [/feij|sopa|caldo|canjica|moqueca|ensopad/, 'feijao'],
  [/suco|vitamina|caipirinha|limonada|ch[áa]\b|quent[ãa]o|batida|drink|ponche/, 'copo'], [/salada|couve|legume|vinagrete|farofa/, 'salada'],
  [/frango|galinha|peru|chester|carne|pernil|costela|assad|peixe/, 'frango'],
]
export const arteDe = (titulo: string, categoria: string): Arte =>
  pistas.find(([r]) => r.test(titulo.toLowerCase()))?.[1] ?? (categoria === 'bebida' ? 'copo' : categoria === 'doce' ? 'bolo' : 'panela')

export const cabelos = ['short', 'long', 'curly', 'bun', 'bald'] as const
export const opcoes = {
  fundo: ['#FFC2CC', '#FFCF40', '#DCE4FF', '#FF9C8A'], pele: ['#F3CDA8', '#E0A57C', '#C98A5E', '#A86B43', '#8A5533', '#5E3822'],
  corCabelo: ['#1B1A2E', '#5A2F14', '#7A2E12', '#C97E14', '#EBC46A', '#F4F2F7'], roupa: ['#2340C7', '#D0321A', '#FFCF40', '#3E9B4F'],
}
export const avatarPadrao: Avatar = { fundo: '#FFCF40', pele: '#C98A5E', cabelo: '#2B1414', corte: 'curly', roupa: '#2340C7' }

export const Rosto = memo(({ a, s = 44, nome, style }: { a?: Partial<Avatar> | null; s?: number; nome?: string; style?: StyleProp<ViewStyle> }) => {
  const { fundo: b, pele: p, cabelo: h, corte: t, roupa } = { ...avatarPadrao, ...a }
  const tras = {
    bun: `<circle cx="30" cy="10" r="7" fill="${h}"/><circle cx="30" cy="25" r="16" fill="${h}"/>`, long: `<path d="M13 48V26a17 17 0 0134 0v22z" fill="${h}"/>`,
    curly: `<g fill="${h}"><circle cx="17" cy="24" r="9"/><circle cx="43" cy="24" r="9"/><circle cx="23" cy="14" r="9"/><circle cx="37" cy="14" r="9"/><circle cx="15" cy="35" r="7"/><circle cx="45" cy="35" r="7"/></g>`,
    bald: '', short: `<path d="M15 28a15 16 0 0130 0z" fill="${h}"/>`,
  }[t]
  const frente = {
    bun: `<path d="M18 26c2-10 22-10 24 0-6-6-18-6-24 0z" fill="${h}"/><g fill="none" stroke="#1B1A2E" stroke-width="1.5"><circle cx="25" cy="29" r="3.8"/><circle cx="35" cy="29" r="3.8"/></g>`,
    long: `<path d="M17 28c1-14 22-16 26 0-8-1-14-4-17-8-1 4-5 7-9 8z" fill="${h}"/>`, curly: `<path d="M18 24c4-8 20-8 24 0-6-3-18-3-24 0z" fill="${h}"/>`,
    bald: `<path d="M20 34c0 14 20 14 20 0-3 4-17 4-20 0z" fill="${h}"/>`, short: `<path d="M17 25c2-14 24-14 26 0-5-5-9-4-13-6-3 3-8 3-13 6z" fill="${h}"/>`,
  }[t]
  return (
    <View accessible={!!nome} accessibilityRole="image" accessibilityLabel={nome} style={[{ width: s, height: s, borderRadius: s / 2, overflow: 'hidden' }, style]}>
      <SvgXml width="100%" height="100%" xml={`<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="${b}"/>${tras}<path d="M8 62c0-12 10-17 22-17s22 5 22 17z" fill="${roupa}"/><rect x="25" y="36" width="10" height="12" rx="5" fill="${p}"/><ellipse cx="30" cy="29" rx="12" ry="14" fill="${p}"/>${frente}<circle cx="25" cy="29" r="1.6" fill="#1B1A2E"/><circle cx="35" cy="29" r="1.6" fill="#1B1A2E"/><path d="M26 35.500c2 2.500 6 2.500 8 0" stroke="${t === 'bald' ? '#fff' : '#1B1A2E'}" stroke-width="1.800" fill="none" stroke-linecap="round"/></svg>`} />
    </View>
  )
})

// toalha xadrez
export const Xadrez = ({ cor = '#fff', opacidade = 0.38, t = 44 }: { cor?: string; opacidade?: number; t?: number }) => (
  <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
    <Defs>
      <Pattern id={`x${t}`} width={t} height={t} patternUnits="userSpaceOnUse">
        <Rect width={t / 2} height={t} fill={cor} opacity={opacidade} /><Rect width={t} height={t / 2} fill={cor} opacity={opacidade} />
      </Pattern>
    </Defs>
    <Rect width="100%" height="100%" fill={`url(#x${t})`} />
  </Svg>
)
