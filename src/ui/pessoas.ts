// Os bonecos da família: cada parte é um pedaço de desenho num quadro de 60 por 60
import type { Avatar } from '../dados/tipos'

export const cabelos = ['short', 'topete', 'raspado', 'ondas', 'long', 'franja', 'chanel', 'curly', 'cachos', 'afro', 'bun', 'coque', 'rabo', 'chiquinhas', 'trancas', 'dreads', 'bald', 'careca'] as const
export const barbas = ['nenhuma', 'bigode', 'cavanhaque', 'barba'] as const
export const enfeites = ['nenhum', 'oculos', 'redondo', 'brincos', 'laco', 'flor', 'faixa', 'lenco', 'bone', 'chef'] as const
export const estampas = ['lisa', 'listras', 'bolinhas', 'xadrez', 'gola', 'avental'] as const
export const opcoes = {
  fundo: ['#FFC2CC', '#FFCF40', '#DCE4FF', '#FF9C8A', '#BFE3C6', '#E3D3F7'], pele: ['#F9DDC2', '#F3CDA8', '#E0A57C', '#C98A5E', '#A86B43', '#8A5533', '#5E3822'],
  corCabelo: ['#1B1A2E', '#3A1F14', '#5A2F14', '#7A2E12', '#B5491C', '#C97E14', '#EBC46A', '#A9A8B8', '#F4F2F7', '#E0608A', '#2F8F9D'],
  roupa: ['#2340C7', '#D0321A', '#FFCF40', '#3E9B4F', '#F58A1F', '#7A3FA8', '#E0608A', '#2F8F9D', '#1B1A2E', '#FFFFFF'],
}
export const avatarPadrao: Avatar = { fundo: '#FFCF40', pele: '#C98A5E', cabelo: '#2B1414', corte: 'curly', roupa: '#2340C7' }

const bolas = (h: string, l: number[][]) => `<g fill="${h}">${l.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('')}</g>`
const tras: Record<string, (h: string, laco: string) => string> = {
  short: h => `<path d="M15 28a15 16 0 0130 0z" fill="${h}"/>`, topete: h => `<path d="M16 29a14 16 0 0128 0z" fill="${h}"/>`, ondas: h => bolas(h, [[18, 22, 6], [42, 22, 6], [17, 29, 4], [43, 29, 4]]),
  long: h => `<path d="M13 48V26a17 17 0 0134 0v22z" fill="${h}"/>`, franja: h => `<path d="M12 50V27a18 17 0 0136 0v23z" fill="${h}"/>`, chanel: h => `<path d="M13 40c-2-6 0-12 0-15a17 16 0 0134 0c0 3 2 9 0 15-3 3-31 3-34 0z" fill="${h}"/>`,
  curly: h => bolas(h, [[17, 24, 9], [43, 24, 9], [23, 14, 9], [37, 14, 9], [15, 35, 7], [45, 35, 7]]),
  cachos: h => bolas(h, [[17, 22, 8], [43, 22, 8], [23, 14, 8], [37, 14, 8], [13, 31, 7], [47, 31, 7], [13, 41, 7], [47, 41, 7], [17, 49, 6], [43, 49, 6]]),
  afro: h => bolas(h, [[30, 21, 19], [14, 26, 8], [46, 26, 8], [18, 13, 7], [42, 13, 7], [30, 7, 7]]),
  bun: h => bolas(h, [[30, 10, 7], [30, 25, 16]]), coque: h => bolas(h, [[30, 7, 6.5], [30, 26, 15.5]]),
  rabo: (h, k) => `<path d="M40 14c14-4 17 10 13 20-1 6 2 9 0 13-8-1-12-10-11-18z" fill="${h}"/><circle cx="30" cy="26" r="15.5" fill="${h}"/><circle cx="42" cy="16" r="2.600" fill="${k}"/>`,
  chiquinhas: (h, k) => `${bolas(h, [[30, 26, 15.5], [11, 28, 7], [49, 28, 7], [10, 37, 5], [50, 37, 5]])}${bolas(k, [[16, 23, 2.4], [44, 23, 2.4]])}`,
  trancas: (h, k) => `${bolas(h, [[30, 26, 15.5], [15, 34, 4.6], [45, 34, 4.6], [14, 40, 4.4], [46, 40, 4.4], [14, 46, 4], [46, 46, 4]])}${bolas(k, [[14, 51, 2.6], [46, 51, 2.6]])}`,
  dreads: h => `<g stroke="${h}" stroke-width="5" stroke-linecap="round" fill="none"><path d="M17 22c-4 8-3 16-5 24M20 18c-3 12-1 22-3 32M43 22c4 8 3 16 5 24M40 18c3 12 1 22 3 32"/></g><circle cx="30" cy="24" r="15" fill="${h}"/>`,
}
const fr = (h: string, d: string) => `<path d="${d}" fill="${h}"/>`
const frente: Record<string, (h: string) => string> = {
  short: h => fr(h, 'M17 25c2-14 24-14 26 0-5-5-9-4-13-6-3 3-8 3-13 6z'), topete: h => fr(h, 'M17 26c-2-10 4-18 12-18 10-2 18 4 14 18-2-5-5-7-8-7-6 0-14-1-18 7z'), raspado: h => `<path d="M18 26c0-16 24-16 24 0-4-5-20-5-24 0z" fill="${h}" opacity=".72"/>`,
  ondas: h => bolas(h, [[21, 18, 5], [27, 15, 5.5], [34, 15, 5.5], [40, 19, 5]]), long: h => fr(h, 'M17 28c0-17 26-17 26 0-8-1-14-4-17-8-1 4-5 7-9 8z'), franja: h => fr(h, 'M17 26c0-15 26-15 26 0-2 1-4 0-5-1-1 2-4 2-5 0-1 2-5 2-6 0-1 2-4 2-5 0-1 1-3 2-5 1z'), chanel: h => fr(h, 'M17 30c-2-18 28-18 26 0-3-3-4-7-5-10-6 4-14 4-18 3-1 3-2 5-3 7z'),
  curly: h => fr(h, 'M18 24c4-8 20-8 24 0-6-3-18-3-24 0z'), cachos: h => bolas(h, [[21, 19, 4.5], [27, 16.5, 4.5], [33, 16.5, 4.5], [39, 19, 4.5]]), afro: h => fr(h, 'M18 23c4-8 20-8 24 0-6-3-18-3-24 0z'),
  bun: h => fr(h, 'M17.800 26c0-13 24.400-13 24.400 0-6-6-18.400-6-24.400 0z') + '<g fill="none" stroke="#1B1A2E" stroke-width="1.500"><circle cx="25" cy="29" r="3.800"/><circle cx="35" cy="29" r="3.800"/></g>', coque: h => fr(h, 'M17 27c1-13 25-13 26 0-5-6-9-7-13-7s-8 1-13 7z'),
  rabo: h => fr(h, 'M17 27c0-14 26-14 26 0-4-3-7-6-8-8-4 4-12 5-18 8z'), chiquinhas: h => fr(h, 'M17 27c0-14 26-14 26 0-6-2-11-5-13-9-2 4-7 7-13 9z'), trancas: h => fr(h, 'M17 28c0-15 26-15 26 0-3-5-8-7-13-11-5 4-10 6-13 11z'), dreads: h => fr(h, 'M17 25c2-12 24-12 26 0-4-3-5-5-7-5-2 3-4 2-6 0-2 2-4 3-6 0-2 0-4 2-7 5z'),
  bald: h => fr(h, 'M20 34c0 14 20 14 20 0-3 4-17 4-20 0z'),
}
// tampa o alto da cabeça, para a testa não aparecer por cima da franja
const tampa = (h: string) => fr(h, 'M17.800 25c0-14.500 24.400-14.500 24.400 0-3-8.400-21.400-8.400-24.400 0z')
const pelos: Record<string, (h: string) => string> = {
  bigode: h => fr(h, 'M30 32.500c-3-1.500-7-.500-8 2.500 3 1 6 .500 8-1 2 1.500 5 2 8 1-1-3-5-4-8-2.500z'), cavanhaque: h => fr(h, 'M25 38.500c1 6 9 6 10 0-3 1.500-7 1.500-10 0z'), barba: h => fr(h, 'M18 30c0 18 24 18 24 0-2 3-4 3.500-6 3.500-2-1.500-10-1.500-12 0-2 0-4-.500-6-3.500z'),
}
const enfeita: Record<string, (k: string) => string> = {
  oculos: () => '<g fill="none" stroke="#1B1A2E" stroke-width="1.500"><rect x="20" y="25.500" width="8.500" height="7" rx="2"/><rect x="31.500" y="25.500" width="8.500" height="7" rx="2"/><path d="M28.500 28.500h3"/></g>', redondo: () => '<g fill="none" stroke="#D0321A" stroke-width="1.500"><circle cx="25" cy="29" r="4.200"/><circle cx="35" cy="29" r="4.200"/><path d="M29.200 28.500h1.600"/></g>',
  brincos: () => '<g fill="#FFCF40" stroke="#C97E14" stroke-width=".600"><circle cx="18" cy="36" r="2.200"/><circle cx="42" cy="36" r="2.200"/></g>', laco: k => `<g fill="${k}"><path d="M38 14l-8-4.500v9zM38 14l8-4.500v9z"/><circle cx="38" cy="14" r="2.200" fill="#fff"/></g>`,
  flor: () => `<g transform="translate(42 18)">${bolas('#FF9C8A', [[0, -3.6, 2.8], [3.5, -1, 2.8], [2.2, 3, 2.8], [-2.2, 3, 2.8], [-3.5, -1, 2.8]])}<circle r="2.200" fill="#FFCF40"/></g>`, faixa: k => `<path d="M17 24.500c3-9 23-9 26 0l.500-4.500c-4-9-23-9-27 0z" fill="${k}"/>`,
  lenco: k => `<path d="M16 25C15 5 45 5 44 25c-8-6-20-6-28 0z" fill="${k}"/><path d="M43 21c5-1 8 2 9 6-4 1-8-1-9-6z" fill="${k}"/>${bolas('#fff', [[24, 15, 1.2], [31, 12.5, 1.2], [37, 16, 1.2], [30, 18, 1.2]])}`, bone: k => `<path d="M16 23C16 7 44 7 44 23z" fill="${k}"/><path d="M14 23c8-4 26-4 40 1-2 3-6 2-10 1.500-10-1-20-1-28 0-2 0-3-1-2-2.500z" fill="${k}"/><path d="M16 23c8-3.500 20-3.500 28 0" stroke="#1B1A2E" stroke-opacity=".25" stroke-width="1.500" fill="none"/>`,
  chef: () => '<path d="M19 21v-7c-7-1-6-11 1-10 3-6 17-6 20 0 7-1 8 9 1 10v7z" fill="#fff"/><path d="M18.500 18h23v4.500c-8-2-15-2-23 0z" fill="#DCE4FF"/>',
}
// os pontos da estampa ficam sempre dentro da blusa
const blusa = (k: string, e?: string) => {
  const forma = 'M8 62c0-12 10-17 22-17s22 5 22 17z', claro = ['#FFCF40', '#FFFFFF'].includes(k), t = claro ? '#D0321A' : '#fff', base = `<path d="${forma}" fill="${k}"/>`
  if (e === 'listras') return base + `<g stroke="${t}" stroke-width="2.200" fill="none"><path d="M15.500 50.500c9-3 20-3 29 0M11 55.500c12-3 26-3 38 0"/></g>`
  if (e === 'bolinhas') return base + bolas(t, [[17, 53, 1.5], [24, 50, 1.5], [36, 50, 1.5], [43, 53, 1.5], [30, 54.5, 1.5], [21, 58, 1.5], [39, 58, 1.5], [13, 58.5, 1.5], [47, 58.5, 1.5]])
  if (e === 'xadrez') return base + `<g stroke="${t}" stroke-opacity=".55" stroke-width="2.400" fill="none"><path d="M18 48.500V60M25 46V60M35 46V60M42 48.500V60M13.500 52h33M10 57.500h40"/></g>`
  if (e === 'gola') return base + `<path d="M22 46l8 8 8-8-3-2H25z" fill="${t}"/><path d="M30 54v6" stroke="${t}" stroke-width="1.600"/>`
  return e === 'avental' ? base + `<path d="M21 60V51c5 2 13 2 18 0v9z" fill="#fff"/><path d="M21 51l1-5M39 51l-1-5" stroke="#fff" stroke-width="2"/><path d="M30 58.500c-3-2-4-4-2-5 1-.500 2 .500 2 1 0-.500 1-1.500 2-1 2 1 1 3-2 5z" fill="#D0321A"/>` : base
}
export const desenhoDoRosto = (v: Avatar) => {
  const { fundo, pele: p, cabelo: h, corte: t, roupa, barba, enfeite: x, estampa } = v, k = x && ['laco', 'faixa', 'lenco', 'bone'].includes(x) ? (roupa === '#FFFFFF' ? '#D0321A' : roupa) : roupa, laco = roupa === h ? '#FFCF40' : roupa
  // chapéu, boné e lenço cobrem o alto da cabeça
  const coberto = !!x && ['chef', 'bone', 'lenco'].includes(x), escuro = t === 'bald' || barba === 'barba' || barba === 'cavanhaque'
  return `<svg viewBox="0 0 60 60"><rect width="60" height="60" fill="${fundo}"/>${(tras[t] ?? (() => ''))(h, laco)}${blusa(roupa, estampa)}<rect x="25" y="36" width="10" height="12" rx="5" fill="${p}"/><ellipse cx="30" cy="29" rx="12" ry="14" fill="${p}"/>${barba && barba !== 'bigode' ? (pelos[barba]?.(h) ?? '') : ''}${coberto && t !== 'bald' && t !== 'bun' ? '' : (['bald', 'careca', 'raspado'].includes(t) ? '' : tampa(h)) + (frente[t] ?? (() => ''))(h)}<circle cx="25" cy="29" r="1.600" fill="#1B1A2E"/><circle cx="35" cy="29" r="1.600" fill="#1B1A2E"/><path d="M26 ${barba === 'bigode' ? 37 : 35.5}c2 2.500 6 2.500 8 0" stroke="${escuro && !['#F4F2F7', '#EBC46A', '#A9A8B8'].includes(h) ? '#fff' : '#1B1A2E'}" stroke-width="1.800" fill="none" stroke-linecap="round"/>${barba === 'bigode' ? pelos.bigode(h) : ''}${x ? (enfeita[x]?.(k) ?? '') : ''}</svg>`
}
const sorte = <X,>(l: readonly X[]) => l[Math.floor(Math.random() * l.length)]
export const surpresa = (): Avatar => ({ fundo: sorte(opcoes.fundo), pele: sorte(opcoes.pele), cabelo: sorte(opcoes.corCabelo), corte: sorte(cabelos), roupa: sorte(opcoes.roupa), estampa: sorte(estampas), enfeite: Math.random() < 0.5 ? 'nenhum' : sorte(enfeites), barba: Math.random() < 0.75 ? 'nenhuma' : sorte(barbas) })
