// Família de exemplo para experimentar sem conta. Tudo fica só neste aparelho.
import AsyncStorage from '@react-native-async-storage/async-storage'
import * as Crypto from 'expo-crypto'
import { lerIngrediente, lerPasso } from './contas'
import type { Acoes, Avatar, Estado, Receita } from './tipos'

const CHAVE = 'demo-v4', id = () => Crypto.randomUUID(), agora = () => new Date().toISOString()
const dia = (n: number, h = 12, m = 30) => { const d = new Date(); d.setDate(d.getDate() + n); d.setHours(h, m, 0, 0); return d.toISOString() }
const av = (fundo: string, pele: string, cabelo: string, corte: string, roupa: string, mais: Partial<Avatar> = {}) => ({ fundo, pele, cabelo, corte, roupa, ...mais })
const semente = (): Estado => {
  const r = (i: string, dono: string, titulo: string, o: Partial<Receita> & { ing: string[]; pas: string[] }): Receita => {
    const { ing, pas, ...resto } = o
    return { id: i, dono, titulo, categoria: 'salgado', de_quem: '', da_vo: false, rendimento: 6, unidade: 'porções', minutos: 60, dica: '', arte: 'panela', cor: 'rosa', foto: null, caderno: null, origem_id: null, raiz_id: i, mudanca: '', pedido_id: null, publica: false, criado_em: dia(-30), mudou_em: dia(-30), ingredientes: ing.map(lerIngrediente), passos: pas.map(lerPasso), ...resto }
  }
  const bolo = ['3 cenouras médias', '4 ovos', '1 xícara de óleo', '2 xícaras de açúcar', '2 1/2 xícaras de farinha de trigo', '1 colher de sopa de fermento']
  const fazBolo = ['Ligue o forno: Aqueça a 180 °C. Unte uma forma média com óleo e farinha.', 'Bata tudo: No liquidificador, bata a cenoura picada, os ovos e o óleo por 3 minutos.', 'Misture à mão: Passe para uma tigela. Junte açúcar, farinha e, por último, o fermento.', 'Asse o bolo: Leve ao forno por 40 minutos. Espete um palito: saiu seco, está pronto.', 'Cubra: Derreta manteiga, chocolate e açúcar com um pouco de leite. Despeje no bolo quente.']
  const receitas = [
    r('bolo', 'vo', 'Bolo de cenoura', { categoria: 'doce', da_vo: true, rendimento: 12, unidade: 'fatias', minutos: 55, arte: 'bolo', cor: 'rosa', dica: 'Não abre o forno antes de 30 minutos, senão murcha!', ing: bolo, pas: fazBolo, criado_em: dia(-90), mudanca: 'Aprendi com a vizinha, dona Nair, no ano em que o Beto nasceu.' }),
    r('bolo2', 'celia', 'Bolo de cenoura fofinho', { categoria: 'doce', rendimento: 12, unidade: 'fatias', minutos: 55, arte: 'bolo', cor: 'amarelo', origem_id: 'bolo', raiz_id: 'bolo', mudanca: 'Mãe, desculpa, mas ficou melhor.', ing: ['3 cenouras médias', '4 ovos', '1/2 xícara de óleo', '1 pote de iogurte natural', ...bolo.slice(3)], pas: fazBolo, criado_em: dia(-60) }),
    r('bolo3', 'ana', 'Bolo de cenoura com brigadeiro', { categoria: 'doce', rendimento: 12, unidade: 'fatias', minutos: 70, arte: 'bolo', cor: 'coral', origem_id: 'bolo', raiz_id: 'bolo', mudanca: 'Versão de aniversário do Pedro.', ing: [...bolo, '1 lata de leite condensado', '3 colheres de sopa de chocolate em pó'], pas: [...fazBolo.slice(0, 4), 'Cubra: Cozinhe o leite condensado com o chocolate até virar brigadeiro mole. Espalhe no bolo morno.'], criado_em: dia(-20) }),
    r('feijoada', 'beto', 'Feijoada de sábado', { arte: 'feijao', cor: 'amarelo', rendimento: 8, minutos: 180, dica: 'Bagaço de laranja na panela corta a gordura.', ing: ['1 kg de feijão preto', '500 g de carne seca', '400 g de costelinha', '2 paios', '6 dentes de alho', '3 folhas de louro', 'Sal a gosto'], pas: ['Dessalgue: Deixe as carnes de molho de um dia para o outro, trocando a água.', 'Cozinhe: Feijão, carnes e louro na panela de pressão por 40 minutos.', 'Refogue: Doure o alho, junte duas conchas de feijão e amasse.', 'Apure: Volte tudo para a panela e deixe em fogo baixo por 30 minutos.'] }),
    r('pudim', 'vo', 'Pudim de leite', { categoria: 'doce', da_vo: true, arte: 'pudim', cor: 'ceu', rendimento: 10, unidade: 'fatias', minutos: 90, ing: ['1 lata de leite condensado', '2 latas de leite', '3 ovos', '1 xícara de açúcar'], pas: ['Calda: Derreta o açúcar na forma até dourar.', 'Bata: Leite condensado, leite e ovos no liquidificador por 2 minutos.', 'Asse: Em banho-maria, por 1 hora e 20 minutos.', 'Gele: Deixe na geladeira por 4 horas antes de virar.'], criado_em: dia(-50) }),
    r('pao', 'celia', 'Pão de queijo', { arte: 'pao', cor: 'coral', rendimento: 30, unidade: 'pãezinhos', minutos: 45, ing: ['500 g de polvilho azedo', '1 copo de leite', '1/2 copo de óleo', '2 ovos', '200 g de queijo meia cura', '1 colher de chá de sal'], pas: ['Escalde: Ferva o leite com o óleo e jogue sobre o polvilho.', 'Sove: Morno, junte ovos, sal e queijo. Sove até soltar da mão.', 'Asse: Faça bolinhas e asse a 200 °C por 25 minutos.'], criado_em: dia(-40) }),
    r('lasanha', 'celia', 'Lasanha da Célia', { arte: 'lasanha', cor: 'ceu', minutos: 80, ing: ['500 g de massa de lasanha', '500 g de carne moída', '2 latas de molho de tomate', '300 g de queijo', '1 cebola'], pas: ['Molho: Refogue a cebola e a carne, junte o tomate e cozinhe por 20 minutos.', 'Monte: Camadas de molho, massa e queijo.', 'Asse: Forno a 200 °C por 35 minutos.'], criado_em: dia(-25) }),
    r('brig', 'ana', 'Brigadeiro', { categoria: 'doce', arte: 'brig', cor: 'rosa', rendimento: 25, unidade: 'docinhos', minutos: 25, ing: ['1 lata de leite condensado', '3 colheres de sopa de chocolate em pó', '1 colher de sopa de manteiga', 'Granulado a gosto'], pas: ['Mexa: Tudo na panela, em fogo baixo, por 10 minutos, até desgrudar do fundo.', 'Enrole: Deixe esfriar, enrole com manteiga na mão e passe no granulado.'], criado_em: dia(-10) }),
    r('rosquinha', 'vo', 'Rosquinha de pinga', { categoria: 'doce', da_vo: true, pedido_id: 'q1', arte: 'rosquinha', cor: 'menta', rendimento: 40, unidade: 'rosquinhas', minutos: 60, ing: ['1 kg de farinha de trigo', '4 ovos', '1 xícara de açúcar', '1/2 copo de pinga'], pas: ['Massa: Misture tudo e vá pondo farinha até soltar da mão.', 'Asse: Enrole as rosquinhas e asse a 180 °C por 25 minutos.'], criado_em: dia(-1, 20) }),
  ]
  for (const x of receitas) x.publica = ['bolo', 'brig', 'lasanha'].includes(x.id)
  // de gente que não é do grupo: aparecem só na busca e no perfil
  const deFora = [
    r('moqueca', 'marta', 'Moqueca de banana-da-terra', { publica: true, arte: 'moqueca', cor: 'menta', rendimento: 4, minutos: 40, dica: 'Banana bem madura desmancha. Escolha as firmes.', ing: ['4 bananas-da-terra', '1 vidro de leite de coco', '2 tomates', '1 pimentão', '3 colheres de sopa de azeite de dendê', 'Coentro a gosto'], pas: ['Refogue: Doure a cebola, o tomate e o pimentão no azeite.', 'Cozinhe: Junte a banana e o leite de coco por 15 minutos.', 'Finalize: Dendê e coentro por cima, com o fogo já baixo.'], criado_em: dia(-3) }),
    r('cuca', 'marta', 'Cuca de uva', { publica: true, categoria: 'doce', de_quem: 'Oma Hilda', arte: 'bolo_simples', cor: 'ceu', rendimento: 12, unidade: 'fatias', minutos: 90, ing: ['3 xícaras de farinha de trigo', '1 xícara de açúcar', '2 ovos', '1 copo de leite morno', '500 g de uva', '100 g de manteiga'], pas: ['Massa: Misture tudo, menos a uva, e deixe crescer por 40 minutos.', 'Farofa: Esfregue manteiga, açúcar e farinha com os dedos.', 'Asse: Uva por cima, farofa e forno a 180 °C por 35 minutos.'], criado_em: dia(-8) }),
    r('limonada', 'davi', 'Limonada com capim-santo', { publica: true, categoria: 'bebida', arte: 'copo', cor: 'coral', rendimento: 6, unidade: 'copos', minutos: 10, ing: ['4 limões', '1 litro de água gelada', '1 maço de capim-santo', 'Açúcar a gosto'], pas: ['Bata: Capim-santo com metade da água.', 'Coe e misture: Junte o limão, o resto da água e o açúcar.'], criado_em: dia(-5) }),
  ]
  // ainda só no livro da Ana, para experimentar compartilhar de dentro do grupo
  const soDela = [
    r('coxinha', 'ana', 'Coxinha de frango', { arte: 'coxinha', cor: 'menta', rendimento: 20, unidade: 'coxinhas', minutos: 90, ing: ['500 g de peito de frango', '3 xícaras de farinha de trigo', '3 xícaras de caldo de frango', '2 colheres de sopa de manteiga', '1 cebola', 'Farinha de rosca a gosto'], pas: ['Recheio: Cozinhe, desfie e tempere o frango.', 'Massa: Ferva o caldo com a manteiga, jogue a farinha de uma vez e mexa até soltar da panela.', 'Modele: Recheie, feche em gota, passe na farinha de rosca e frite por 5 minutos.'], criado_em: dia(-5) }),
    r('pizza', 'ana', 'Pizza de sexta', { arte: 'pizza', cor: 'lilas', rendimento: 8, unidade: 'fatias', minutos: 70, ing: ['3 xícaras de farinha de trigo', '1 colher de sopa de fermento biológico', '1 copo de água morna', '1 lata de molho de tomate', '300 g de queijo', 'Manjericão a gosto'], pas: ['Massa: Misture, sove e deixe crescer por 40 minutos.', 'Monte: Abra, espalhe o molho e o queijo.', 'Asse: Forno a 230 °C por 15 minutos.'], criado_em: dia(-4) }),
    r('pave', 'ana', 'Pavê de chocolate', { categoria: 'doce', arte: 'pave', cor: 'amarelo', rendimento: 10, minutos: 40, ing: ['2 pacotes de biscoito de maisena', '1 lata de leite condensado', '500 ml de leite', '4 colheres de sopa de chocolate em pó', '1 caixinha de creme de leite'], pas: ['Creme: Cozinhe o leite, o leite condensado e o chocolate por 10 minutos.', 'Monte: Camadas de biscoito e creme.', 'Gele: Leve à geladeira por 4 horas.'], criado_em: dia(-3) }),
  ]
  const pao = receitas.find(x => x.id === 'pao')!
  pao.ingredientes[5] = { q: null, u: '', n: '', secreto: true }
  const g = 'andrade', pri = 'primas', fam = ['vo', 'celia', 'beto', 'ana', 'julia', 'pedro']
  return {
    eu: 'ana',
    perfis: [{ id: 'ana', nome: 'Ana', avatar: av('#FFCF40', '#C98A5E', '#2B1414', 'cachos', '#2340C7', { estampa: 'avental' }) }, { id: 'vo', nome: 'Vó Lourdes', avatar: av('#FFC2CC', '#E9B48E', '#F4F2F7', 'bun', '#7A3FA8', { estampa: 'bolinhas' }) }, { id: 'celia', nome: 'Tia Célia', avatar: av('#FFCF40', '#C98A5E', '#7A2E12', 'chanel', '#D0321A', { enfeite: 'flor' }) }, { id: 'beto', nome: 'Tio Beto', avatar: av('#DCE4FF', '#A86B43', '#1B1A2E', 'bald', '#F58A1F', { estampa: 'xadrez' }) }, { id: 'julia', nome: 'Júlia', avatar: av('#FFC2CC', '#8A5533', '#1B1A2E', 'trancas', '#FFCF40', { estampa: 'listras' }) }, { id: 'pedro', nome: 'Pedro', avatar: av('#DCE4FF', '#E0A57C', '#5A2F14', 'topete', '#2F8F9D', { enfeite: 'oculos', estampa: 'gola' }) }, { id: 'marta', nome: 'Marta', avatar: av('#FF9C8A', '#F3CDA8', '#C97E14', 'rabo', '#3E9B4F', { enfeite: 'brincos' }) }, { id: 'davi', nome: 'Davi', avatar: av('#DCE4FF', '#5E3822', '#1B1A2E', 'dreads', '#FFCF40', { estampa: 'bolinhas' }) }],
    grupos: [{ id: g, nome: 'Família Andrade', criado_por: 'ana', criado_em: dia(-100) }, { id: pri, nome: 'Primas na cozinha', criado_por: 'julia', criado_em: dia(-20) }],
    membros: [...fam.map((u, i) => ({ grupo_id: g, user_id: u, papel: u === 'ana' ? ('admin' as const) : ('membro' as const), entrou_em: dia(-100 + i) })), ...['julia', 'ana'].map((u, i) => ({ grupo_id: pri, user_id: u, papel: i ? ('membro' as const) : ('admin' as const), entrou_em: dia(-20 + i) }))],
    convites: [{ grupo_id: g, codigo: 'COUVEFLOR2' }, { grupo_id: pri, codigo: 'PRMASCZ234' }],
    receitas: [...receitas, ...soDela, ...deFora], receita_grupos: [...receitas.map(x => ({ receita_id: x.id, grupo_id: g, criado_em: x.criado_em })), { receita_id: 'brig', grupo_id: pri, criado_em: dia(-9) }],
    guardadas: ['bolo', 'feijoada', 'pudim', 'pao', 'lasanha'].map(receita_id => ({ receita_id })),
    segredos: [{ receita_id: 'pao', grupo_id: g, ingrediente: { q: 1, u: 'pitada', n: 'Noz-moscada ralada na hora' } }],
    panelas: [{ id: 'p0', grupo_id: g, receita_id: 'pudim', titulo: 'Pudim de leite', escolhida_por: 'vo', ate: dia(-15).slice(0, 10), criado_em: dia(-22) }, { id: 'p1', grupo_id: g, receita_id: 'lasanha', titulo: 'Lasanha da Célia', escolhida_por: 'celia', ate: dia(-6).slice(0, 10), criado_em: dia(-13) }, { id: 'p2', grupo_id: g, receita_id: 'feijoada', titulo: 'Feijoada de sábado', escolhida_por: 'beto', ate: dia(4).slice(0, 10), criado_em: dia(-2) }],
    feitos: [{ id: 'f1', grupo_id: g, receita_id: 'feijoada', panela_id: 'p2', titulo: 'Feijoada de sábado', quem: 'beto', foto: null, recado: 'A original!', criado_em: dia(-2, 14) }, { id: 'f2', grupo_id: g, receita_id: 'feijoada', panela_id: 'p2', titulo: 'Feijoada de sábado', quem: 'vo', foto: null, recado: 'Faltou louro', criado_em: dia(-1, 13) }, { id: 'f3', grupo_id: g, receita_id: 'feijoada', panela_id: 'p2', titulo: 'Feijoada de sábado', quem: 'celia', foto: null, recado: 'Com paio em dobro', criado_em: dia(-1, 19) }, { id: 'f4', grupo_id: g, receita_id: 'pao', panela_id: null, titulo: 'Pão de queijo', quem: 'julia', foto: null, recado: 'Ficou igual ao da tia!', criado_em: dia(-1, 20) }],
    curtidas: [...['vo', 'celia', 'pedro'].map(user_id => ({ feito_id: 'f4', user_id })), ...['ana', 'celia'].map(user_id => ({ feito_id: 'f3', user_id }))],
    comentarios: [{ id: 'c1', feito_id: 'f4', quem: 'celia', texto: 'Aprendeu direitinho! Guardou um para mim?', criado_em: dia(-1, 21) }, { id: 'c2', feito_id: 'f4', quem: 'julia', texto: 'Não sobrou nem o cheiro.', criado_em: dia(-1, 21, 40) }, { id: 'c3', feito_id: 'f3', quem: 'beto', texto: 'Assim não vale, paio em dobro é golpe.', criado_em: dia(-1, 19, 50) }],
    bloqueios: [],
    pedidos: [{ id: 'q1', grupo_id: g, de: 'ana', para: 'vo', para_nome: 'Vó Lourdes', texto: 'Rosquinha de pinga', audio: null, segundos: null, resposta: 'Põe 1 kg de farinha, 4 ovos, 1 xícara de açúcar e meio copo de pinga. Vai pondo farinha até soltar da mão, minha filha. A pinga é que deixa sequinha.', respondido_por: 'vo', respondido_em: dia(-1, 20), criado_em: dia(-2) }, { id: 'q2', grupo_id: g, de: 'julia', para: 'ana', para_nome: 'Ana', texto: 'Bolo de banana', audio: null, segundos: null, resposta: '', respondido_por: null, respondido_em: null, criado_em: dia(-1) }],
    encontros: [{ id: 'e1', grupo_id: g, titulo: 'Almoço de domingo', quando: dia(3), onde: 'Casa da Vó Lourdes', pessoas: 14, criado_por: 'ana' }],
    pratos: ([['Feijoada', 'feijoada', 'beto'], ['Farofa', null, null], ['Couve refogada', null, null], ['Pão de queijo', 'pao', null], ['Pudim de leite', 'pudim', 'vo']] as const).map(([nome, receita_id, quem], i) => ({ id: 'd' + i, encontro_id: 'e1', nome, receita_id, quem, criado_por: 'ana', criado_em: dia(-1, 8, i) })),
  }
}

let mem: Estado | null = null
const ler = async (): Promise<Estado> => (mem ??= JSON.parse((await AsyncStorage.getItem(CHAVE)) ?? 'null') ?? semente())
const muda = async <R>(f: (e: Estado) => R): Promise<R> => { const e = await ler(), r = f(e); mem = { ...e }; AsyncStorage.setItem(CHAVE, JSON.stringify(mem)).catch(() => {}); return r }
export const recomecarDemo = async () => { mem = null; await AsyncStorage.removeItem(CHAVE) }
const deCasa = (e: Estado, r: Receita) => r.dono === e.eu || e.receita_grupos.some(x => x.receita_id === r.id)
const vitrine = (e: Estado, receitas: Receita[]) => ({ receitas: receitas.map(r => ({ ...r, caderno: null, pedido_id: null })), perfis: e.perfis.filter(p => receitas.some(r => r.dono === p.id)) })
const livre = (e: Estado, r: Receita) => r.publica && !e.bloqueios.some(b => b.alvo === r.dono)
const simples = (t: string) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
const erro = (t: string): never => { throw new Error(t) }

export const demo: Acoes = {
  carregar: async () => { const e = await ler(); return { ...e, receitas: e.receitas.filter(r => deCasa(e, r) || (livre(e, r) && e.guardadas.some(g => g.receita_id === r.id))) } },
  salvarPerfil: p => muda(e => { e.perfis = e.perfis.map(x => (x.id === e.eu ? { ...x, ...p } : x)) }),
  salvarReceita: (r, qual) => muda(e => {
    const k = qual ?? id(), sec = r.ingredientes.find(i => i.secreto && i.n), ant = e.segredos.find(s => s.receita_id === k), daOrigem = e.segredos.find(s => s.receita_id === r.origem_id)
    const ings = r.ingredientes.map(i => (i.secreto ? { q: null, u: '', n: '', secreto: true } : i))
    e.segredos = e.segredos.filter(s => s.receita_id !== k)
    if (sec) { const { secreto: _, ...ingrediente } = sec; e.segredos.push({ receita_id: k, grupo_id: ant?.grupo_id ?? daOrigem?.grupo_id ?? null, ingrediente }) }
    if (qual) e.receitas = e.receitas.map(x => (x.id === k ? { ...x, ...r, origem_id: x.origem_id, pedido_id: x.pedido_id, ingredientes: ings, mudou_em: agora() } : x))
    else e.receitas = [...e.receitas, { ...r, publica: false, ingredientes: ings, id: k, dono: e.eu, origem_id: r.origem_id ?? null, pedido_id: r.pedido_id ?? null, raiz_id: e.receitas.find(x => x.id === r.origem_id)?.raiz_id ?? k, criado_em: agora(), mudou_em: agora() }]
    return k
  }),
  apagarReceita: k => muda(e => { e.receitas = e.receitas.filter(r => r.id !== k).map(r => (r.origem_id === k ? { ...r, origem_id: null } : r)); e.receita_grupos = e.receita_grupos.filter(x => x.receita_id !== k); e.segredos = e.segredos.filter(x => x.receita_id !== k); e.guardadas = e.guardadas.filter(x => x.receita_id !== k) }),
  compartilhar: (k, grupos, seg, publica) => muda(e => {
    const r = e.receitas.find(x => x.id === k)!, s = e.segredos.find(x => x.receita_id === k)
    const cheia = r.ingredientes.map(i => (i.secreto && s ? s.ingrediente : i))
    e.segredos = e.segredos.filter(x => x.receita_id !== k)
    if (seg) e.segredos.push({ receita_id: k, grupo_id: seg.grupo, ingrediente: cheia[seg.indice] })
    e.receitas = e.receitas.map(x => (x.id === k ? { ...x, publica, ingredientes: cheia.map((i, n) => (seg?.indice === n ? { q: null, u: '', n: '', secreto: true } : i)) } : x))
    const velhos = e.receita_grupos.filter(x => x.receita_id === k)
    e.receita_grupos = [...e.receita_grupos.filter(x => x.receita_id !== k), ...grupos.map(g => velhos.find(v => v.grupo_id === g) ?? { receita_id: k, grupo_id: g, criado_em: agora() })]
  }),
  guardar: (k, sim) => muda(e => { e.guardadas = [...e.guardadas.filter(x => x.receita_id !== k), ...(sim ? [{ receita_id: k }] : [])] }),
  criarGrupo: nome => muda(e => { const g = id(); e.grupos = [...e.grupos, { id: g, nome, criado_por: e.eu, criado_em: agora() }]; e.membros = [...e.membros, { grupo_id: g, user_id: e.eu, papel: 'admin', entrou_em: agora() }]; e.convites = [...e.convites, { grupo_id: g, codigo: 'EXEMPLO234' }]; return g }),
  // um convite de mentirinha, para mostrar como é chegar pelo link
  verConvite: async c => (c === 'EXEMPLO234' ? { grupo: 'Primos da praia', pessoas: 4 } : null),
  entrar: async c => c !== 'EXEMPLO234' ? erro('Na família de exemplo não dá para entrar em outro grupo. Entre com a sua conta para usar um convite de verdade.') : muda(e => {
    const g = 'primos'
    if (e.grupos.some(x => x.id === g)) return g
    e.grupos = [...e.grupos, { id: g, nome: 'Primos da praia', criado_por: 'julia', criado_em: agora() }]
    e.membros = [...e.membros, ...['julia', 'pedro', 'davi', 'beto', e.eu].map(u => ({ grupo_id: g, user_id: u, papel: u === 'julia' ? 'admin' as const : 'membro' as const, entrou_em: agora() }))]
    e.convites = [...e.convites, { grupo_id: g, codigo: 'PRAIA23456' }]
    return g
  }),
  trocarConvite: g => muda(e => { e.convites = e.convites.map(c => (c.grupo_id === g ? { ...c, codigo: id().replace(/[^A-Z2-9]/gi, '').toUpperCase().padEnd(10, 'K').slice(0, 10) } : c)) }),
  sairDoGrupo: (g, u) => muda(e => {
    const q = u ?? e.eu
    e.membros = e.membros.filter(m => !(m.grupo_id === g && m.user_id === q))
    if (q === e.eu) e.grupos = e.grupos.filter(x => x.id !== g)
    e.receita_grupos = e.receita_grupos.filter(x => x.grupo_id !== g || (q !== e.eu && e.receitas.find(r => r.id === x.receita_id)?.dono !== q))
  }),
  escolherPanela: (g, r, dias) => muda(e => { e.panelas = [...e.panelas, { id: id(), grupo_id: g, receita_id: r, titulo: e.receitas.find(x => x.id === r)!.titulo, escolhida_por: e.eu, ate: dia(dias).slice(0, 10), criado_em: agora() }] }),
  postarFeito: f => muda(e => { e.feitos = [...e.feitos, { ...f, id: id(), quem: e.eu, criado_em: agora() }] }),
  apagarFeito: k => muda(e => { e.feitos = e.feitos.filter(x => x.id !== k) }),
  curtir: (k, sim) => muda(e => { e.curtidas = [...e.curtidas.filter(c => !(c.feito_id === k && c.user_id === e.eu)), ...(sim ? [{ feito_id: k, user_id: e.eu }] : [])] }),
  comentar: (feito_id, texto) => muda(e => { e.comentarios = [...e.comentarios, { id: id(), feito_id, texto, quem: e.eu, criado_em: agora() }] }),
  apagarComentario: k => muda(e => { e.comentarios = e.comentarios.filter(x => x.id !== k) }),
  buscarPublicas: async (busca, pular) => {
    const e = await ler(), b = simples(busca.trim())
    return vitrine(e, e.receitas.filter(r => livre(e, r) && simples(`${r.titulo} ${r.de_quem} ${e.perfis.find(p => p.id === r.dono)?.nome}`).includes(b)).sort((x, y) => y.criado_em.localeCompare(x.criado_em)).slice(pular, pular + 30))
  },
  perfilDe: async quem => { const e = await ler(); return vitrine(e, e.receitas.filter(r => r.dono === quem && livre(e, r))) },
  bloquear: (alvo, sim) => muda(e => { e.bloqueios = [...e.bloqueios.filter(b => b.alvo !== alvo), ...(sim ? [{ alvo }] : [])] }),
  denunciar: async () => {},
  pedir: p => muda(e => { e.pedidos = [...e.pedidos, { ...p, id: id(), de: e.eu, audio: null, segundos: null, resposta: '', respondido_por: null, respondido_em: null, criado_em: agora() }]; return true }),
  responder: (k, r) => muda(e => { e.pedidos = e.pedidos.map(p => (p.id === k ? { ...p, audio: r.audio, segundos: r.segundos, resposta: r.texto, respondido_por: e.eu, respondido_em: agora() } : p)) }),
  apagarPedido: k => muda(e => { e.pedidos = e.pedidos.filter(p => p.id !== k) }),
  criarEncontro: x => muda(e => { const k = id(); e.encontros = [...e.encontros, { ...x, id: k, criado_por: e.eu }]; return k }),
  mudarPessoas: (k, pessoas) => muda(e => { e.encontros = e.encontros.map(x => (x.id === k ? { ...x, pessoas } : x)) }),
  apagarEncontro: k => muda(e => { e.encontros = e.encontros.filter(x => x.id !== k) }),
  porPrato: p => muda(e => { e.pratos = [...e.pratos, { ...p, id: id(), quem: null, criado_por: e.eu, criado_em: agora() }] }),
  tirarPrato: k => muda(e => { e.pratos = e.pratos.filter(p => p.id !== k) }),
  levar: (k, sim) => muda(e => { e.pratos = e.pratos.map(p => (p.id === k ? { ...p, quem: sim ? e.eu : null } : p)) }),
  enviar: async (_, uri) => uri,
  url: async (_, caminho) => caminho,
  ler: async o => 'texto' in o ? (await new Promise(r => setTimeout(r, 1600)), { titulo: 'Bolo de banana', categoria: 'doce', rendimento: 12, unidade: 'fatias', minutos: 50, dica: 'Canela por cima, que é o segredo.', ingredientes: ['4 bananas bem maduras', '3 ovos', '1/2 xícara de óleo', '1 xícara de açúcar', '2 xícaras de farinha de trigo', '1 colher de fermento', 'Canela a gosto'], passos: ['Amasse: Amasse as bananas com o garfo.', 'Misture: Junte os ovos, o óleo e o açúcar. Misture bem.', 'Complete: Ponha a farinha e o fermento.', 'Asse: Forno a 180 °C por uns 40 minutos. Canela por cima.'], duvidas: [{ ingrediente: 5, pergunta: 'A colher de fermento é de sopa ou de chá?', opcoes: ['1 colher de sopa de fermento', '1 colher de chá de fermento'] }] }) : ({ titulo: 'Pudim de leite do caderno', categoria: 'doce', rendimento: 10, unidade: 'fatias', minutos: 90, dica: '', ingredientes: ['1 lata de leite condensado', '1 lata de leite', '3 ovos', 'Açúcar para a calda, no olho'], passos: ['Calda: Derreta o açúcar na forma.', 'Bata: Leite condensado, leite e ovos no liquidificador.', 'Asse: Em banho-maria até firmar.'], duvidas: [{ ingrediente: 3, pergunta: 'Açúcar “no olho” é quanto?', opcoes: ['1/2 xícara de açúcar para a calda', '1 xícara de açúcar para a calda'] }] }),
  apagarConta: recomecarDemo,
}
