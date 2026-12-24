// De-para fixo das abreviações de cozinha: "2 x." vira "2 xícaras" e "1 c.s." vira "1 colher de sopa". Não usa IA.
const NUM = '(?<![\\p{L}\\d.,/])(\\d+\\s*(?:e\\s*)?\\d+/[1-9]\\d*|\\d+/[1-9]\\d*|\\d*\\s*[¼⅓½⅔¾]|\\d+(?:[.,]\\d+)?|mei[ao]|uma?|dois|duas|três|quatro|cinco|seis)'
const FIM = '(?![\\p{L}\\d/])'
const COLHER = '(?:cl|colh|col|c)s?\\s*[./]?\\s*'
const colher = (tipo: string) => `(?:${COLHER}(?:de\\s+)?(?:\\(\\s*(?:${tipo})\\.?\\s*\\)|(?:${tipo})${FIM}\\.?)|colher(?:es)?\\s+(?:${tipo})${FIM}\\.?)`

// [como aparece escrito depois do número, uma, várias]
const MEDIDAS: [string, string, string][] = [
  [colher('sopa|sp|s'), 'colher de sopa', 'colheres de sopa'],
  [colher('sobremesa|sobrem|sobr|sob|sb'), 'colher de sobremesa', 'colheres de sobremesa'],
  [colher('café|cafe|cf'), 'colher de café', 'colheres de café'],
  [colher('chá|cha|ch|c'), 'colher de chá', 'colheres de chá'],
  [`(?:colh|col)s?${FIM}\\.?`, 'colher', 'colheres'],
  ['(?:x[íi]c|x)s?\\.?\\s*(?:\\(\\s*ch[áa]\\.?\\s*\\)|ch[áa]\\.?(?=\\s+de\\s))', 'xícara de chá', 'xícaras de chá'],
  [`(?:x[íi]caras?|x[íi]crs?|x[íi]cs?|xcs?|xs)${FIM}\\.?`, 'xícara', 'xícaras'],
  [`cop?s?${FIM}\\.|cps?${FIM}\\.?`, 'copo', 'copos'],
  [`(?:pcte?s?|pctes?|pact?s?)${FIM}\\.?`, 'pacote', 'pacotes'],
  [`(?:cxa?s?)${FIM}\\.?`, 'caixa', 'caixas'],
  [`(?:unids?|unds?|uns?)${FIM}\\.?`, 'unidade', 'unidades'],
  [`(?:dzs?|d[úu]z)${FIM}\\.?`, 'dúzia', 'dúzias'],
  [`(?:envs?)${FIM}\\.?`, 'envelope', 'envelopes'],
  [`(?:tabs?|tabl)${FIM}\\.?`, 'tablete', 'tabletes'],
  [`(?:gts?)${FIM}\\.?`, 'gota', 'gotas'],
  [`(?:pits?)${FIM}\\.?`, 'pitada', 'pitadas'],
  [`(?:grs?|gs)${FIM}\\.?`, 'g', 'g'],
  [`kgs${FIM}\\.?|kilos?${FIM}`, 'kg', 'kg'],
  [`mls${FIM}\\.?`, 'ml', 'ml'],
  [`mins?${FIM}\\.?`, 'minuto', 'minutos'],
  [`(?:hrs?|hs|h)${FIM}\\.?`, 'hora', 'horas'],
]
// o "x" sozinho também é "vezes" e tamanho de forma ("20 x 30"), por isso tem regra própria
const X_ITEM = `x(?![\\p{L}\\d/])(?!\\.?\\s*\\d)\\.?`, X_FRASE = `x(?:\\.(?!\\s*\\d)|(?=\\s+de\\s))`

const PALAVRAS: [RegExp, string][] = [
  [/(?<![\p{L}\d])c\/\s*(?=[\p{L}\d])/giu, 'com '], [/(?<![\p{L}\d])s\/\s*(?=[\p{L}\d])/giu, 'sem '], [/(?<![\p{L}\d])p\/\s*(?=[\p{L}\d])/giu, 'para '],
  [/(?<![\p{L}\d.])q\.?\s?b(?![\p{L}\d])\.?/giu, 'quanto baste'], [/(?<=leite )cond(?![\p{L}])\.?/giu, 'condensado'], [/(?<![\p{L}])temp\. (?=amb)/giu, 'temperatura '], [/(?<=temperatura )amb(?![\p{L}])\.?/giu, 'ambiente'],
]
const PORNOME: Record<string, number> = { dois: 2, duas: 2, 'três': 3, quatro: 4, cinco: 5, seis: 6 }
// "1 1/2" e "1 ½" contam como menos de 2, então a medida fica no singular
const varios = (n: string) => (PORNOME[n.toLowerCase()] ?? (/^\d+\/\d/.test(n) ? 0 : Number((n.match(/^\d+(?:[.,]\d+)?/)?.[0] ?? '0').replace(',', '.')))) >= 2
const monta = (x: string) => [...MEDIDAS, [x, 'xícara', 'xícaras'] as [string, string, string]].map(([de, uma, varias]) => ({ r: new RegExp(`${NUM}\\s*(?:${de})`, 'giu'), uma, varias }))
const ITEM = monta(X_ITEM), FRASE = monta(X_FRASE)

// frase: num passo o ponto pode ser o fim da frase, e aí ele continua lá
export const porExtenso = (texto: string, frase = false) => {
  let t = texto
  for (const { r, uma, varias } of frase ? FRASE : ITEM) {
    t = t.replace(r, (tudo: string, n: string, onde: number, inteiro: string) => {
      const resto = inteiro.slice(onde + tudo.length)
      // "200 cc" é medida de líquido, e não 200 colheres
      if (uma === 'colher de chá' && /\d\s*cc\.?$/i.test(tudo) && Number(n) > 10) return tudo
      return `${n.trim()} ${varios(n) ? varias : uma}${frase && tudo.endsWith('.') && /^\s*(?:$|\p{Lu})/u.test(resto) ? '.' : ''}${/^[\p{L}(]/u.test(resto) ? ' ' : ''}`
    })
  }
  for (const [r, por] of PALAVRAS) t = t.replace(r, por)
  return t
}
