import { RecordingPresets, requestRecordingPermissionsAsync, setAudioModeAsync, useAudioPlayer, useAudioPlayerStatus, useAudioRecorder, useAudioRecorderState } from 'expo-audio'
import { View } from 'react-native'
import { relogio } from '../dados/contas'
import { avisa, Botao, Redondo, T, useUrl } from './kit'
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
export type Gravado = { uri: string; segundos: number }
export const Gravador = ({ valor, muda }: { valor: Gravado | null; muda: (g: Gravado | null) => void }) => {
  const g = useAudioRecorder(RecordingPresets.HIGH_QUALITY), s = useAudioRecorderState(g, 300), seg = Math.round((s.durationMillis ?? 0) / 1000)
  const comeca = async () => {
    const ok = await requestRecordingPermissionsAsync()
    if (!ok.granted) return avisa('Libere o microfone nos ajustes do celular para gravar.')
    await setAudioModeAsync({ allowsRecording: true, playsInSilentMode: true })
    await g.prepareToRecordAsync(); g.record({ forDuration: 600 })
  }
  const para = async () => { const t = Math.round((g.getStatus().durationMillis ?? 0) / 1000); await g.stop(); await setAudioModeAsync({ allowsRecording: false, playsInSilentMode: true }); if (g.uri) muda({ uri: g.uri, segundos: t }) }
  if (valor) return <View style={{ gap: 8 }}><Audio local={valor.uri} segundos={valor.segundos} /><Botao t="Gravar de novo" bg={C.cinza} fg={C.tinta} onPress={() => muda(null)} /></View>
  return s.isRecording ? <Botao t={`Parar, ${relogio(seg)}`} ic="stop" bg={C.tinta} onPress={para} /> : <Botao t="Gravar a voz" ic="mic" onPress={comeca} />
}
