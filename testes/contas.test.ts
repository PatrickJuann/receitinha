import { deepStrictEqual as igual } from 'node:assert'
import { itemPorExtenso, escreverIngrediente, lerIngrediente, lerPasso, listaDeCompras, numero, quantidade, tempoDoPasso, relogio } from '../src/dados/contas.ts'
const I = (t: string) => { const { q, u, n } = lerIngrediente(t); return [q == null ? q : Math.round(q * 100) / 100, u, n] }
igual(I('2 1/2 xícaras de farinha de trigo'), [2.5, 'xícara', 'Farinha de trigo']); igual(I('3 ovos'), [3, '', 'Ovos']); igual(I('½ xícara de óleo'), [0.5, 'xícara', 'Óleo'])
igual(I('1 colher de sopa de fermento'), [1, 'colher de sopa', 'Fermento']); igual(I('2 colheres (sopa) de açúcar'), [2, 'colher (sopa)', 'Açúcar']); igual(I('500g de polvilho'), [500, 'g', 'Polvilho'])
igual(I('- 1,5 kg de carne'), [1.5, 'kg', 'Carne']); igual(I('Sal a gosto'), [null, 'a gosto', 'Sal']); igual(I('meia xícara de leite'), [0.5, 'xícara', 'Leite']); igual(I('2 latas de leite'), [2, 'lata', 'Leite'])
igual(I('1 xícara e meia de açúcar'), [1.5, 'xícara', 'Açúcar']); igual(I('Raspas de limão'), [null, '', 'Raspas de limão']); igual(I('1 e 1/2 copo de leite'), [1.5, 'copo', 'Leite']); igual(I('1 lata'), [1, '', 'Lata']); igual(I('6 dentes de alho'), [6, 'dente', 'Alho'])
igual(I('70% cacau'), [null, '', '70% cacau']); igual(I('2 gemas'), [2, '', 'Gemas']); igual(I('1 litro de leite'), [1, 'litro', 'Leite']); igual(I('um pote de iogurte'), [1, 'pote', 'Iogurte']); igual(I(''), [null, '', ''])
igual(numero(1 / 3), '⅓'); igual(numero(2.5), '2½'); igual(numero(3), '3'); igual(numero(1.98), '2'); igual(numero(233.3), '233'); igual(numero(0.1), '0,1'); igual(numero(0.02), '0,02'); igual(numero(4.2), '4,2')
igual(quantidade({ q: 1, u: 'colher de sopa', n: 'x' }, 2), '2 colheres de sopa'); igual(quantidade({ q: 1, u: 'xícara', n: 'x' }, 1.5), '1½ xícara'); igual(quantidade({ q: 500, u: 'g', n: 'x' }, 2), '1000 g')
for (const t of ['2½ xícaras de farinha de trigo', '3 ovos', '500 g de polvilho', 'Sal a gosto', '2 colheres de sopa de chocolate em pó', '1½ litro de leite']) igual(escreverIngrediente(lerIngrediente(t)), t)
igual(lerPasso('1. Asse: leve ao forno'), { titulo: 'Asse', texto: 'Leve ao forno' }); igual(lerPasso('Misture tudo. Sirva.'), { titulo: '', texto: 'Misture tudo. Sirva.' })
igual(tempoDoPasso('forno por 40 minutos'), 40); igual(tempoDoPasso('por 1 hora e 20 minutos'), 80); igual(tempoDoPasso('1h30'), 90); igual(tempoDoPasso('uma hora e meia'), 90); igual(tempoDoPasso('30 a 40 min'), 30); igual(tempoDoPasso('até dourar'), null); igual(tempoDoPasso('meia hora'), 30)
igual(relogio(2400), '40:00'); igual(relogio(4805), '1:20:05')
const r = (id: string, rendimento: number, l: string[]) => ({ id, rendimento, ingredientes: l.map(lerIngrediente) })
igual(listaDeCompras({ eu: 'a', segredos: [], encontros: [{ id: 'e', pessoas: 12 }], receitas: [r('1', 6, ['2 ovos', 'Sal a gosto']), r('2', 12, ['3 ovos'])], pratos: [['1', 'a'], ['2', 'a'], ['2', 'b']].map(([receita_id, quem]) => ({ encontro_id: 'e', receita_id, quem })) } as never, 'e').map(i => quantidade(i) + ' ' + i.n), ['7 Ovos', 'a gosto Sal'])
igual(I('2 pés de alface'), [2, 'pé', 'Alface'])
igual(listaDeCompras({ eu: 'a', segredos: [], encontros: [{ id: 'e', pessoas: 5 }], receitas: [{ ...r('1', 30, ['2 ovos', '500 g de polvilho']), unidade: 'pães' }, r('2', 4, ['1 cebola'])], pratos: ['1', '2'].map(receita_id => ({ encontro_id: 'e', receita_id, quem: 'a' })) } as never, 'e').map(i => quantidade(i) + ' ' + i.n), ['2 Cebola', '2 Ovos', '500 g Polvilho'])
console.log('contas ok')
// de-para das abreviações
for (const [de, para] of [['2 x. de farinha', '2 xícaras de farinha'], ['1 x açúcar', '1 xícara de açúcar'], ['1/2 xíc. de óleo', '½ xícara de óleo'], ['1 1/2 x. de leite', '1½ xícara de leite'], ['2x. farinha', '2 xícaras de farinha'], ['1 c.s. de manteiga', '1 colher de sopa de manteiga'], ['3 C.S. manteiga', '3 colheres de sopa de manteiga'],
  ['2 cs de óleo', '2 colheres de sopa de óleo'], ['1 c.c. de sal', '1 colher de chá de sal'], ['1/2 cc de sal', '½ colher de chá de sal'], ['2 col. (sopa) de mel', '2 colheres de sopa de mel'], ['1 col. chá de canela', '1 colher de chá de canela'], ['1 c. de sobremesa de fermento', '1 colher de sobremesa de fermento'], ['2 colheres sopa de açúcar', '2 colheres de sopa de açúcar'],
  ['1 x. (chá) de leite', '1 xícara de chá de leite'], ['200 cc de leite', '200 cc de leite'], ['500 gr. de carne', '500 g de carne'], ['2 pct de biscoito', '2 pacotes de biscoito'], ['1 cx. de creme de leite', '1 caixa de creme de leite'], ['1 dz de ovos', '1 dúzia de ovos'], ['3 un. de banana', '3 unidades de banana'], ['1 lata de leite cond.', '1 lata de leite condensado'], ['Sal q.b.', 'Sal quanto baste'],
  ['Carne c/ osso', 'Carne com osso'], ['1 x. e meia de açúcar', '1½ xícara de açúcar'], ['1 cebola', '1 cebola'], ['2 colheres (sopa) de açúcar', '2 colheres (sopa) de açúcar'], ['2 cocos', '2 cocos'], ['1 xícara de chá de camomila', '1 xícara de chá de camomila'], ['3 cabeças de alho', '3 cabeças de alho'], ['2 c. de açúcar', '2 c. de açúcar'], ['1 lt de leite', '1 lt de leite'], ['4 salsichas', '4 salsichas'], ['1 copo de coco', '1 copo de coco'], ['1 chuchu', '1 chuchu']]) {
  igual(escreverIngrediente(lerIngrediente(de)), para); igual(escreverIngrediente(lerIngrediente(para)), para)
}
const P = (t: string) => lerPasso(t).texto
igual(P('Junte 2 x. de farinha e 1 c.s. de fermento'), 'Junte 2 xícaras de farinha e 1 colher de sopa de fermento'); igual(P('Unte uma forma 20 x 30 cm'), 'Unte uma forma 20 x 30 cm'); igual(P('Bata 3 x e pare'), 'Bata 3 x e pare')
igual(P('Ponha 2 c.s. Depois mexa'), 'Ponha 2 colheres de sopa. Depois mexa'); igual(P('Asse por 40 min. em forno médio'), 'Asse por 40 minutos em forno médio'); igual(P('Asse 1h30 a 180 °C'), 'Asse 1h30 a 180 °C'); igual(tempoDoPasso(P('Asse por 1 h e 20 min')), 80)
igual(itemPorExtenso({ q: 2, u: '', n: 'X. de farinha' }), { q: 2, u: 'xícara', n: 'Farinha' }); igual(itemPorExtenso({ q: null, u: '', n: '', secreto: true }), { q: null, u: '', n: '', secreto: true })
console.log('abreviações ok')
