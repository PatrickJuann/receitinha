import { setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus } from 'expo-audio'
import { View } from 'react-native'
import { relogio } from '../dados/contas'
import { Redondo, T, useUrl } from './kit'
import { C } from './tema'

const ONDAS = [10, 18, 28, 16, 34, 24, 12, 30, 38, 22, 14, 26, 36, 18, 10, 24, 32, 20, 28, 14, 22, 34, 16, 10]
export const Audio = ({ caminho, segundos, local }: { caminho?: string; segundos?: number | null; local?: string }) => {
  const url = useUrl('audios', local ? null : caminho), p = useAudioPlayer(local ?? url ?? undefined), s = useAudioPlayerStatus(p)
  const total = s.duration > 0 && Number.isFinite(s.duration) ? s.duration : (segundos ?? 0), parte = total ? s.currentTime / total : 0
  const toca = async () => {
    if (s.playing) return p.pause()
    await setAudioModeAsync({ playsInSilentMode: true, allowsRecording: false })
    if (total && s.currentTime >= total - 0.2) await p.seekTo(0)
    p.play()
  }
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
      <Redondo ic={s.playing ? 'pause' : 'play'} s={48} rotulo={s.playing ? 'Pausar áudio' : 'Ouvir áudio'} bg={C.vermelho} fg="#fff" onPress={toca} />
      <View style={{ flex: 1, height: 40, flexDirection: 'row', alignItems: 'center', gap: 3 }}>{ONDAS.map((h, i) => <View key={i} style={{ flex: 1, height: h, borderRadius: 2, backgroundColor: i / ONDAS.length < parte ? C.vermelho : '#B9B8C8' }} />)}</View>
      <T s={15} w={700}>{relogio(Math.round(s.playing || s.currentTime ? s.currentTime : total))}</T>
    </View>
  )
}
