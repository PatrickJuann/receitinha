// Contas e textos do app, sem depender de tela nem de internet
import { porExtenso } from './abreviacoes.ts'
import type { Estado, Feito, Ingrediente, Passo, Receita } from './tipos'

const FR: [number, string][] = [[0.25, '¼'], [1 / 3, '⅓'], [0.5, '½'], [2 / 3, '⅔'], [0.75, '¾']]
export const numero = (q: number) => {
  if (q >= 20) return String(Math.round(q))
  const i = Math.floor(q + 0.04), r = q - i
  if (Math.abs(r) <= 0.04 && i > 0) return String(i)
  const f = FR.find(([v]) => Math.abs(r - v) < 0.045)
  if (f) return (i || '') + f[1]
  return String(Math.round(q * 10) / 10 || Math.round(q * 100) / 100).replace('.', ',')
}
const FIXAS = /^(g|kg|mg|ml|l|litro)$/i
const INVARIAVEIS = /^(g|kg|mg|ml|l)$/i
export const plural = (u: string, q: number) => {
  const [p, ...resto] = u.split(' ')
  if (!p || q < 2 || INVARIAVEIS.test(p) || /s$/.test(p)) return u
  const v = /ão$/.test(p) ? p.replace(/ão$/, 'ões') : /[rz]$/.test(p) ? p + 'es' : /m$/.test(p) ? p.replace(/m$/, 'ns') : p + 's'
  return [v, ...resto].join(' ')
}
export const quantidade = (i: Ingrediente, fator = 1) => (i.q == null ? i.u : `${numero(i.q * fator)}${i.u ? ' ' + plural(i.u, i.q * fator) : ''}`)

const MED = 'xícaras?|colheres|colher|copos?|latas?|caixinhas?|caixas?|pacotes?|pacotinhos?|dentes?|maços?|pés?|ramos?|folhas?|fatias?|pitadas?|gotas?|potes?|vidros?|garrafas?|tabletes?|cubos?|cabeças?|punhados?|litros?|unidades?|dúzias?|envelopes?|barras?|quilos?|gramas?|kg|mg|ml|g|l'
const TAM = '(?: (?:\\([^)]*\\)|de (?:sopa|sobremesa|chá|café|requeijão)|americanos?|cheias?|cheios?|rasas?))*'
const SING: Record<string, string> = { colheres: 'colher', gramas: 'g', grama: 'g', quilos: 'kg', quilo: 'kg' }
const paraNumero = (t: string) => {
  const s = t.trim().replace(',', '.')
  const g = s.match(/^(\d+(?:\.\d+)?)?\s*([¼⅓½⅔¾])$/)
  if (g) return Number(g[1] || 0) + FR.find(f => f[1] === g[2])![0]
  const m = s.match(/^(\d+)\s*(?:e\s*)?(\d+)\/(\d+)$/)
  if (m) return Number(m[1]) + Number(m[2]) / Number(m[3])
  const f = s.match(/^(\d+)\/(\d+)$/)
  return f ? Number(f[1]) / Number(f[2]) : Number(s)
}
const maiuscula = (t: string) => t.charAt(0).toUpperCase() + t.slice(1)
export const lerIngrediente = (linha: string): Ingrediente => {
  const t = porExtenso(linha.replace(/^[\s•*·-]+/, '')).replace(/\s+/g, ' ').trim()
  const m = t.match(/^(\d+\s*(?:e\s*)?\d+\/[1-9]\d*|\d+\/[1-9]\d*|\d*\s*[¼⅓½⅔¾]|\d+(?:[.,]\d+)?|meia?|uma?|dois|duas|três)(?![\p{L}\d]*[/%])\s*(.*)$/iu)
  if (m) {
    const palavra: Record<string, number> = { meia: 0.5, meio: 0.5, um: 1, uma: 1, dois: 2, duas: 2, três: 3 }
    const q = palavra[m[1].toLowerCase()] ?? paraNumero(m[1])
    let resto = m[2], u = ''
    const e = resto.match(new RegExp(`^(${MED})(?![\\p{L}])(${TAM})\\s*(?:de |do |da )?`, 'iu'))
    if (e && resto.length > e[0].trimEnd().length) {
      const p = e[1].toLowerCase()
      u = (SING[p] ?? (FIXAS.test(p) ? p : p.replace(/s$/, ''))) + e[2]
      resto = resto.slice(e[0].length)
    }
    const meia = resto.match(/^e mei[ao]\s+(?:de )?(.*)$/i)
    if (resto && Number.isFinite(q) && q > 0) return meia ? { q: q + 0.5, u, n: maiuscula(meia[1]) } : { q, u, n: maiuscula(resto) }
  }
  const g = t.match(/^(.*?)[,]?\s+(a gosto|à vontade|quanto baste|no olho|o quanto baste)$/i)
  return g ? { q: null, u: g[2].toLowerCase(), n: maiuscula(g[1]) } : { q: null, u: '', n: maiuscula(t) }
}
// como num livro de receitas: primeiro a quantidade, depois o que é. "3 xícaras" + "de óleo", "4" + "ovos", "" + "Sal a gosto"
export const partes = (i: Ingrediente, fator = 1) => {
  if (i.q == null) return { q: '', n: [i.n, i.u].filter(Boolean).join(' ') }
  const n = i.n.charAt(0).toLowerCase() + i.n.slice(1)
  return { q: quantidade(i, fator), n: i.u ? `de ${n}` : n }
}
export const escreverIngrediente = (i: Ingrediente) => {
  const { q, n } = partes(i)
  return q ? `${q} ${n}` : n
}
export const lerPasso = (t: string): Passo => {
  const l = porExtenso(t, true).replace(/^\s*(?:passo\s*)?\d+\s*[.):-]\s*/i, '').trim(), m = l.match(/^([^:.\n]{2,32}):\s+([\s\S]+)$/)
  return m ? { titulo: m[1], texto: maiuscula(m[2]) } : { titulo: '', texto: l }
}
// receitas guardadas antes do de-para também aparecem por extenso
export const itemPorExtenso = (i: Ingrediente): Ingrediente => {
  const t = escreverIngrediente(i), x = porExtenso(t)
  if (!i.n || x === t) return i
  const l = lerIngrediente(x)
  return { ...i, ...l, q: i.q ?? l.q }
}
export const receitaPorExtenso = (r: Receita): Receita => ({ ...r, ingredientes: r.ingredientes.map(itemPorExtenso), passos: r.passos.map(p => ({ ...p, texto: porExtenso(p.texto, true) })), dica: porExtenso(r.dica, true) })
export const escreverPasso = (p: Passo) => (p.titulo ? `${p.titulo}: ${p.texto}` : p.texto)
// "asse por 1 hora e 20 minutos" vira um cronômetro de 80 minutos
export const tempoDoPasso = (t: string): number | null => {
  const h = t.match(/(\d+(?:[.,]\d+)?|meia|uma|duas)\s*(?:horas?|h(?![a-z]))(?:\s*(?:e\s*)?(meia|\d+))?/i)
  const pal: Record<string, number> = { meia: 0.5, uma: 1, duas: 2 }
  if (h) return Math.round((pal[h[1].toLowerCase()] ?? Number(h[1].replace(',', '.'))) * 60 + (h[2] ? (h[2].toLowerCase() === 'meia' ? 30 : Number(h[2])) : 0)) || null
  const m = t.match(/(\d+)(?:\s*(?:a|até|-)\s*(\d+))?\s*min/i)
  return m ? Number(m[1]) || null : null
}
export const relogio = (s: number) => {
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), d = (n: number) => String(n).padStart(2, '0')
  return h ? `${h}:${d(m)}:${d(s % 60)}` : `${d(m)}:${d(s % 60)}`
}

// ---------- o que a pessoa vê
export const pessoa = (e: Estado, id?: string | null) => e.perfis.find(p => p.id === id) ?? { id: id ?? '', nome: 'Alguém da família', avatar: {} }
export const membrosDe = (e: Estado, g: string) => e.membros.filter(m => m.grupo_id === g).sort((a, b) => a.entrou_em.localeCompare(b.entrou_em) || a.user_id.localeCompare(b.user_id))
export const souAdmin = (e: Estado, g: string) => e.membros.some(m => m.grupo_id === g && m.user_id === e.eu && m.papel === 'admin')
export const meuLivro = (e: Estado) => e.receitas.filter(r => r.dono === e.eu || e.guardadas.some(g => g.receita_id === r.id)).sort((a, b) => b.criado_em.localeCompare(a.criado_em))
export const receitasDoGrupo = (e: Estado, g: string) => {
  const ids = new Set(e.receita_grupos.filter(x => x.grupo_id === g).map(x => x.receita_id))
  return e.receitas.filter(r => ids.has(r.id)).sort((a, b) => a.titulo.localeCompare(b.titulo, 'pt-BR'))
}
// de onde vem o acesso: público, pelo grupo ou só de quem escreveu
export const alcance = (e: Estado, r: Receita): 'publica' | 'familia' | 'privada' => (r.publica ? 'publica' : e.receita_grupos.some(x => x.receita_id === r.id) ? 'familia' : 'privada')
export type NoFeed = { tipo: 'feito'; quando: string; feito: Feito } | { tipo: 'receita'; quando: string; receita: Receita }
// o feed mistura o que cada um cozinhou com as receitas que chegaram ao grupo
export const feedDoGrupo = (e: Estado, g: string): NoFeed[] => [
  ...e.feitos.filter(f => f.grupo_id === g).map(f => ({ tipo: 'feito' as const, quando: f.criado_em, feito: f })),
  ...e.receita_grupos.filter(x => x.grupo_id === g).flatMap(x => { const r = e.receitas.find(y => y.id === x.receita_id); return r ? [{ tipo: 'receita' as const, quando: x.criado_em, receita: r }] : [] }),
].sort((a, b) => b.quando.localeCompare(a.quando))
// junta o ingrediente secreto quando a pessoa é da família do segredo
export const ingredientes = (e: Estado, r: Receita): Ingrediente[] => {
  const s = e.segredos.find(x => x.receita_id === r.id)
  return r.ingredientes.map(i => (i.secreto ? (s ? { ...s.ingrediente, secreto: true } : { q: null, u: '', n: '', secreto: true }) : i))
}
export const versoes = (e: Estado, r: Receita) => e.receitas.filter(x => x.raiz_id === r.raiz_id).sort((a, b) => a.criado_em.localeCompare(b.criado_em))
export const diferencas = (e: Estado, r: Receita) => {
  const o = e.receitas.find(x => x.id === r.origem_id)
  if (!o) return []
  const lin = (x: Receita) => ingredientes(e, x).filter(i => i.n).map(escreverIngrediente)
  const a = lin(o), b = lin(r)
  return [...a.filter(x => !b.includes(x)).map(t => ({ sai: true, t })), ...b.filter(x => !a.includes(x)).map(t => ({ sai: false, t }))]
}
const hoje = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
export const panelaAtual = (e: Estado, g: string) => e.panelas.filter(p => p.grupo_id === g && p.ate >= hoje()).sort((a, b) => b.criado_em.localeCompare(a.criado_em))[0]
export const vezDaPanela = (e: Estado, g: string) => {
  const ultima = (u: string) => e.panelas.filter(p => p.grupo_id === g && p.escolhida_por === u).map(p => p.criado_em).sort().pop() ?? ''
  return [...membrosDe(e, g)].sort((a, b) => ultima(a.user_id).localeCompare(ultima(b.user_id)))[0]?.user_id
}
const DIAS = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'], MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const dataLonga = (iso: string) => { const d = new Date(iso.length === 10 ? iso + 'T12:00:00' : iso); return `${DIAS[d.getDay()]}, ${d.getDate()} de ${MESES[d.getMonth()]}` }
export const hora = (iso: string) => { const d = new Date(iso); return `${d.getHours()}h${d.getMinutes() ? String(d.getMinutes()).padStart(2, '0') : ''}` }
export const faz = (iso: string, agora = Date.now()) => {
  const m = Math.floor((agora - new Date(iso).getTime()) / 60000), d = new Date(iso)
  if (m < 1) return 'agora'
  if (m < 60) return `há ${m} min`
  if (m < 24 * 60) return `há ${Math.floor(m / 60)} h`
  if (m < 48 * 60) return 'ontem'
  return m < 7 * 24 * 60 ? `há ${Math.floor(m / 1440)} dias` : `${d.getDate()} de ${MESES[d.getMonth()]}`
}
// aceita o código solto ou o link inteiro do convite
export const codigoDoConvite = (t: string) => (t.match(/\/c\/([A-Za-z0-9]+)/)?.[1] ?? t).replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 10)
export const cita = (s: string) => /^(a|vó|vo|tia|mãe|dona|prima|madrinha)\b/i.test(s)
export const de = (e: Estado, r: Receita) => r.de_quem || pessoa(e, r.dono).nome

// lista de compras de quem leva vários pratos: soma o que tem o mesmo nome e a mesma medida
export const listaDeCompras = (e: Estado, encontro: string) => {
  const en = e.encontros.find(x => x.id === encontro), soma = new Map<string, Ingrediente>()
  if (!en) return []
  for (const p of e.pratos.filter(x => x.encontro_id === encontro && x.quem === e.eu)) {
    const r = e.receitas.find(x => x.id === p.receita_id)
    if (!r) continue
    // quem rende em porções acompanha o número de pessoas; bolo, pão e docinho não saem com menos de uma receita
    const vezes = /^por[çc]/i.test(r.unidade) ? en.pessoas / r.rendimento : Math.max(1, en.pessoas / r.rendimento)
    for (const i of ingredientes(e, r)) {
      if (!i.n) continue
      const k = i.n.toLowerCase() + '|' + i.u, j = soma.get(k), q = i.q == null ? null : i.q * vezes
      soma.set(k, { ...i, q: q == null ? (j?.q ?? null) : (j?.q ?? 0) + q })
    }
  }
  // ovo, cebola e lata se compram inteiros
  return [...soma.values()].map(i => (i.q != null && /^(|lata|pote|pacote|caixa|garrafa|maço|pé)$/.test(i.u) ? { ...i, q: Math.ceil(i.q - 0.01) } : i)).sort((a, b) => a.n.localeCompare(b.n, 'pt-BR'))
}
export const duracao = (m: number) => (m < 60 ? `${m} min` : `${Math.floor(m / 60)}h${m % 60 ? String(m % 60).padStart(2, '0') : ''}`)
export const textoDaReceita = (e: Estado, r: Receita, esconder: boolean) => {
  const ings = (esconder ? r.ingredientes : ingredientes(e, r)).map(i => (i.secreto && (esconder || !i.n) ? '• Ingrediente secreto da família' : '• ' + escreverIngrediente(i)))
  return [`*${r.titulo}*`, `De ${de(e, r)}, rende ${r.rendimento} ${r.unidade}`, '', '*Ingredientes*', ...ings, '', '*Modo de fazer*', ...r.passos.map((p, i) => `${i + 1}. ${escreverPasso(p)}`), ...(r.dica ? ['', `Dica: ${r.dica}`] : []), '', '_Guardada no Receitinha, o livro de receitas da família_'].join('\n')
}
