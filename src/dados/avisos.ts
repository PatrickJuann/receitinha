import Constants from 'expo-constants'
import * as N from 'expo-notifications'
import { AndroidImportance } from 'expo-notifications'
import { router } from 'expo-router'
import { useEffect, useRef } from 'react'
import { Platform } from 'react-native'
import { sb } from './nuvem'

N.setNotificationHandler({ handleNotification: async () => ({ shouldPlaySound: true, shouldSetBadge: false, shouldShowBanner: true, shouldShowList: true }) })

let meu: string | null = null
// pergunta = pode mostrar o pedido de permissão do sistema
export const ligarAvisos = async (pergunta: boolean) => {
  try {
    if (Platform.OS === 'android') await N.setNotificationChannelAsync('pedidos', { name: 'Pedidos de receita', importance: AndroidImportance.HIGH })
    let p = await N.getPermissionsAsync()
    if (!p.granted && p.canAskAgain && pergunta) p = await N.requestPermissionsAsync()
    if (!p.granted) return
    const { data: token } = await N.getExpoPushTokenAsync({ projectId: Constants.expoConfig?.extra?.eas?.projectId })
    const { error } = await sb.rpc('guardar_aparelho', { token, plataforma: Platform.OS })
    if (error) throw error
    meu = token
  } catch (e) { console.warn('avisos desligados', (e as Error).message) }
}
export const desligarAvisos = async () => { if (meu) try { await sb.rpc('tirar_aparelho', { token: meu }) } catch {} meu = null }

const ROTAS = /^\/(falar\?pedido=[0-9a-f-]{36}|receita\/[0-9a-f-]{36}|pedidos)$/i
// tocar na notificação abre o pedido ou a receita, também com o app fechado
export const useAvisos = (pronto: boolean, recarregar: () => Promise<void>) => {
  const toque = N.useLastNotificationResponse(), aberto = useRef<string | null>(null)
  useEffect(() => { if (pronto) ligarAvisos(false) }, [pronto])
  useEffect(() => { if (!pronto) return; const s = N.addNotificationReceivedListener(() => { recarregar().catch(() => {}) }); return () => s.remove() }, [pronto, recarregar])
  useEffect(() => {
    const n = toque?.notification.request, url = n?.content.data?.url
    if (!pronto || !n || aberto.current === n.identifier || typeof url !== 'string' || !ROTAS.test(url)) return
    aberto.current = n.identifier
    N.clearLastNotificationResponse()
    recarregar().catch(() => {}).then(() => router.push(url as never))
  }, [toque, pronto, recarregar])
}
