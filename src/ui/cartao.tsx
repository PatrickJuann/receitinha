import { Image, View } from 'react-native'
import { de, duracao, quantidade } from '../dados/contas'
import type { Estado, Ingrediente, Receita } from '../dados/tipos'
import { Prato, Xadrez } from './arte'
import { Mao, Sub, T, Titulo } from './kit'
import { C, fundos } from './tema'

// a receita inteira num cartão, que vira imagem para mandar. Usa a imagem simples porque ela sai bem na captura.
export const Cartao = ({ e, r, ings, foto, pronta }: { e: Estado; r: Receita; ings: Ingrediente[]; foto: string | null; pronta: (ok: boolean) => void }) => (
  <View style={{ backgroundColor: '#fff', borderRadius: 22, overflow: 'hidden' }}>
    <View style={{ height: 220, backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'flex-end' }}>{foto ? <Image source={{ uri: foto }} resizeMode="cover" onLoad={() => pronta(true)} onError={() => pronta(false)} style={{ width: '100%', height: '100%' }} /> : <><Xadrez /><Prato n={r.arte} s={210} /></>}</View>
    <View style={{ padding: 18, gap: 12 }}>
      <View style={{ gap: 4 }}><Titulo s={28}>{r.titulo}</Titulo><T s={15}>De <T s={15} w={700}>{de(e, r)}</T>. Rende {r.rendimento} {r.unidade}{r.minutos ? `, em ${duracao(r.minutos)}` : ''}</T></View>
      <View><Sub>Ingredientes</Sub>{ings.map((i, k) => <View key={k} style={{ flexDirection: 'row', gap: 12, paddingVertical: 6, borderBottomWidth: 1, borderColor: C.linha }}><T s={15} style={{ flex: 1, fontStyle: i.secreto ? 'italic' : 'normal' }}>{i.secreto ? 'Ingrediente secreto da família' : i.n}</T>{i.secreto ? null : <T s={15} w={700} style={{ maxWidth: '45%', textAlign: 'right' }}>{quantidade(i)}</T>}</View>)}</View>
      {r.passos.length ? <View style={{ gap: 8 }}><Sub>Modo de fazer</Sub>{r.passos.map((p, i) => <T key={i} s={15}><T s={15} w={800} c={C.azul}>{i + 1}. </T>{p.titulo ? <T s={15} w={700}>{p.titulo}. </T> : null}{p.texto}</T>)}</View> : null}
      {r.dica ? <View style={{ backgroundColor: C.amarelo, borderRadius: 14, padding: 12 }}><Mao>{r.dica}</Mao></View> : null}
      <T s={14} w={700} c={C.vermelho} style={{ textAlign: 'center' }}>Receitinha</T>
    </View>
  </View>
)
