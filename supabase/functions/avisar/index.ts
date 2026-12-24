// Avisa no celular: quem recebeu um pedido de receita, ou quem pediu, quando a receita chega
import { withSupabase } from 'npm:@supabase/server@1'

const nada = () => Response.json({ avisou: false })

export default {
  fetch: withSupabase({ auth: 'user' }, async (req, ctx) => {
    const eu = ctx.userClaims?.id, corpo = await req.json().catch(() => null) as { pedido?: unknown } | null, bd = ctx.supabaseAdmin
    if (!eu || typeof corpo?.pedido !== 'string' || !/^[0-9a-f-]{36}$/i.test(corpo.pedido)) return Response.json({ erro: 'Pedido incompleto.' }, { status: 400 })
    try {
      const { data: p, error } = await bd.from('pedidos').select('id,grupo_id,de,para,texto,respondido_por').eq('id', corpo.pedido).maybeSingle()
      if (error) throw error
      if (!p) return nada()
      const chegou = !!p.respondido_por
      // só quem fez o pedido avisa quem vai contar, e só quem contou avisa quem pediu
      if (eu !== (chegou ? p.respondido_por : p.de)) return nada()
      const quem = chegou ? p.de : p.para
      if (!quem || quem === eu) return nada()

      const [m, b, eus] = await Promise.all([
        bd.from('membros').select('user_id').eq('grupo_id', p.grupo_id).in('user_id', [eu, quem]),
        bd.from('bloqueios').select('quem').or(`and(quem.eq.${quem},alvo.eq.${eu}),and(quem.eq.${eu},alvo.eq.${quem})`).limit(1),
        bd.from('perfis').select('nome').eq('id', eu).single(),
      ])
      if (m.error || b.error || eus.error) throw m.error ?? b.error ?? eus.error
      if (m.data.length < 2 || b.data.length) return nada()

      const coluna = chegou ? 'resposta_avisada_em' : 'avisado_em'
      const vez = await bd.from('pedidos').update({ [coluna]: new Date().toISOString() }).eq('id', p.id).is(coluna, null).select('id')
      if (vez.error) throw vez.error
      if (!vez.data.length) return nada()

      const aps = await bd.from('aparelhos').select('token').eq('user_id', quem)
      if (aps.error) throw aps.error
      if (!aps.data.length) return nada()

      let texto = p.texto as string, url = `/falar?pedido=${p.id}`
      if (chegou) {
        const r = await bd.from('receitas').select('id,titulo').eq('pedido_id', p.id).eq('dono', eu).order('criado_em', { ascending: false }).limit(1).maybeSingle()
        if (r.error) throw r.error
        texto = r.data?.titulo ?? texto; url = r.data ? `/receita/${r.data.id}` : '/pedidos'
      }
      const title = chegou ? `${eus.data.nome} contou a receita` : `${eus.data.nome} quer aprender com você`
      const resp = await fetch('https://exp.host/--/api/v2/push/send', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, signal: AbortSignal.timeout(10_000),
        body: JSON.stringify(aps.data.map(a => ({ to: a.token, title, body: texto.slice(0, 170), sound: 'default', channelId: 'pedidos', data: { url } }))),
      })
      if (!resp.ok) { console.error('envio recusado', resp.status); return nada() }
      const { data } = await resp.json() as { data: { status: string; details?: { error?: string } }[] }
      // aparelho que tirou o app não recebe mais
      const mortos = aps.data.filter((_, i) => data[i]?.details?.error === 'DeviceNotRegistered').map(a => a.token)
      if (mortos.length) await bd.from('aparelhos').delete().in('token', mortos)
      for (const d of data) if (d.status !== 'ok') console.error('aviso não saiu', d.details?.error)
      return Response.json({ avisou: data.some(d => d.status === 'ok') })
    } catch (e) {
      console.error('falha ao avisar', (e as Error).message)
      return Response.json({ erro: 'Não consegui avisar agora.' }, { status: 500 })
    }
  }),
}
