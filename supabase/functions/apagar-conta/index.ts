// Apaga a conta de quem chamou: primeiro as fotos e os áudios, depois a pessoa (o banco apaga o resto junto)
import { withSupabase } from 'npm:@supabase/server@1'

export default {
  fetch: withSupabase({ auth: 'user' }, async (_req, ctx) => {
    const eu = ctx.userClaims?.id
    if (!eu) return Response.json({ erro: 'Entre na sua conta.' }, { status: 401 })
    try {
      for (const balde of ['fotos', 'audios']) for (;;) {
        const { data, error } = await ctx.supabaseAdmin.storage.from(balde).list(eu, { limit: 100 })
        if (error) throw error
        if (!data.length) break
        const r = await ctx.supabaseAdmin.storage.from(balde).remove(data.map(f => `${eu}/${f.name}`))
        if (r.error) throw r.error
        if (!r.data.length) throw new Error('arquivos não apagados')
      }
      const { error } = await ctx.supabaseAdmin.auth.admin.deleteUser(eu)
      if (error) throw error
      return Response.json({ ok: true })
    } catch (e) {
      console.error('falha ao apagar conta', (e as Error).message)
      return Response.json({ erro: 'Não consegui apagar a conta agora. Tente de novo.' }, { status: 500 })
    }
  }),
}
