// Testa os aparelhos que recebem notificação.  Uso: PG=... node testes/avisos.mjs
import pg from 'pg'
const c = new pg.Client(process.env.PG || 'postgres://teste:teste@127.0.0.1:5432/receitas_avisos'); await c.connect()
let ok = 0, ruim = 0
const conf = (nome, v) => { v ? ok++ : ruim++; if (!v) console.log('FALHOU:', nome) }
const como = async (u, sql, p = []) => { await c.query('begin'); try { await c.query(`set local role ${u ? 'authenticated' : 'anon'}`); await c.query(`select set_config('request.jwt.claim.sub',$1,true)`, [u || '']); const r = await c.query(sql, p); await c.query('commit'); return r } catch (e) { await c.query('rollback'); return { erro: e.message, rows: [], rowCount: -1 } } }
const conta = async n => (await c.query(`insert into auth.users(email,raw_user_meta_data) values ($1,$2) returning id`, [n + '@x.com', { nome: n }])).rows[0].id
const [ana, vo] = [await conta('Ana'), await conta('Vó')], T = 'ExponentPushToken[abc]', de = async t => (await c.query('select user_id from aparelhos where token=$1', [t])).rows[0]?.user_id
const guarda = (u, t = T, p = 'ios') => como(u, 'select guardar_aparelho($1,$2)', [t, p])
conf('guarda', !(await guarda(ana)).erro && await de(T) === ana); conf('de novo não duplica', !(await guarda(ana)).erro)
conf('passa para quem entrou depois', !(await guarda(vo)).erro && await de(T) === vo)
await como(ana, 'select tirar_aparelho($1)', [T]); conf('outra pessoa não tira', await de(T) === vo)
await como(vo, 'select tirar_aparelho($1)', [T]); conf('dona tira', !(await de(T)))
conf('sem conta não guarda', (await guarda(null)).erro); conf('token estranho não entra', (await guarda(ana, 'https://x')).erro && (await guarda(ana, T, 'web')).erro)
await guarda(ana); conf('ninguém lê nem mexe direto', (await como(ana, 'select * from aparelhos')).erro && (await como(ana, 'delete from aparelhos')).erro && (await como(ana, `insert into aparelhos values ('ExponentPushToken[z]',$1,'ios')`, [ana])).erro)
for (let i = 0; i < 12; i++) await guarda(ana, `ExponentPushToken[n${i}]`)
conf('no máximo 10', (await c.query('select count(*)::int n from aparelhos where user_id=$1', [ana])).rows[0].n === 10)
const g = (await como(ana, `select criar_grupo('A') id`)).rows[0].id
conf('pedido não nasce avisado à força', (await como(ana, `insert into pedidos(grupo_id,para_nome,texto,avisado_em) values ($1,'x','y',now())`, [g])).erro && !(await como(ana, `insert into pedidos(grupo_id,para_nome,texto) values ($1,'x','y')`, [g])).erro)
await c.query('delete from auth.users where id=$1', [ana]); conf('conta apagada leva os aparelhos', (await c.query('select 1 from aparelhos where user_id=$1', [ana])).rows.length === 0)
console.log(ok, 'ok,', ruim, 'falhas'); await c.end(); process.exit(ruim ? 1 : 0)
