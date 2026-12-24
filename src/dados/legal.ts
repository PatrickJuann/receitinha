import AsyncStorage from '@react-native-async-storage/async-storage'
import { Linking } from 'react-native'
import { avisa, confirma } from '../ui/kit'
import { SITE } from './convite'

// as páginas ficam no mesmo domínio dos convites; sem ele, os links não aparecem
export const EMAIL = process.env.EXPO_PUBLIC_EMAIL ?? ''
export const temPaginas = !!SITE
const abre = (url: string, erro: string) => Linking.openURL(url).catch(() => avisa(erro))
export const abrirTermos = () => abre(`${SITE}/termos/`, `Os termos estão em ${SITE}/termos`)
export const abrirPrivacidade = () => abre(`${SITE}/privacidade/`, `A política está em ${SITE}/privacidade`)
export const falarComAGente = () => abre(`mailto:${EMAIL}?subject=Receitinha`, `Escreva para ${EMAIL}`)

// a permissão para mandar conteúdo à IA vale por conta e pode ser desfeita no perfil
const chave = (eu: string) => 'ia-' + eu
export const iaLigada = async (eu: string) => (await AsyncStorage.getItem(chave(eu)).catch(() => null)) === 'sim'
export const desligarIA = (eu: string) => AsyncStorage.removeItem(chave(eu))
export const permiteIA = async (eu: string) => {
  if (await iaLigada(eu)) return true
  const sim = await confirma('Usar a IA para escrever a receita?', 'A foto, o link ou o texto da sua fala vai para a Anthropic, a empresa da IA Claude, que devolve a receita pronta. Só vai o que você mandar, e dá para desligar no seu perfil.', 'Permitir')
  if (sim) await AsyncStorage.setItem(chave(eu), 'sim').catch(() => {})
  return sim
}
