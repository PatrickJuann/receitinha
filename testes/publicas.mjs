// Testa receita pública, perfil, comentários, denúncia e bloqueio.  Uso: PG=... node testes/publicas.mjs
import pg from 'pg'
const c = new pg.Client(process.env.PG || 'postgres://teste:teste@127.0.0.1:5432/receitas_publicas'); await c.connect()
let ok = 0, ruim = 0
const conf = (nome, v) => { v ? ok++ : ruim++; if (!v) console.log('FALHOU:', nome) }
const como = async (u, sql, p = []) => { await c.query('begin'); try { await c.query(`set local role ${u ? 'authenticated' : 'anon'}`); await c.query(`select set_config('request.jwt.claim.sub',$1,true)`, [u || '']); const r = await c.query(sql, p); await c.query('commit'); return r } catch (e) { await c.query('rollback'); return { erro: e.message, code: e.code, rows: [], rowCount: -1 } } }
const conta = async n => (await c.query(`insert into auth.users(email,raw_user_meta_data) values ($1,$2) returning id`, [n + '@x.com', { nome: n }])).rows[0].id
const [ana, vo, fora] = [await conta('Ana'), await conta('Vó'), await conta('Fora')]
const g = (await como(ana, `select criar_grupo('Andrade') id`)).rows[0].id, cod = (await como(ana, 'select codigo from convites')).rows[0].codigo
await como(vo, 'select entrar_no_grupo($1)', [cod])
const rec = async (u, o) => { const k = Object.keys(o); return como(u, `insert into receitas(${k}) values (${k.map((_, i) => '$' + (i + 1))}) returning *`, Object.values(o)) }
const busca = async (u, q = '') => (await como(u, 'select receitas_publicas($1) j', [q])).rows[0]?.j, perfil = async (u, de) => (await como(u, 'select perfil_de($1) j', [de])).rows[0]?.j
const r = (await rec(ana, { titulo: 'Pão de mel', foto: ana + '/f.jpg', caderno: ana + '/c.jpg', ingredientes: JSON.stringify([{ secreto: true, n: '' }]) })).rows[0], part = (await rec(ana, { titulo: 'Particular' })).rows[0]
await como(ana, `insert into storage.objects(bucket_id,name) values ('fotos',$1),('fotos',$2)`, [ana + '/f.jpg', ana + '/c.jpg'])
await como(ana, `insert into segredos values ($1,$2,'{"n":"Cravo"}')`, [r.id, g])
const fotos = async u => (await como(u, `select name from storage.objects`)).rows.map(x => x.name.split('/')[1]).sort().join()
// particular
conf('nasce particular', r.publica === false && (await busca(fora)).receitas.length === 0)
conf('perfil de estranho sem pública não abre', (await perfil(fora, ana)) == null)
conf('não guarda nem faz versão de particular', (await como(fora, 'insert into guardadas(receita_id) values ($1)', [r.id])).erro && (await rec(fora, { titulo: 'x', origem_id: r.id })).erro)
conf('outro não publica', (await como(vo, 'update receitas set publica=true')).rowCount === 0)
// pública
await como(ana, 'update receitas set publica=true where id=$1', [r.id])
let b = await busca(fora, 'pao de MEL')
conf('busca sem acento acha', b.receitas.length === 1 && b.perfis[0].nome === 'Ana'); conf('busca pelo nome da pessoa', (await busca(fora, 'ana')).receitas.length === 1); conf('busca que não existe', (await busca(fora, 'xyz')).receitas.length === 0)
conf('caderno e segredo não saem', b.receitas[0].caderno === null && !JSON.stringify(b).includes('Cravo') && !JSON.stringify(b).includes('c.jpg'))
conf('visitante sem conta não busca', (await como(null, `select receitas_publicas('')`)).erro && (await como(null, 'select perfil_de($1)', [ana])).erro)
conf('perfil mostra só a pública', (await perfil(fora, ana)).receitas.map(x => x.id).join() === r.id); conf('perfil da família abre', (await perfil(ana, vo)).perfis[0].nome === 'Vó' && (await perfil(ana, vo)).receitas.length === 0)
conf('pública não entra sozinha no livro', (await como(fora, 'select * from receitas')).rows.length === 0)
conf('foto da pública abre, caderno não', await fotos(fora) === 'f.jpg')
conf('guarda pública', !(await como(fora, 'insert into guardadas(receita_id) values ($1)', [r.id])).erro && (await como(fora, 'select * from receitas')).rows.length === 1 && (await como(fora, 'select nome from perfis')).rows.length === 2)
conf('guardada não abre segredo nem caderno', (await como(fora, 'select * from segredos')).rows.length === 0 && await fotos(fora) === 'f.jpg')
const v = (await rec(fora, { titulo: 'Meu pão', origem_id: r.id })).rows[0]; conf('versão de pública', v?.raiz_id === r.id)
conf('estranho não edita', (await como(fora, `update receitas set titulo='x' where id=$1`, [r.id])).rowCount === 0)
await como(ana, 'update receitas set publica=false where id=$1', [r.id])
conf('voltou a particular, some', (await como(fora, 'select * from receitas where id=$1', [r.id])).rows.length === 0 && (await busca(fora)).receitas.length === 0 && await fotos(fora) === '')
await como(ana, 'update receitas set publica=true where id=$1', [r.id])
// feed
const f = (await como(ana, `insert into feitos(grupo_id,titulo) values ($1,'Pão') returning *`, [g])).rows[0]
const com = (u, t, id = f.id) => como(u, 'insert into comentarios(feito_id,texto) values ($1,$2) returning *', [id, t])
const c1 = (await com(vo, 'Que lindo!')).rows[0]; conf('família comenta', c1?.quem === vo); conf('vazio não vai', (await com(vo, '  ')).erro)
conf('de fora não comenta nem lê', (await com(fora, 'oi')).erro && (await como(fora, 'select * from comentarios')).rows.length === 0 && (await como(null, 'select * from comentarios')).erro)
conf('não comenta por outro', (await como(vo, 'insert into comentarios(feito_id,texto,quem) values ($1,$2,$3)', [f.id, 'x', ana])).erro); conf('não edita comentário', (await como(vo, `update comentarios set texto='x'`)).erro)
const f2 = (await como(vo, `insert into feitos(grupo_id,titulo) values ($1,'Bolo') returning *`, [g])).rows[0], c2 = (await com(ana, 'Hum', f2.id)).rows[0]
conf('quem postou apaga comentário na sua foto', (await como(vo, 'delete from comentarios where id=$1', [c2.id])).rowCount === 1)
const c3 = (await com(ana, 'Obrigada')).rows[0]; conf('membro não apaga o alheio', (await como(vo, 'delete from comentarios where id=$1', [c3.id])).rowCount === 0); conf('quem escreveu apaga', (await como(vo, 'delete from comentarios where id=$1', [c1.id])).rowCount === 1)
// denúncia e bloqueio
conf('denuncia', !(await como(fora, `insert into denuncias(tipo,alvo,motivo) values ('receita',$1,'x')`, [r.id])).erro); conf('denúncia repetida', (await como(fora, `insert into denuncias(tipo,alvo) values ('receita',$1)`, [r.id])).code === '23505')
conf('ninguém lê denúncias', (await como(ana, 'select * from denuncias')).erro && (await como(null, 'select * from denuncias')).erro)
conf('bloqueia', !(await como(ana, 'insert into bloqueios(alvo) values ($1)', [fora])).erro)
conf('bloqueado não vê mais nada', (await busca(fora)).receitas.length === 0 && (await perfil(fora, ana)) == null && (await como(fora, 'select * from receitas where id=$1', [r.id])).rows.length === 0 && await fotos(fora) === '')
conf('bloqueado não sabe', (await como(fora, 'select * from bloqueios')).rows.length === 0); conf('não bloqueia por outro', (await como(fora, 'insert into bloqueios(quem,alvo) values ($1,$2)', [ana, vo])).erro)
conf('quem bloqueou vê o nome para desfazer', (await como(ana, 'select nome from perfis where id=$1', [fora])).rows.length === 1)
await como(ana, 'delete from bloqueios'); conf('desbloqueia', (await busca(fora)).receitas.length === 1)
await c.query('delete from auth.users where id=$1', [ana]); conf('apagar conta', (await busca(fora)).receitas.length === 0 && (await c.query('select * from receitas where id=$1', [v.id])).rows.length === 1)
console.log(`${ok} regras passaram, ${ruim} falharam`); await c.end(); process.exit(ruim ? 1 : 0)
