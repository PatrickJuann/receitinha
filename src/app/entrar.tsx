import { useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { entrarComApple, entrarComGoogle, temApple, temGoogle } from '../dados/entrar'
import { abrirPrivacidade, abrirTermos, temPaginas } from '../dados/legal'
import { useLoja } from '../dados/loja'
import { temNuvem } from '../dados/nuvem'
import { Prato, Xadrez } from '../ui/arte'
import { avisa, Botao, mensagem, T, Tela, Titulo, Toque, useTopo } from '../ui/kit'
import { C } from '../ui/tema'

export default function Entrar() {
  const { experimentar } = useLoja(), topo = useTopo(), [indo, setIndo] = useState(false)
  const vai = (f: () => Promise<unknown>) => async () => { setIndo(true); try { await f() } catch (e) { avisa(mensagem(e)) } finally { setIndo(false) } }
  const link = (t: string, f: () => void) => <Toque papel="link" rotulo={t} onPress={f} style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 8 }}><T s={14} w={700} style={{ textDecorationLine: 'underline' }}>{t}</T></Toque>
  return (
    <Tela bg={C.amarelo} topo={
      <View style={{ height: 300 + topo, backgroundColor: C.rosa, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}><Xadrez /><Prato n="bolo" s={280} style={{ marginBottom: -8 }} /></View>}>
      <T s={17} w={800} c="#A32311">Receitinha</T><Titulo s={40}>O livro de receitas da sua família</Titulo>
      <T s={17}>Guarde, cozinhe e passe adiante, com a letra da vó e tudo.</T>
      <View style={{ marginTop: 'auto', gap: 10 }}>
        {indo ? <ActivityIndicator size="large" color={C.tinta} /> : (
          <>
            {temNuvem && temApple ? <Botao t="Continuar com a Apple" bg="#000" onPress={vai(entrarComApple)} /> : null}
            {temNuvem && temGoogle ? <Botao t="Continuar com o Google" bg={C.branco} fg={C.tinta} borda onPress={vai(entrarComGoogle)} /> : null}
            <Botao t="Experimentar sem conta" bg={temNuvem ? 'transparent' : C.vermelho} fg={temNuvem ? C.tinta : C.branco} onPress={vai(experimentar)} />
          </>
        )}
        <T s={14} style={{ textAlign: 'center' }}>Sem conta, você brinca com uma família de exemplo, e tudo fica só neste aparelho.</T>
        {temNuvem && temPaginas ? <View><T s={14} style={{ textAlign: 'center' }}>Ao continuar com a sua conta, você aceita os termos e a política de privacidade.</T><View style={{ flexDirection: 'row', justifyContent: 'center' }}>{link('Termos de uso', abrirTermos)}{link('Privacidade', abrirPrivacidade)}</View></View> : null}
      </View>
    </Tela>
  )
}
