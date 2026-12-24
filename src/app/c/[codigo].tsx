import { router, useLocalSearchParams } from 'expo-router'
import { useEffect, useState } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { codigoDoConvite } from '../../dados/contas'
import { guardaConvite } from '../../dados/convite'
import { useLoja } from '../../dados/loja'
import { verConvitePublico } from '../../dados/nuvem'
import { Prato, Xadrez } from '../../ui/arte'
import { Botao, T, Tela, Titulo, useTopo } from '../../ui/kit'
import { C } from '../../ui/tema'

// é aqui que o link do convite abre
export default function Chegada() {
  const codigo = codigoDoConvite(useLocalSearchParams<{ codigo: string }>().codigo ?? ''), { modo, acoes, escolherGrupo, sair } = useLoja(), topo = useTopo()
  const [g, setG] = useState<{ grupo: string; pessoas: number } | null | 'vendo' | 'sem rede'>('vendo'), exemplo = modo === 'demo' && codigo === 'EXEMPLO234'
  useEffect(() => {
    let vivo = true
    ;(exemplo ? acoes.verConvite(codigo) : verConvitePublico(codigo)).then(x => vivo && setG(x), () => vivo && setG('sem rede'))
    return () => { vivo = false }
  }, [codigo, exemplo, acoes])
  const casa = () => router.replace('/')
  const entrar = async () => {
    if (modo === 'conta' || exemplo) { escolherGrupo(await acoes.entrar(codigo)); router.replace('/familia'); return }
    await guardaConvite(codigo)
    if (modo === 'demo') await sair()
    router.replace('/entrar')
  }
  const achou = g && typeof g === 'object' ? g : null
  return (
    <Tela bg={C.amarelo} topo={<View style={{ height: 290 + topo, backgroundColor: C.coral, alignItems: 'center', justifyContent: 'flex-end', overflow: 'hidden' }}><Xadrez /><Prato n="macarrao" s={270} style={{ marginBottom: 4 }} /></View>}
      pe={achou ? <><Botao t={modo === 'conta' || exemplo ? `Entrar em ${achou.grupo}` : 'Entrar na conta e participar'} onPress={entrar} /><Botao t="Agora não" bg="transparent" fg={C.tinta} style={{ minHeight: 44 }} s={15} onPress={casa} /></> : g === 'vendo' ? null : <Botao t="Ir para o app" onPress={casa} />}>
      {g === 'vendo' ? <ActivityIndicator size="large" color={C.tinta} /> : achou ? <>
        <T s={17} w={800} c="#A32311">Tem um lugar na mesa para você</T><Titulo s={40}>{achou.grupo}</Titulo>
        <T s={17}>{achou.pessoas === 1 ? '1 pessoa já está' : `${achou.pessoas} pessoas já estão`} guardando as receitas da família aqui. Entre para ver, cozinhar e mandar as suas.</T>
      </> : <><Titulo s={34}>{g === 'sem rede' ? 'Não consegui abrir o convite' : 'Este convite não vale mais'}</Titulo><T s={17}>{g === 'sem rede' ? 'Confira a internet e toque no link de novo.' : 'Peça um link novo para quem te convidou.'}</T></>}
    </Tela>
  )
}
