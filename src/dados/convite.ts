import AsyncStorage from '@react-native-async-storage/async-storage'

// endereço do site que recebe os convites; sem ele, o convite vai só com o código
export const SITE = (process.env.EXPO_PUBLIC_SITE ?? '').replace(/\/$/, '')
export const linkDoConvite = (codigo: string) => (SITE ? `${SITE}/c/${codigo}` : '')
// o convite espera aqui enquanto a pessoa entra na conta
const PENDENTE = 'convite'
export const guardaConvite = (codigo: string) => AsyncStorage.setItem(PENDENTE, codigo).catch(() => {})
export const pegaConvite = async () => { const c = await AsyncStorage.getItem(PENDENTE).catch(() => null); if (c) await AsyncStorage.removeItem(PENDENTE).catch(() => {}); return c }
