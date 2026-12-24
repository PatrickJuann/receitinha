import * as Clipboard from 'expo-clipboard'
import { router } from 'expo-router'
import { useState } from 'react'
import { View } from 'react-native'
import { membrosDe, pessoa, souAdmin } from '../dados/contas'
import { linkDoConvite } from '../dados/convite'
import { useLoja } from '../dados/loja'
import { Ic, Prato, Rosto, Xadrez } from '../ui/arte'
import { avisa, Botao, confirma, T, Tela, Titulo, Toque, useTopo, Voltar, zap } from '../ui/kit'
import { C } from '../ui/tema'

export default function Convite() {
  const { e, grupo, acoes, modo } = useLoja(), topo = useTopo(), [copiou, setCopiou] = useState<'' | 'link' | 'codigo'>(''), g = e.grupos.find(x => x.id === grupo), cod = e.convites.find(c => c.grupo_id === grupo)?.codigo ?? ''
  if (!g) return null
  const ms = membrosDe(e, g.id).slice(0, 7), bonito = `${cod.slice(0, 5)} ${cod.slice(5)}`, n = ms.length + 1, link = linkDoConvite(cod)
  const texto = link ? `Vem guardar as receitas da família comigo no Receitinha! É só tocar no link: ${link}` : `Vem guardar as receitas da família comigo! Baixe o app Receitinha, toque em "Tenho um código" e escreva: ${bonito}`
  const copia = async (t: string, qual: 'link' | 'codigo') => { try { await Clipboard.setStringAsync(t); setCopiou(qual) } catch { avisa('Este navegador não deixou copiar.') } }
  return (
    <Tela bg={C.amarelo} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>}
      pe={<Botao t="Convidar por WhatsApp" ic="chat" bg={C.verde} onPress={() => zap(texto)} />}>
      <Titulo s={38}>Põe mais um prato na mesa</Titulo>
      <View style={{ height: 300, width: 330, alignSelf: 'center' }} accessibilityLabel={`Mesa com ${ms.length} pessoas e um lugar vazio`}>
        <View style={{ position: 'absolute', left: 65, top: 50, width: 200, height: 200, borderRadius: 100, overflow: 'hidden', backgroundColor: '#fff' }}><Xadrez cor={C.vermelho} opacidade={0.42} t={28} /></View><Prato n="feijao" s={124} style={{ position: 'absolute', left: 103, top: 82 }} />
        {[...ms, null].map((m, i) => { const a = ((-90 + (i * 360) / n) * Math.PI) / 180, l = 165 + 128 * Math.cos(a) - 32, t = 150 + 116 * Math.sin(a) - 32; return m ? <Rosto key={m.user_id} a={pessoa(e, m.user_id).avatar} nome={pessoa(e, m.user_id).nome} s={64} style={{ position: 'absolute', left: l, top: t, borderWidth: 4, borderColor: '#fff' }} /> : <View key="x" style={{ position: 'absolute', left: l, top: t, width: 64, height: 64, borderRadius: 32, borderWidth: 3, borderStyle: 'dashed', borderColor: C.tinta, backgroundColor: C.amarelo, alignItems: 'center', justifyContent: 'center' }}><Ic n="plus" s={28} /></View> })}
      </View>
      {link ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: '#fff', borderRadius: 18, padding: 10, paddingLeft: 18 }}><View style={{ flex: 1 }}><T s={14} c={C.apagado}>Link do convite</T><T s={16} w={700} n={1}>{link.replace(/^https?:\/\//, '')}</T></View><Botao t={copiou === 'link' ? 'Copiado' : 'Copiar'} s={16} bg={C.ceu} fg={C.tinta} style={{ minHeight: 48, borderRadius: 13 }} onPress={() => copia(link, 'link')} /></View> : null}
      <T>{link ? `Quem tocar no link entra direto em ${g.nome} e vê as receitas do grupo.` : `Quem tiver o código entra em ${g.nome} e vê as receitas do grupo.`}</T>
      <Toque rotulo="Copiar o código" onPress={() => copia(cod, 'codigo')} style={{ minHeight: 44, justifyContent: 'center' }}><T>{link ? 'Se preferir, dite o código' : 'Código da família'}: <T w={800}>{bonito}</T>{copiou === 'codigo' ? ' (copiado)' : ''}</T></Toque>
      {modo === 'demo' ? <Botao t="Ver como o link abre para quem recebe" bg="#fff" fg={C.tinta} borda s={16} onPress={() => router.push('/c/EXEMPLO234')} /> : null}
      {souAdmin(e, g.id) ? <Toque rotulo="Cancelar este convite e criar outro" onPress={async () => { if (await confirma('Criar um convite novo?', 'O link e o código antigos param de funcionar. Quem já entrou continua no grupo.', 'Trocar')) { await acoes.trocarConvite(g.id); setCopiou('') } }} style={{ minHeight: 44, justifyContent: 'center' }}><T w={700} style={{ textDecorationLine: 'underline' }}>Cancelar este convite e criar outro</T></Toque> : null}
    </Tela>
  )
}
