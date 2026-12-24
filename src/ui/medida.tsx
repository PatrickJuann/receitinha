import type { StyleProp, TextStyle } from 'react-native'
import { partes } from '../dados/contas'
import type { Ingrediente } from '../dados/tipos'
import { T } from './kit'

// uma linha de ingrediente do jeito dos livros: a quantidade em destaque e depois o item
export const Medida = ({ i, fator = 1, s = 17, style }: { i: Ingrediente; fator?: number; s?: number; style?: StyleProp<TextStyle> }) => {
  if (!i.n) return <T s={s} style={[{ fontStyle: 'italic' }, style]}>Ingrediente secreto da família</T>
  const { q, n } = partes(i, fator)
  return <T s={s} style={style}>{q ? <T s={s} w={800}>{q} </T> : null}{n}</T>
}
