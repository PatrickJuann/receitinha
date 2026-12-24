import { router } from 'expo-router'
import { View } from 'react-native'
import { alcance, de } from '../dados/contas'
import { useLoja } from '../dados/loja'
import type { Receita } from '../dados/tipos'
import { Ic, Prato } from './arte'
import { Foto, T, Toque } from './kit'
import { C, fundos } from './tema'

export const Capa = ({ r, s }: { r: Receita; s: number }) => r.foto ? <Foto caminho={r.foto} rotulo="" style={{ width: '100%', height: '100%' }} /> : <Prato n={r.arte} s={s} />
// a receita em miniatura, com o cadeado ou o globo quando ajuda a saber quem vê
export const CartaReceita = ({ r, lado, selo }: { r: Receita; lado: number; selo?: boolean }) => {
  const { e } = useLoja(), nivel = alcance(e, r)
  return (
    <Toque papel="link" rotulo={`${r.titulo}, de ${de(e, r)}${selo ? { publica: ', pública', familia: ', só a família vê', privada: ', só você vê' }[nivel] : ''}`} onPress={() => router.push(`/receita/${r.id}`)} style={{ width: lado, gap: 8 }}>
      <View style={{ height: 142, borderRadius: 18, overflow: 'hidden', backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'center' }}><Capa r={r} s={128} />
        {selo ? <View style={{ position: 'absolute', right: 8, top: 8, width: 32, height: 32, borderRadius: 16, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center' }}><Ic n={({ publica: 'globe', familia: 'fam', privada: 'lock' } as const)[nivel]} s={18} /></View> : null}</View>
      <View><T w={700} style={{ lineHeight: 20 }} n={2}>{r.titulo}</T><T s={14} c={C.apagado} n={1}>de {de(e, r)}</T></View>
    </Toque>
  )
}
