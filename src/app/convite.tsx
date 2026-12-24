import * as Clipboard from 'expo-clipboard'
import { useState } from 'react'
import { View } from 'react-native'
import { membrosDe, pessoa, souAdmin } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Ic, Prato, Rosto, Xadrez } from '../ui/arte'
import { avisa, Botao, confirma, T, Tela, Titulo, Toque, useTopo, Voltar, zap } from '../ui/kit'
import { C } from '../ui/tema'

export default function Convite() {
  const { e, grupo, acoes } = useLoja(), topo = useTopo(), [copiou, setCopiou] = useState(false), g = e.grupos.find(x => x.id === grupo), cod = e.convites.find(c => c.grupo_id === grupo)?.codigo ?? ''
  if (!g) return null
  const ms = membrosDe(e, g.id).slice(0, 7), bonito = `${cod.slice(0, 5)} ${cod.slice(5)}`, n = ms.length + 1
  return (
    <Tela bg={C.amarelo} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>}
      pe={<Botao t="Convidar por WhatsApp" ic="chat" bg={C.verde} onPress={async () => { await zap(`Vem guardar as receitas da família comigo! Baixe o app Receitinha, toque em "Tenho um código" e escreva: ${bonito}`) }} />}>
      <Titulo s={38}>Põe mais um prato na mesa</Titulo>
      <View style={{ height: 300, width: 330, alignSelf: 'center' }} accessibilityLabel={`Mesa com ${ms.length} pessoas e um lugar vazio`}>
        <View style={{ position: 'absolute', left: 65, top: 50, width: 200, height: 200, borderRadius: 100, overflow: 'hidden', backgroundColor: '#fff' }}><Xadrez cor={C.vermelho} opacidade={0.42} t={28} /></View><Prato n="feijao" s={124} style={{ position: 'absolute', left: 103, top: 82 }} />
        {[...ms, null].map((m, i) => { const a = ((-90 + (i * 360) / n) * Math.PI) / 180, l = 165 + 128 * Math.cos(a) - 32, t = 150 + 116 * Math.sin(a) - 32; return m ? <Rosto key={m.user_id} a={pessoa(e, m.user_id).avatar} nome={pessoa(e, m.user_id).nome} s={64} style={{ position: 'absolute', left: l, top: t, borderWidth: 4, borderColor: '#fff' }} /> : <View key="x" style={{ position: 'absolute', left: l, top: t, width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderStyle: 'dashed', borderColor: C.tinta, backgroundColor: C.amarelo, alignItems: 'center', justifyContent: 'center' }}><Ic n="plus" s={28} /></View> })}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 18, padding: 10, paddingLeft: 18 }}><View style={{ flex: 1 }}><T s={14} c={C.apagado}>Código da família</T><T s={21} w={700}>{bonito}</T></View><Botao t={copiou ? 'Copiado' : 'Copiar'} s={16} bg={C.ceu} fg={C.tinta} style={{ minHeight: 48, borderRadius: 13 }} onPress={async () => { try { await Clipboard.setStringAsync(cod); setCopiou(true) } catch { avisa('Este navegador não deixou copiar.') } }} /></View>
      <T>Quem tiver o código entra em {g.nome} e vê as receitas do grupo.</T>
      {souAdmin(e, g.id) ? <Toque rotulo="Trocar o código" onPress={async () => { if (await confirma('Trocar o código?', 'O código antigo para de funcionar. Quem já entrou continua no grupo.', 'Trocar')) { await acoes.trocarConvite(g.id); setCopiou(false) } }} style={{ minHeight: 44, justifyContent: 'center' }}><T w={700} style={{ textDecorationLine: 'underline' }}>Trocar o código</T></Toque> : null}
    </Tela>
  )
}
