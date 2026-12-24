// Testa o filtro de palavras ofensivas.  Uso: PG=... node testes/filtro.mjs
import pg from 'pg'
const c = new pg.Client(process.env.PG || 'postgres://teste:teste@127.0.0.1:5432/receitas_filtro'); await c.connect()
let ok = 0, ruim = 0
const conf = (nome, v) => { v ? ok++ : ruim++; if (!v) console.log('FALHOU:', nome) }
const ofende = async t => (await c.query('select privado.ofende($1) o', [t])).rows[0].o
for (const t of ['Seu CARALHO', 'que porra é essa', 'vai se foder', 'Cuzão', 'viado']) conf('barra: ' + t, await ofende(t))
for (const t of ['Pau de canela', 'Peru de Natal', 'Rosca de coco', 'Cacete francês', 'Punheta de bacalhau', 'Espaguete à puttanesca', 'Coxinha da Dona Pinto', 'Deputada', 'Computador', 'Cuscuz', 'Veado assado', 'Arroz crioulo', 'Disputa', '', null]) conf('passa: ' + t, !(await ofende(t)))
const u = (await c.query(`insert into auth.users(email,raw_user_meta_data) values ('f@x.com','{"nome":"Ana"}') returning id`)).rows[0].id
const como = async (sql, p = []) => { await c.query('begin'); try { await c.query('set local role authenticated'); await c.query(`select set_config('request.jwt.claim.sub',$1,true)`, [u]); const r = await c.query(sql, p); await c.query('commit'); return r } catch (e) { await c.query('rollback'); return { code: e.code, msg: e.message } } }
conf('receita limpa entra', (await como(`insert into receitas(titulo) values ('Bolo')`)).rowCount === 1)
conf('título ofensivo não entra', (await como(`insert into receitas(titulo) values ('Bolo da porra')`)).code === 'P0004')
conf('passo ofensivo não entra', (await como(`insert into receitas(titulo,passos) values ('Bolo','[{"t":"Mexa essa porra"}]')`)).code === 'P0004')
conf('mudança ofensiva não entra', (await como(`update receitas set dica='caralho'`)).code === 'P0004')
conf('mudança limpa entra', (await como(`update receitas set publica=true`)).rowCount === 1)
conf('nome ofensivo no perfil não entra', (await como(`update perfis set nome='Vadia'`)).code === 'P0004')
conf('nome de grupo ofensivo não entra', (await como(`select criar_grupo('Putaria')`)).code === 'P0004')
console.log(`${ok} regras passaram, ${ruim} falharam`); await c.end(); process.exit(ruim ? 1 : 0)
