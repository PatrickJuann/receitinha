// Login nativo com Google e Apple
import { desligarAvisos } from './avisos'
import * as Crypto from 'expo-crypto'
import { Platform } from 'react-native'
import { sb } from './nuvem'

const WEB = process.env.EXPO_PUBLIC_GOOGLE_WEB_ID, IOS = process.env.EXPO_PUBLIC_GOOGLE_IOS_ID
export const temGoogle = !!WEB && (Platform.OS === 'android' || (Platform.OS === 'ios' && !!IOS))
export const temApple = Platform.OS === 'ios'

// devolvem false quando a pessoa desiste
export const entrarComGoogle = async () => {
  const { GoogleSignin } = require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin')
  GoogleSignin.configure({ webClientId: WEB, iosClientId: IOS })
  if (Platform.OS === 'android') await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true })
  const r = await GoogleSignin.signIn()
  if (r.type !== 'success') return false
  if (!r.data.idToken) throw new Error('O Google não confirmou a conta. Tente de novo.')
  const { error } = await sb.auth.signInWithIdToken({ provider: 'google', token: r.data.idToken })
  if (error) throw error
  return true
}

export const entrarComApple = async () => {
  const Apple = require('expo-apple-authentication') as typeof import('expo-apple-authentication')
  const nonce = Crypto.randomUUID() + Crypto.randomUUID(), misturado = await Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, nonce)
  try {
    const c = await Apple.signInAsync({ requestedScopes: [Apple.AppleAuthenticationScope.FULL_NAME, Apple.AppleAuthenticationScope.EMAIL], nonce: misturado })
    if (!c.identityToken) throw new Error('A Apple não confirmou a conta. Tente de novo.')
    const { data, error } = await sb.auth.signInWithIdToken({ provider: 'apple', token: c.identityToken, nonce })
    if (error) throw error
    // a Apple só manda o nome na primeira vez
    const nome = c.fullName?.givenName?.trim()
    if (nome && data.user) await sb.from('perfis').update({ nome: nome.slice(0, 60) }).eq('id', data.user.id)
    return true
  } catch (e) {
    if ((e as { code?: string }).code === 'ERR_REQUEST_CANCELED') return false
    throw e
  }
}
export const sairDaConta = async () => {
  await desligarAvisos()
  if (temGoogle) try { await (require('@react-native-google-signin/google-signin') as typeof import('@react-native-google-signin/google-signin')).GoogleSignin.signOut() } catch {}
  await sb.auth.signOut({ scope: 'local' })
}
