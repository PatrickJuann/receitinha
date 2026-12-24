import AsyncStorage from '@react-native-async-storage/async-storage'
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { AppState } from 'react-native'
import { itemPorExtenso, receitaPorExtenso } from './contas'
import { demo } from './demo'
import { sairDaConta } from './entrar'
import { nuvem, sb, temNuvem } from './nuvem'
import type { Acoes, Estado, Lida, Vitrine } from './tipos'

type Modo = 'abrindo' | 'fora' | 'demo' | 'conta'
export type Rascunho = { lida?: Lida; fala?: string; caderno?: string | null; pedido_id?: string | null; de_quem?: string; exemplo?: boolean }
type Loja = {
  modo: Modo; e: Estado; acoes: Acoes; semRede: boolean; grupo: string | null; escolherGrupo(g: string): void
  // guarda na memória as receitas públicas abertas agora, para todas as telas as enxergarem
  visitar(v: Vitrine | null): void
  recarregar(): Promise<void>; experimentar(): Promise<void>; sair(): Promise<void>; rascunho: Rascunho | null; porRascunho(r: Rascunho | null): void
  // pedidos de receita que a pessoa fechou neste aparelho
  fechados: string[]; fecharPedido(id: string): void
}
const vazio: Estado = { eu: '', perfis: [], grupos: [], membros: [], convites: [], receitas: [], receita_grupos: [], guardadas: [], segredos: [], panelas: [], feitos: [], curtidas: [], pedidos: [], encontros: [], pratos: [], comentarios: [], bloqueios: [] }
const Ctx = createContext<Loja>(null as never)
export const useLoja = () => useContext(Ctx)
const SEM_RECARGA = new Set(['carregar', 'url', 'enviar', 'ler', 'verConvite', 'apagarConta', 'buscarPublicas', 'perfilDe', 'denunciar'])
const MODO = 'modo', GRUPO = 'grupo', COPIA = 'copia-', FECHADOS = 'pedidos-fechados'

export const LojaProvider = ({ children }: { children: ReactNode }) => {
  const [modo, setModo] = useState<Modo>('abrindo'), [dados, setE] = useState(vazio), [visitas, setVisitas] = useState<Vitrine>({ receitas: [], perfis: [] }), [grupo, setGrupo] = useState<string | null>(null), [semRede, setSemRede] = useState(false)
  const [rascunho, porRascunho] = useState<Rascunho | null>(null), [fechados, setFechados] = useState<string[]>([]), modoRef = useRef<Modo>('abrindo'), vez = useRef(0)
  const vai = (m: Modo) => { modoRef.current = m; setModo(m) }

  const recarregar = useCallback(async () => {
    const m = modoRef.current, n = ++vez.current
    if (m !== 'demo' && m !== 'conta') return
    const novo = await (m === 'demo' ? demo : nuvem).carregar()
    if (n !== vez.current || modoRef.current !== m) return
    setE(novo); setSemRede(false)
    // cópia no aparelho para abrir as receitas sem internet
    if (m === 'conta') AsyncStorage.setItem(COPIA + novo.eu, JSON.stringify(novo)).catch(() => {})
  }, [])

  const abrirConta = useCallback(async (id: string) => {
    vai('conta')
    const c = await AsyncStorage.getItem(COPIA + id).catch(() => null)
    if (c) setE({ ...vazio, ...JSON.parse(c) })
    try { await recarregar() } catch { setSemRede(true) }
  }, [recarregar])

  useEffect(() => {
    AsyncStorage.getItem(GRUPO).then(g => g && setGrupo(g)).catch(() => {})
    AsyncStorage.getItem(FECHADOS).then(l => l && setFechados(JSON.parse(l))).catch(() => {})
    let fim = () => {}
    ;(async () => {
      const conta = temNuvem ? (await sb.auth.getSession()).data.session : null
      if (conta) await abrirConta(conta.user.id)
      else if ((await AsyncStorage.getItem(MODO)) === 'demo') { vai('demo'); await recarregar() }
      else vai('fora')
      if (!temNuvem) return
      const { data } = sb.auth.onAuthStateChange((ev, s) => {
        // fora do aviso, porque chamar o banco aqui dentro trava o login
        if (ev === 'SIGNED_IN' && s && modoRef.current !== 'conta') setTimeout(() => abrirConta(s.user.id), 0)
        if (ev === 'SIGNED_OUT' && modoRef.current === 'conta') { vai('fora'); setE(vazio) }
      })
      fim = () => data.subscription.unsubscribe()
    })().catch(() => vai('fora'))
    const s = AppState.addEventListener('change', a => { if (a === 'active' && modoRef.current === 'conta') recarregar().catch(() => setSemRede(true)) })
    return () => { fim(); s.remove() }
  }, [abrirConta, recarregar])

  // toda ação que muda algo recarrega o livro em seguida
  const acoes = useMemo(() => {
    const base = modo === 'conta' ? nuvem : demo
    return new Proxy(base, { get: (o, k: string) => { const f = (o as any)[k]; return typeof f !== 'function' || SEM_RECARGA.has(k) ? f : async (...a: unknown[]) => { const r = await f(...a); await recarregar().catch(() => setSemRede(true)); return r } } })
  }, [modo, recarregar])

  const visitar = useCallback((v: Vitrine | null) => { if (v) setVisitas(a => ({ receitas: [...a.receitas.filter(x => !v.receitas.some(y => y.id === x.id)), ...v.receitas], perfis: [...a.perfis.filter(x => !v.perfis.some(y => y.id === x.id)), ...v.perfis] })) }, [])
  const e = useMemo<Estado>(() => {
    const fora = new Set(dados.bloqueios.map(b => b.alvo)), tem = new Set(dados.receitas.map(r => r.id)), conheco = new Set(dados.perfis.map(p => p.id))
    return {
      ...dados, perfis: [...dados.perfis, ...visitas.perfis.filter(p => !conheco.has(p.id))],
      receitas: [...dados.receitas, ...visitas.receitas.filter(r => !tem.has(r.id) && r.dono !== dados.eu)].filter(r => !fora.has(r.dono)).map(receitaPorExtenso),
      segredos: dados.segredos.map(s => ({ ...s, ingrediente: itemPorExtenso(s.ingrediente) })),
      feitos: dados.feitos.filter(f => !fora.has(f.quem)), comentarios: dados.comentarios.filter(c => !fora.has(c.quem)),
    }
  }, [dados, visitas])

  const valor = useMemo<Loja>(() => ({
    visitar, modo, e, acoes, semRede, rascunho, porRascunho, recarregar,
    grupo: e.grupos.some(g => g.id === grupo) ? grupo : (e.grupos[0]?.id ?? null),
    fechados, fecharPedido: id => { const l = [...fechados.filter(x => x !== id), id].slice(-200); setFechados(l); AsyncStorage.setItem(FECHADOS, JSON.stringify(l)).catch(() => {}) },
    escolherGrupo: g => { setGrupo(g); AsyncStorage.setItem(GRUPO, g).catch(() => {}) },
    experimentar: async () => { await AsyncStorage.setItem(MODO, 'demo'); vai('demo'); await recarregar() },
    sair: async () => {
      if (modoRef.current === 'conta') { await AsyncStorage.removeItem(COPIA + e.eu); await sairDaConta() }
      await AsyncStorage.removeItem(MODO); vai('fora'); setE(vazio); setVisitas({ receitas: [], perfis: [] })
    },
  }), [modo, e, acoes, semRede, rascunho, grupo, fechados, recarregar, visitar])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}
