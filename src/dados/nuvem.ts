// Dados de verdade, no Supabase
import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
import * as Crypto from 'expo-crypto'
import { AppState, Platform } from 'react-native'
import type { Acoes, Estado, Ingrediente, Vitrine } from './tipos'

const URL_ = process.env.EXPO_PUBLIC_SUPABASE_URL ?? '', CHAVE = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? ''
export const temNuvem = !!URL_ && !!CHAVE
export const sb = createClient(URL_ || 'https://sem-projeto.supabase.co', CHAVE || 'sem-chave', {
  auth: { storage: AsyncStorage, autoRefreshToken: true, persistSession: true, detectSessionInUrl: false },
})
if (temNuvem && Platform.OS !== 'web') AppState.addEventListener('change', s => (s === 'active' ? sb.auth.startAutoRefresh() : sb.auth.stopAutoRefresh()))

const ok = <D>(r: { data: D; error: { message: string } | null }): D => { if (r.error) throw new Error(r.error.message); return r.data }
export const verConvitePublico = async (codigo: string) => (ok(await sb.rpc('ver_convite', { codigo })) as { grupo: string; pessoas: number }[])[0] ?? null
const eu = async () => { const { data } = await sb.auth.getSession(); if (!data.session) throw new Error('Entre na sua conta'); return data.session.user.id }
// o banco entrega no máximo 1000 linhas por vez
const ORDEM: Record<string, string[]> = { membros: ['grupo_id', 'user_id'], convites: ['grupo_id'], receita_grupos: ['receita_id', 'grupo_id'], guardadas: ['receita_id'], segredos: ['receita_id'], curtidas: ['feito_id', 'user_id'], bloqueios: ['alvo'] }
const tudo = async (tabela: string) => {
  const linhas: any[] = []
  for (let i = 0; ; i += 1000) {
    let q = sb.from(tabela).select('*')
    for (const c of ORDEM[tabela] ?? ['id']) q = q.order(c)
    const p = ok(await q.range(i, i + 999)) as any[]
    linhas.push(...p)
    if (p.length < 1000) return linhas
  }
}
const escondido: Ingrediente = { q: null, u: '', n: '', secreto: true }
const TIPOS: Record<string, string> = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', m4a: 'audio/mp4', mp4: 'audio/mp4', webm: 'audio/webm' }

export const nuvem: Acoes = {
  carregar: async () => {
    const quem = await eu()
    const nomes = ['perfis', 'grupos', 'membros', 'convites', 'receitas', 'receita_grupos', 'guardadas', 'segredos', 'panelas', 'feitos', 'curtidas', 'pedidos', 'encontros', 'pratos', 'comentarios', 'bloqueios']
    const t = await Promise.all(nomes.map(tudo))
    return { eu: quem, ...Object.fromEntries(nomes.map((n, i) => [n, t[i]])) } as Estado
  },
  salvarPerfil: async p => { ok(await sb.from('perfis').update(p).eq('id', await eu())) },
  salvarReceita: async (r, qual) => {
    const k = qual ?? Crypto.randomUUID(), sec = r.ingredientes.find(i => i.secreto && i.n), { origem_id, pedido_id, ...campos } = r
    // a receita vai sempre com o lugar do segredo vazio; o ingrediente vai para a tabela protegida
    const linha = { ...campos, ingredientes: r.ingredientes.map(i => (i.secreto ? escondido : i)) }
    if (!qual) ok(await sb.from('receitas').insert({ ...linha, id: k, origem_id: origem_id ?? null, pedido_id: pedido_id ?? null }))
    if (sec) {
      const { secreto: _, ...ingrediente } = sec
      const velho = ok(await sb.from('segredos').select('receita_id,grupo_id').in('receita_id', [k, origem_id ?? k])) ?? []
      const grupo_id = (velho.find(v => v.receita_id === k) ?? velho[0])?.grupo_id ?? null
      ok(await sb.from('segredos').upsert({ receita_id: k, grupo_id, ingrediente }))
    }
    if (qual) {
      ok(await sb.from('receitas').update(linha).eq('id', k))
      if (!sec) ok(await sb.from('segredos').delete().eq('receita_id', k))
    }
    return k
  },
  apagarReceita: async k => {
    const r = ok(await sb.from('receitas').select('foto,caderno').eq('id', k).single())
    ok(await sb.from('receitas').delete().eq('id', k))
    const fotos = [r?.foto, r?.caderno].filter(Boolean) as string[]
    if (fotos.length) await sb.storage.from('fotos').remove(fotos)
  },
  compartilhar: async (k, grupos, seg, publica) => {
    if (!publica) ok(await sb.from('receitas').update({ publica: false }).eq('id', k))
    const r = ok(await sb.from('receitas').select('ingredientes').eq('id', k).single())!, s = ok(await sb.from('segredos').select('*').eq('receita_id', k).maybeSingle())
    const cheia = (r.ingredientes as Ingrediente[]).map(i => (i.secreto && s ? (s.ingrediente as Ingrediente) : i))
    // protege primeiro e mostra depois, para o segredo nunca passar por quem é de fora
    if (seg) {
      ok(await sb.from('segredos').upsert({ receita_id: k, grupo_id: seg.grupo, ingrediente: cheia[seg.indice] }))
      ok(await sb.from('receitas').update({ ingredientes: cheia.map((i, n) => (n === seg.indice ? escondido : i)) }).eq('id', k))
    } else if (s) {
      ok(await sb.from('receitas').update({ ingredientes: cheia }).eq('id', k))
      ok(await sb.from('segredos').delete().eq('receita_id', k))
    }
    const ja = (ok(await sb.from('receita_grupos').select('grupo_id').eq('receita_id', k)) ?? []).map(x => x.grupo_id as string)
    const sai = ja.filter(g => !grupos.includes(g)), entra = grupos.filter(g => !ja.includes(g))
    if (sai.length) ok(await sb.from('receita_grupos').delete().eq('receita_id', k).in('grupo_id', sai))
    if (entra.length) ok(await sb.from('receita_grupos').insert(entra.map(grupo_id => ({ receita_id: k, grupo_id }))))
    if (publica) ok(await sb.from('receitas').update({ publica: true }).eq('id', k))
  },
  guardar: async (k, sim) => { ok(sim ? await sb.from('guardadas').insert({ receita_id: k }) : await sb.from('guardadas').delete().eq('receita_id', k)) },
  criarGrupo: async nome => ok(await sb.rpc('criar_grupo', { nome })) as string,
  verConvite: verConvitePublico,
  entrar: async codigo => ok(await sb.rpc('entrar_no_grupo', { codigo })) as string,
  trocarConvite: async grupo => { ok(await sb.rpc('trocar_convite', { grupo })) },
  sairDoGrupo: async (g, u) => { ok(await sb.from('membros').delete().eq('grupo_id', g).eq('user_id', u ?? (await eu()))) },
  escolherPanela: async (grupo, receita, dias) => { ok(await sb.rpc('escolher_panela', { grupo, receita, dias })) },
  postarFeito: async f => { ok(await sb.from('feitos').insert(f)) },
  apagarFeito: async k => { ok(await sb.from('feitos').delete().eq('id', k)) },
  curtir: async (k, sim) => { ok(sim ? await sb.from('curtidas').insert({ feito_id: k }) : await sb.from('curtidas').delete().eq('feito_id', k).eq('user_id', await eu())) },
  comentar: async (feito_id, texto) => { ok(await sb.from('comentarios').insert({ feito_id, texto })) },
  apagarComentario: async k => { ok(await sb.from('comentarios').delete().eq('id', k)) },
  buscarPublicas: async (busca, pular) => ok(await sb.rpc('receitas_publicas', { busca, pular })) as Vitrine,
  perfilDe: async pessoa => ok(await sb.rpc('perfil_de', { pessoa })) as Vitrine | null,
  bloquear: async (alvo, sim) => { ok(sim ? await sb.from('bloqueios').insert({ alvo }) : await sb.from('bloqueios').delete().eq('alvo', alvo)) },
  // denunciar de novo não é erro
  denunciar: async (tipo, alvo) => { const { error } = await sb.from('denuncias').insert({ tipo, alvo }); if (error && error.code !== '23505') throw new Error(error.message) },
  pedir: async p => { const id = Crypto.randomUUID(); ok(await sb.from('pedidos').insert({ ...p, id })); return avisar(id) },
  responder: async (pedido, r) => { ok(await sb.rpc('responder_pedido', { pedido, audio: r.audio, segundos: r.segundos, resposta: r.texto.slice(0, 4000) })); await avisar(pedido) },
  apagarPedido: async k => { ok(await sb.from('pedidos').delete().eq('id', k)) },
  criarEncontro: async e => { const k = Crypto.randomUUID(); ok(await sb.from('encontros').insert({ ...e, id: k })); return k },
  mudarPessoas: async (k, pessoas) => { ok(await sb.from('encontros').update({ pessoas }).eq('id', k)) },
  apagarEncontro: async k => { ok(await sb.from('encontros').delete().eq('id', k)) },
  porPrato: async p => { ok(await sb.from('pratos').insert(p)) },
  tirarPrato: async k => { ok(await sb.from('pratos').delete().eq('id', k)) },
  levar: async (prato, levo) => { ok(await sb.rpc('levar_prato', { prato, levo })) },
  enviar: async (balde, uri) => {
    const r = await fetch(uri), corpo = await r.arrayBuffer(), tipo = r.headers.get('content-type')?.split(';')[0] ?? ''
    const fim = Object.keys(TIPOS).find(k => TIPOS[k] === tipo) ?? (uri.split('.').pop()?.toLowerCase() || '')
    const ext = TIPOS[fim] ? fim : balde === 'fotos' ? 'jpg' : 'm4a', caminho = `${await eu()}/${Crypto.randomUUID()}.${ext}`
    const { error } = await sb.storage.from(balde).upload(caminho, corpo, { contentType: TIPOS[ext] })
    if (error) throw new Error(error.message)
    return caminho
  },
  url: async (balde, caminho) => { const { data, error } = await sb.storage.from(balde).createSignedUrl(caminho, 3600); if (error) throw error; return data.signedUrl },
  ler: async o => chama('ler-receita', o),
  apagarConta: async () => { await chama('apagar-conta', {}); await sb.auth.signOut({ scope: 'local' }) },
}
// a notificação é um extra: se ela falhar, o pedido continua valendo
const avisar = async (pedido: string) => { try { return !!(await chama('avisar', { pedido })).avisou } catch { return false } }
const chama = async (nome: string, corpo: object) => {
  const { data, error } = await sb.functions.invoke(nome, { body: corpo })
  if (error) { const j = await (error as { context?: Response }).context?.json?.().catch(() => null); throw new Error(j?.erro ?? 'Não deu certo agora. Tente de novo.') }
  return data
}
