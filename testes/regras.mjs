// Testa as regras de acesso com contas de famílias diferentes.  Uso: node testes/regras.mjs
import pg from 'pg'; import fs from 'node:fs'; import { randomUUID } from 'node:crypto'
const url = process.env.PG || 'postgres://teste:teste@127.0.0.1:5432/receitas_regras'
const c = new pg.Client(url); await c.connect()
let ok = 0, ruim = 0
const conf = (nome, v) => { v ? ok++ : ruim++; if (!v) console.log('FALHOU:', nome) }
const como = async (u, sql, p = []) => { await c.query('begin'); try { await c.query(`set local role ${u ? 'authenticated' : 'anon'}`); await c.query(`select set_config('request.jwt.claim.sub',$1,true)`, [u || '']); const r = await c.query(sql, p); await c.query('commit'); return r } catch (e) { await c.query('rollback'); return { erro: e.message, code: e.code, rows: [], rowCount: -1 } } }
const conta = async n => (await c.query(`insert into auth.users(email,raw_user_meta_data) values ($1,$2) returning id`, [n + '@x.com', { nome: n }])).rows[0].id
const [ana, vo, beto, fora] = [await conta('Ana'), await conta('Vó'), await conta('Beto'), await conta('Fora')]
conf('perfil criado', (await como(ana, 'select nome from perfis')).rows[0]?.nome === 'Ana')
const g = (await como(ana, `select criar_grupo('Andrade') id`)).rows[0].id
conf('sem conta não cria grupo', (await como(null, `select criar_grupo('x')`)).erro)
const cod = (await como(ana, 'select codigo from convites')).rows[0].codigo
conf('código com 10 letras', /^[A-HJ-NP-Z2-9]{10}$/.test(cod))
conf('de fora não vê código', (await como(fora, 'select * from convites')).rows.length === 0)
conf('visitante não lê tabelas', (await como(null, 'select * from receitas')).erro && (await como(null, 'select * from convites')).erro)
conf('visitante vê nome do convite', (await como(null, 'select * from ver_convite($1)', [cod.toLowerCase().slice(0, 5) + ' ' + cod.slice(5)])).rows[0]?.grupo === 'Andrade')
conf('código errado', (await como(vo, `select entrar_no_grupo('ERRADO')`)).code === 'P0002')
await como(vo, 'select entrar_no_grupo($1)', [cod]); await como(beto, 'select entrar_no_grupo($1)', [cod])
conf('entrar duas vezes não duplica', !(await como(vo, 'select entrar_no_grupo($1)', [cod])).erro && (await como(ana, 'select * from membros')).rows.length === 3)
conf('não entra direto na tabela', (await como(fora, `insert into membros(grupo_id,user_id) values ($1,$2)`, [g, fora])).erro)
conf('membro não vira admin', (await como(beto, `update membros set papel='admin'`)).erro)
const nova = (u, extra = {}) => { const o = { titulo: 'Bolo', ...extra }; const k = Object.keys(o); return como(u, `insert into receitas(${k}) values (${k.map((_, i) => '$' + (i + 1))}) returning *`, Object.values(o)) }
let r = await nova(vo); const bolo = r.rows[0]; conf('cria receita', bolo && bolo.raiz_id === bolo.id && bolo.dono === vo)
conf('não cria em nome de outro', (await nova(fora, { dono: vo })).erro)
conf('particular é invisível', (await como(ana, 'select * from receitas')).rows.length === 0)
conf('outro não compartilha', (await como(ana, 'insert into receita_grupos values ($1,$2)', [bolo.id, g])).erro)
conf('dona compartilha', !(await como(vo, 'insert into receita_grupos values ($1,$2)', [bolo.id, g])).erro)
conf('família vê', (await como(ana, 'select * from receitas')).rows.length === 1)
conf('de fora não vê', (await como(fora, 'select * from receitas')).rows.length === 0 && (await como(fora, 'select * from perfis')).rows.length === 1 && (await como(fora, 'select * from receita_grupos')).rows.length === 0)
conf('família não edita nem apaga', (await como(ana, `update receitas set titulo='x'`)).rowCount === 0 && (await como(ana, `delete from receitas`)).rowCount === 0)
r = await nova(ana, { titulo: 'Bolo da Ana', origem_id: bolo.id }); const v2 = r.rows[0]; conf('versão entra na árvore', v2?.raiz_id === bolo.id)
conf('de fora não cria versão', (await nova(fora, { origem_id: bolo.id })).erro)
conf('raiz falsa é corrigida', (await nova(fora, { raiz_id: bolo.id })).rows[0]?.raiz_id !== bolo.id)
await como(ana, 'update receitas set raiz_id=$1, dono=$2 where id=$3', [randomUUID(), fora, v2.id])
conf('dono e raiz não mudam', (await c.query('select dono,raiz_id from receitas where id=$1', [v2.id])).rows[0].dono === ana)
conf('compartilhar em grupo alheio', (await (async () => { const f = (await nova(fora)).rows[0]; return como(fora, 'insert into receita_grupos values ($1,$2)', [f.id, g]) })()).erro)
conf('guardar receita da família', !(await como(ana, 'insert into guardadas(receita_id) values ($1)', [bolo.id])).erro)
conf('de fora não guarda', (await como(fora, 'insert into guardadas(receita_id) values ($1)', [bolo.id])).erro)
// fotos
const f1 = vo + '/a.jpg'
conf('envia foto na própria pasta', !(await como(vo, `insert into storage.objects(bucket_id,name) values ('fotos',$1)`, [f1])).erro)
conf('não envia na pasta alheia', (await como(ana, `insert into storage.objects(bucket_id,name) values ('fotos',$1)`, [vo + '/b.jpg'])).erro)
conf('foto solta é só da dona', (await como(ana, `select * from storage.objects`)).rows.length === 0)
await como(vo, 'update receitas set foto=$1 where id=$2', [f1, bolo.id])
conf('família vê foto da receita', (await como(ana, `select * from storage.objects`)).rows.length === 1)
conf('de fora não vê foto', (await como(fora, `select * from storage.objects`)).rows.length === 0)
conf('não aponta para foto alheia', (await nova(fora, { foto: f1 })).erro && (await como(fora, 'update receitas set foto=$1', [f1])).erro)
// administração
conf('membro não troca convite', (await como(beto, 'select trocar_convite($1)', [g])).erro)
const c2 = (await como(ana, 'select trocar_convite($1) c', [g])).rows[0].c
conf('convite antigo morre', (await como(fora, 'select entrar_no_grupo($1)', [cod])).erro && c2 !== cod)
conf('membro não remove outro', (await como(beto, 'delete from membros where user_id=$1', [vo])).rowCount === 0)
conf('membro não renomeia', (await como(beto, `update grupos set nome='x'`)).rowCount === 0 && (await como(ana, `update grupos set nome='Silva'`)).rowCount === 1)
conf('admin sai e outro assume', (await como(ana, 'delete from membros where user_id=$1', [ana])).rowCount === 1 && (await c.query(`select user_id from membros where papel='admin'`)).rows[0].user_id === vo)
conf('quem sai deixa de ver', (await como(ana, 'select * from receitas where dono<>$1', [ana])).rows.length === 0)
conf('admin remove', (await como(vo, 'delete from membros where user_id=$1', [beto])).rowCount === 1)
await como(vo, 'delete from membros where user_id=$1', [vo])
conf('grupo vazio some', (await c.query('select * from grupos')).rows.length === 0 && (await c.query('select * from receita_grupos')).rows.length === 0 && (await c.query('select * from receitas')).rows.length >= 2)
conf('apagar a original mantém a versão', (await como(vo, 'delete from receitas where id=$1', [bolo.id])).rowCount === 1 && (await c.query('select * from receitas where id=$1', [v2.id])).rows.length === 1)
conf('funções privadas fechadas', (await como(null, 'select privado.sou_membro($1)', [g])).erro && (await como(ana, 'select privado.gera_codigo()')).erro)
console.log(`${ok} regras passaram, ${ruim} falharam`); await c.end(); process.exit(ruim ? 1 : 0)
