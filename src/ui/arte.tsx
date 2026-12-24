import { memo } from 'react'
import { View, type StyleProp, type ViewStyle } from 'react-native'
import Svg, { Defs, Pattern, Rect, SvgXml } from 'react-native-svg'
import type { Avatar } from '../dados/tipos'
import { icones, pratos, type Arte, type Icone } from './desenhos'
import { avatarPadrao, desenhoDoRosto } from './pessoas'

export const Ic = memo(({ n, s = 24, c = '#1B1A2E' }: { n: Icone; s?: number; c?: string }) => (
  <SvgXml width={s} height={s} xml={`<svg viewBox="0 0 24 24" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${icones[n]}</svg>`} />
))

export const Prato = memo(({ n, s = 128, style }: { n: string; s?: number; style?: StyleProp<ViewStyle> }) => (
  <View style={style} accessible={false} importantForAccessibility="no-hide-descendants">
    <SvgXml width={s} height={s} xml={`<svg viewBox="0 0 200 200">${pratos[n as Arte] ?? pratos.panela}</svg>`} />
  </View>
))

// a ordem importa: o primeiro que combina com o nome da receita vence
const pistas: [RegExp, Arte][] = [
  [/brownie/, 'brownie'], [/panetone|chocotone/, 'panetone'], [/rocambole|bolo de rolo/, 'rocambole'], [/bolo (?:de|no) pote/, 'bolo_pote'], [/bolo salgado/, 'torta_salgada'], [/bolo de carne/, 'bife'],
  [/casamento|bolo de noiva/, 'bolo_casamento'], [/anivers[áa]rio|bolo de festa/, 'aniversario'], [/red ?velvet|bolo vermelho/, 'bolo_redvelvet'], [/floresta negra/, 'bolo_floresta'], [/bolo.*(?:arco|colorido)/, 'bolo_arcoiris'],
  [/formigueiro/, 'bolo_formigueiro'], [/bolo.*(?:mesclado|m[áa]rmore)/, 'bolo_marmore'], [/naked cake|bolo.*frutas/, 'bolo_frutas'],
  [/bolo.*marrom.*(?:brigadeiro|granulado)/, 'bolo_marrom_brig'], [/bolo.*marrom.*doce de leite/, 'bolo_marrom_doce'], [/bolo.*marrom.*(?:chantilly|cereja)/, 'bolo_marrom_chantilly'], [/bolo.*marrom.*(?:branc|creme)/, 'bolo_marrom_branco'], [/bolo.*marrom.*glac/, 'bolo_marrom_glace'], [/bolo.*marrom/, 'bolo_marrom'],
  [/bolo.*cenoura.*(?:sem cobertura|simples)/, 'bolo_cenoura_puro'], [/bolo.*cenoura/, 'bolo'], [/bolo.*(?:chocolate|cacau).*(?:sem cobertura|simples)/, 'bolo_choc_puro'],
  [/bolo.*(?:chocolate|cacau).*morango/, 'bolo_choc_morango'], [/bolo.*(?:chocolate|cacau).*(?:branco|ninho|creme|chantilly)|bolo.*prest[íi]gio/, 'bolo_choc_branco'], [/bolo.*(?:chocolate|cacau|brigadeiro|nutella)|nega maluca/, 'bolo_choc'],
  [/bolo.*lim[ãa]o/, 'bolo_limao'], [/bolo.*pistache/, 'bolo_pistache'], [/bolo.*(?:verde|erva|abacate|espinafre|hortel)/, 'bolo_verde'], [/bolo.*morango/, 'bolo_morango'], [/bolo.*(?:fub[áa]|milho|mandioca|aipim)/, 'bolo_fuba'],
  [/bolo.*coco/, 'bolo_coco'], [/bolo.*(?:laranja|mexerica|tangerina|maracuj)/, 'bolo_laranja'], [/bolo.*banana/, 'bolo_banana'], [/bolo.*abacaxi/, 'bolo_abacaxi'], [/bolo.*(?:doce de leite|churros|caramelo|toffee)/, 'bolo_docedeleite'],
  [/bolo.*(?:caf[ée]|capp?uccino)/, 'bolo_marrom_chantilly'], [/bolo.*(?:nozes|castanha|am[êe]ndoa|ameixa|ma[çc][ãa]|canela|especiaria|gengibre|tâmara|mel\b)/, 'bolo_marrom_acucar'], [/p[ãa]o de mel/, 'bolo_marrom_todo'], [/bolo.*(?:confeito|granulado)/, 'bolo_marrom_confeito'], [/bolo.*(?:integral|a[çc][úu]car mascavo|rapadura)/, 'bolo_marrom'], [/bolo.*glac/, 'bolo_marrom_glace'],
  [/bolo ingl[êe]s|bolo de natal/, 'bolo_ingles'], [/bolo.*(?:simples|sem cobertura|iogurte|baunilha|nata)/, 'bolo_branco_puro'], [/bolo.*(?:branco|chantilly|ninho|leite)/, 'bolo_branco'], [/bolo(?!nh)|cuca\b/, 'bolo_simples'],
  [/tortilha|tortilla|burrito|\bwraps?\b/, 'tortilha'], [/\btacos?\b/, 'taco'], [/quiche/, 'torta_quiche'], [/(?:torta|empad[ãa]o).*(?:frango|galinha)/, 'torta_frango'],
  [/torta.*(?:palmito|carne|legume|atum|sardinha|queijo e|presunto|camar[ãa]o|calabresa|salgad|liquidificador)|empad/, 'torta_salgada'],
  [/tort(?:inha|elete)s?.*lim[ãa]o/, 'tortinha_limao'], [/tort(?:inha|elete)/, 'tortinhas'], [/cheese ?cake|torta de (?:queijo|ricota)/, 'torta_cheesecake'], [/fatia.*bano?ff/, 'torta_banoffe_fatia'], [/bano?ff|torta.*banana/, 'torta_banoffe'],
  [/holandesa/, 'torta_holandesa'], [/torta (?:alem[ãa]|de (?:bolacha|biscoito))/, 'torta_alema'], [/torta.*(?:frutas vermelhas|mirtilo|framboesa|amora)/, 'torta_vermelhas'], [/torta.*morango/, 'torta_morango'], [/torta.*uva/, 'torta_uva'],
  [/torta.*lim[ãa]o/, 'torta_limao'], [/torta.*ma[çc][ãa]/, 'torta_maca'], [/torta.*(?:cereja|goiaba)/, 'torta_cereja'], [/torta.*(?:p[êe]ssego|damasco|manga)/, 'torta_pessego'], [/torta.*maracuj/, 'torta_maracuja'],
  [/torta.*(?:chocolate|cacau|brigadeiro|nutella|trufa)/, 'torta_chocolate'], [/torta.*coco/, 'torta_coco'], [/torta.*(?:noz|castanha|am[êe]ndoa|pec[ãa])/, 'torta_nozes'], [/torta.*fruta/, 'torta_frutas'],
  [/brigadeiro|beijinho|trufa|bombom|cajuzinho|docinho/, 'brig'], [/p[ãa]o de queijo|broa|sequilho|bolinha/, 'pao'], [/pav[êe]/, 'pave'],
  [/cupcake|muffin|bolinho de chuva/, 'cupcake'], [/sorvete|picol[ée]|sacol[ée]|geladinho/, 'sorvete'], [/churros?/, 'churros'],
  [/pudim|flan|manjar|quindim/, 'pudim'], [/mousse|musse/, 'mousse'], [/gelatina/, 'gelatina'], [/geleia|gel[ée]ia|compota|doce de |goiabada|marmelada/, 'geleia'],
  [/panqueca|waffle|crepe/, 'panqueca'], [/donut|rosquinha|rosca|sonho/, 'rosquinha'], [/biscoito|bolacha|cookie|casadinho/, 'biscoito'],
  [/pizza/, 'pizza'], [/hamb[úu]rguer|\bx-/, 'hamburguer'], [/coxinha|bolinho|croquete|kibe|quibe/, 'coxinha'], [/past[ée]l|past[ée]is|empanada|esfi(?:rr|h)a/, 'pastel'],
  [/lasanha|canelone|escondidinho|rondelli/, 'lasanha'], [/macarr|espaguete|talharim|penne|nhoque|massa|ravi[óo]li|yakisoba/, 'macarrao'],
  [/torta/, 'torta'], [/arroz doce/, 'mousse'],
  [/moqueca|bob[óo]|ensopad|vatap[áa]/, 'moqueca'], [/feij|canjica|tutu|dobradinha/, 'feijao'], [/sopa|caldo|canja|creme de/, 'sopa'], [/camar[ãa]o/, 'camarao'],
  [/peixe|til[áa]pia|bacalhau|salm[ãa]o|sardinha|atum/, 'peixe'], [/churrasco|espetinho|espeto/, 'churrasco'], [/frango|galinha|peru|chester/, 'frango'], [/arroz|risoto|baião/, 'arroz'],
  [/carne|bife|pernil|costela|picanha|fil[ée]|estrogonofe|strogonoff/, 'bife'], [/omelete|\bovos?\b/, 'ovo'], [/cuscuz/, 'cuscuz'], [/tapioca|beiju/, 'tapioca'], [/pamonha|milho|curau/, 'milho'], [/batata|mandioca|aipim/, 'batata'], [/assad/, 'bife'],
  [/suco|ponche|refresco/, 'jarra'], [/fruta/, 'frutas'], [/salada|couve|legume|vinagrete|farofa/, 'salada'], [/sandu[íi]che|misto|bauru|lanche/, 'sanduiche'], [/p[ãa]o|focaccia/, 'pao_caseiro'],
  [/caf[ée]|cappuccino|(?:^|\s)ch[áa](?:\s|$)/, 'cafe'], [/quent[ãa]o|chocolate quente|vinho quente/, 'caneca'], [/vitamina|milk ?shake|smoothie|a[çc]a[íi]/, 'vitamina'], [/caipirinha|batida|drink|drinque|coquetel|\bgin\b/, 'drink'], [/limonada/, 'copo'],
]
export const arteDe = (titulo: string, categoria: string): Arte =>
  pistas.find(([r]) => r.test(titulo.toLowerCase()))?.[1] ?? (categoria === 'bebida' ? 'copo' : categoria === 'doce' ? 'bolo' : 'panela')

export const Rosto = memo(({ a, s = 44, nome, style }: { a?: Partial<Avatar> | null; s?: number; nome?: string; style?: StyleProp<ViewStyle> }) => (
  <View accessible={!!nome} accessibilityRole="image" accessibilityLabel={nome} style={[{ width: s, height: s, borderRadius: s / 2, overflow: 'hidden' }, style]}>
    <SvgXml width="100%" height="100%" xml={desenhoDoRosto({ ...avatarPadrao, ...a })} />
  </View>
))

// toalha xadrez
export const Xadrez = ({ cor = '#fff', opacidade = 0.38, t = 44 }: { cor?: string; opacidade?: number; t?: number }) => (
  <Svg width="100%" height="100%" style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
    <Defs>
      <Pattern id={`x${t}`} width={t} height={t} patternUnits="userSpaceOnUse">
        <Rect width={t / 2} height={t} fill={cor} opacity={opacidade} /><Rect width={t} height={t / 2} fill={cor} opacity={opacidade} />
      </Pattern>
    </Defs>
    <Rect width="100%" height="100%" fill={`url(#x${t})`} />
  </Svg>
)
