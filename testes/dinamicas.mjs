// Testa as regras das dinâmicas.  Uso: PG=... node testes/dinamicas.mjs
import pg from 'pg'
const c = new pg.Client(process.env.PG || 'postgres://teste:teste@127.0.0.1:5432/receitas_dinamicas'); await c.connect()
let ok = 0, ruim = 0
const conf = (nome, v) => { v ? ok++ : ruim++; if (!v) console.log('FALHOU:', nome) }
const como = async (u, sql, p = []) => { await c.query('begin'); try { await c.query(`set local role ${u ? 'authenticated' : 'anon'}`); await c.query(`select set_config('request.jwt.claim.sub',$1,true)`, [u || '']); const r = await c.query(sql, p); await c.query('commit'); return r } catch (e) { await c.query('rollback'); return { erro: e.message, code: e.code, rows: [], rowCount: -1 } } }
const conta = async (n, meta) => (await c.query(`insert into auth.users(email,raw_user_meta_data) values ($1,$2) returning id`, [n + '@x.com', meta || { nome: n }])).rows[0].id
const ana = await conta('ana', { full_name: 'Ana Souza', name: 'Ana Souza' }), vo = await conta('Vó'), beto = await conta('Beto'), fora = await conta('Fora'), amiga = await conta('Amiga', {})
const nome = async u => (await c.query('select nome from perfis where id=$1', [u])).rows[0].nome
conf('nome do Google', await nome(ana) === 'Ana'); conf('sem nome', await nome(amiga) === 'Cozinheiro')
const g = (await como(ana, `select criar_grupo('Andrade') id`)).rows[0].id, cod = (await como(ana, 'select codigo from convites')).rows[0].codigo
await como(vo, 'select entrar_no_grupo($1)', [cod]); await como(beto, 'select entrar_no_grupo($1)', [cod])
const g2 = (await como(ana, `select criar_grupo('Amigas') id`)).rows[0].id, cod2 = (await como(ana, 'select codigo from convites where grupo_id=$1', [g2])).rows[0].codigo
await como(amiga, 'select entrar_no_grupo($1)', [cod2])
const rec = async (u, t, extra = {}) => { const o = { titulo: t, ...extra }, k = Object.keys(o); return como(u, `insert into receitas(${k}) values (${k.map((_, i) => '$' + (i + 1))}) returning *`, Object.values(o)) }
const bolo = (await rec(ana, 'Bolo', { caderno: ana + '/c.jpg', ingredientes: JSON.stringify([{ secreto: true }]) })).rows[0]
await como(ana, 'insert into receita_grupos values ($1,$2),($1,$3)', [bolo.id, g, g2])
await como(ana, `insert into storage.objects(bucket_id,name) values ('fotos',$1)`, [ana + '/c.jpg'])
// segredo
conf('sem segredo a amiga vê o caderno', (await como(amiga, 'select * from storage.objects')).rows.length === 1)
conf('outro não cria segredo', (await como(vo, `insert into segredos values ($1,$2,'{"n":"x"}')`, [bolo.id, g])).erro)
conf('dona cria segredo', !(await como(ana, `insert into segredos values ($1,$2,'{"n":"Raspa de laranja"}')`, [bolo.id, g])).erro)
conf('família lê segredo', (await como(vo, 'select * from segredos')).rows.length === 1)
conf('amiga vê receita sem segredo', (await como(amiga, 'select * from receitas')).rows.length === 1 && (await como(amiga, 'select * from segredos')).rows.length === 0)
conf('amiga não vê caderno com segredo', (await como(amiga, 'select * from storage.objects')).rows.length === 0 && (await como(vo, 'select * from storage.objects')).rows.length === 1)
conf('outro não muda nem apaga segredo', (await como(vo, `update segredos set grupo_id=null`)).rowCount === 0 && (await como(vo, `delete from segredos`)).rowCount === 0)
conf('segredo não vai para grupo alheio', (await como(ana, `update segredos set grupo_id=gen_random_uuid()`)).erro)
// panela
conf('vez é de quem entrou primeiro', (await como(beto, 'select vez_da_panela($1) v', [g])).rows[0].v === ana && (await como(fora, 'select vez_da_panela($1) v', [g])).rows[0].v === null)
conf('fora da vez não escolhe', (await como(beto, 'select escolher_panela($1,$2)', [g, bolo.id])).erro?.includes('vez'))
const part = (await rec(ana, 'Particular')).rows[0]
conf('receita precisa estar no grupo', (await como(ana, 'select escolher_panela($1,$2)', [g, part.id])).erro?.includes('Compartilhe'))
const pan = (await como(ana, 'select escolher_panela($1,$2,5) id', [g, bolo.id])).rows[0]?.id; conf('escolhe panela', pan)
conf('uma panela por vez', (await como(ana, 'select escolher_panela($1,$2)', [g, bolo.id])).erro?.includes('fogo'))
conf('a vez roda', (await como(ana, 'select vez_da_panela($1) v', [g])).rows[0].v === vo)
conf('não cria panela direto', (await como(beto, `insert into panelas(grupo_id,titulo,ate) values ($1,'x',now())`, [g])).erro)
conf('de fora não vê panela', (await como(fora, 'select * from panelas')).rows.length === 0 && (await como(amiga, 'select * from panelas')).rows.length === 0)
// feitos
const fe = (u, o) => { const k = Object.keys(o); return como(u, `insert into feitos(${k}) values (${k.map((_, i) => '$' + (i + 1))}) returning *`, Object.values(o)) }
const f1 = (await fe(vo, { grupo_id: g, receita_id: bolo.id, panela_id: pan, titulo: 'Bolo', foto: vo + '/f.jpg', recado: 'Ficou bom' })).rows[0]; conf('mostra o que fez', f1?.quem === vo)
await como(vo, `insert into storage.objects(bucket_id,name) values ('fotos',$1)`, [vo + '/f.jpg'])
conf('família vê a foto', (await como(beto, `select * from storage.objects where name like '%f.jpg'`)).rows.length === 1 && (await como(amiga, `select * from storage.objects where name like '%f.jpg'`)).rows.length === 0)
conf('não usa foto alheia', (await fe(beto, { grupo_id: g, titulo: 'x', foto: vo + '/f.jpg' })).erro)
conf('de fora não posta', (await fe(fora, { grupo_id: g, titulo: 'x' })).erro); conf('não posta por outro', (await fe(beto, { grupo_id: g, titulo: 'x', quem: vo })).erro)
conf('panela de outro grupo', (await fe(ana, { grupo_id: g2, titulo: 'x', panela_id: pan })).erro); conf('receita invisível', (await fe(vo, { grupo_id: g, titulo: 'x', receita_id: part.id })).erro)
conf('curte uma vez', !(await como(beto, 'insert into curtidas(feito_id) values ($1)', [f1.id])).erro && (await como(beto, 'insert into curtidas(feito_id) values ($1)', [f1.id])).erro)
conf('de fora não curte', (await como(fora, 'insert into curtidas(feito_id) values ($1)', [f1.id])).erro); conf('não tira curtida alheia', (await como(vo, 'delete from curtidas')).rowCount === 0)
conf('só quem fez ou admin apaga', (await como(beto, 'delete from feitos')).rowCount === 0)
// pedidos
const ped = (await como(ana, `insert into pedidos(grupo_id,para,para_nome,texto) values ($1,$2,'Vó','Rosquinha?') returning *`, [g, vo])).rows[0]; conf('pede pra vó', ped?.de === ana)
conf('não pede para fora do grupo', (await como(ana, `insert into pedidos(grupo_id,para,para_nome,texto) values ($1,$2,'x','x')`, [g, fora])).erro)
conf('pede para quem não tem conta', !(await como(ana, `insert into pedidos(grupo_id,para_nome,texto) values ($1,'Tia Nena','Pamonha?')`, [g])).erro)
conf('não forja resposta', (await como(beto, `insert into pedidos(grupo_id,para_nome,texto,resposta) values ($1,'x','x','y')`, [g])).erro && (await como(beto, `update pedidos set resposta='x'`)).erro)
conf('de fora não responde', (await como(fora, `select responder_pedido($1,null,null,'oi')`, [ped.id])).erro)
conf('áudio alheio', (await como(vo, `select responder_pedido($1,$2,9,'')`, [ped.id, ana + '/a.m4a'])).erro); conf('resposta vazia', (await como(vo, `select responder_pedido($1,null,null,' ')`, [ped.id])).erro)
await como(vo, `insert into storage.objects(bucket_id,name) values ('audios',$1)`, [vo + '/a.m4a'])
conf('áudio solto é só de quem gravou', (await como(ana, `select * from storage.objects where bucket_id='audios'`)).rows.length === 0)
conf('vó responde', !(await como(vo, `select responder_pedido($1,$2,102,'')`, [ped.id, vo + '/a.m4a'])).erro)
conf('família ouve', (await como(beto, `select * from storage.objects where bucket_id='audios'`)).rows.length === 1 && (await como(amiga, `select * from storage.objects where bucket_id='audios'`)).rows.length === 0)
conf('outro não troca a resposta', (await como(beto, `select responder_pedido($1,null,null,'troquei')`, [ped.id])).erro)
conf('receita nasce do pedido', !(await rec(ana, 'Rosquinha', { pedido_id: ped.id })).erro && (await rec(fora, 'x', { pedido_id: ped.id })).erro)
// encontro
const en = (await como(ana, `insert into encontros(grupo_id,titulo,quando,onde,pessoas) values ($1,'Almoço',now()+interval '3 days','Casa da vó',14) returning *`, [g])).rows[0]; conf('marca encontro', en)
conf('de fora não marca', (await como(fora, `insert into encontros(grupo_id,titulo,quando) values ($1,'x',now())`, [g])).erro)
const pr = (await como(beto, `insert into pratos(encontro_id,nome,receita_id) values ($1,'Bolo',$2) returning *`, [en.id, bolo.id])).rows[0]; conf('põe prato na lista', pr && !pr.quem)
conf('não escala outro', (await como(beto, `insert into pratos(encontro_id,nome,quem) values ($1,'x',$2)`, [en.id, vo])).erro)
conf('de fora não leva', (await como(fora, 'select levar_prato($1,true)', [pr.id])).erro)
conf('leva', !(await como(vo, 'select levar_prato($1,true)', [pr.id])).erro); conf('prato já tem dono', (await como(beto, 'select levar_prato($1,true)', [pr.id])).erro)
await como(beto, 'select levar_prato($1,false)', [pr.id]); conf('não tira o prato do outro', (await c.query('select quem from pratos where id=$1', [pr.id])).rows[0].quem === vo)
await como(vo, 'select levar_prato($1,false)', [pr.id]); conf('desiste', (await c.query('select quem from pratos where id=$1', [pr.id])).rows[0].quem === null)
conf('só quem marcou muda', (await como(beto, `update encontros set titulo='x'`)).rowCount === 0 && (await como(ana, `update encontros set pessoas=20`)).rowCount === 1)
// limite da IA
let u; for (let i = 0; i < 21; i++) u = await como(ana, 'select usar_ia() n'); conf('limite diário da IA', u.erro?.includes('20') && (await como(ana, `update leituras set vezes=0`)).erro && !(await como(vo, 'select usar_ia()')).erro)
for (const t of ['pedidos', 'segredos', 'panelas', 'feitos', 'curtidas', 'encontros', 'pratos', 'leituras']) conf('visitante não lê ' + t, (await como(null, `select * from ${t}`)).erro)
for (const t of ['pedidos', 'segredos', 'panelas', 'feitos', 'curtidas', 'encontros', 'pratos']) conf('de fora não lê ' + t, (await como(fora, `select * from ${t}`)).rows.length === 0)
// grupo do segredo some: só a dona continua lendo; apagar conta limpa tudo sem erro
await c.query('delete from grupos where id=$1', [g]); conf('segredo volta para a dona', (await como(ana, 'select * from segredos')).rows.length === 1 && (await como(amiga, 'select * from segredos')).rows.length === 0)
await c.query('delete from auth.users where id=$1', [ana]); conf('apagar conta', (await c.query('select 1 from receitas where dono=$1', [ana])).rows.length === 0 && (await c.query(`select papel from membros where grupo_id=$1`, [g2])).rows[0]?.papel === 'admin')
console.log(`${ok} regras passaram, ${ruim} falharam`); await c.end(); process.exit(ruim ? 1 : 0)
