import { ExpoSpeechRecognitionModule as Voz, useSpeechRecognitionEvent } from 'expo-speech-recognition'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Platform } from 'react-native'
import { avisa } from './kit'

const EXEMPLO = 'Eu amasso quatro bananas bem maduras com o garfo. Aí ponho três ovos, meia xícara de óleo e uma xícara de açúcar, e misturo bem. Depois vão duas xícaras de farinha de trigo e uma colher de fermento. Leva no forno a cento e oitenta por uns quarenta minutos. Ah, e canela por cima, que é o segredo.'
const junta = (a: string, b: string) => [a.trim(), b.trim()].filter(Boolean).join(' ')

// A fala vira texto no próprio aparelho. Na família de exemplo as palavras aparecem sozinhas, sem microfone.
export const useFala = (simula: boolean) => {
  const [ouvindo, setOuvindo] = useState(false), [texto, setTexto] = useState(''), [seg, setSeg] = useState(0)
  // firme = o que já não muda mais; agora = o pedaço que ainda está sendo ouvido
  const v = useRef({ quer: false, noAparelho: false, firme: '', agora: '', ultimo: '', falhas: 0, fim: null as (() => void) | null })
  const mostra = () => setTexto(junta(v.current.firme, v.current.agora))
  const firma = () => { const x = v.current; x.firme = junta(x.firme, x.agora); x.agora = ''; x.ultimo = '' }

  const liga = () => Voz.start({ lang: 'pt-BR', interimResults: true, continuous: true, maxAlternatives: 1, addsPunctuation: true, iosTaskHint: 'dictation', requiresOnDeviceRecognition: v.current.noAparelho })
  const solta = () => { const x = v.current; x.quer = false; setOuvindo(false); x.fim?.(); x.fim = null }

  useSpeechRecognitionEvent('result', ev => {
    const x = v.current, t = ev.results[0]?.transcript?.trim() ?? ''
    if (!t || (ev.isFinal && !x.agora && t === x.ultimo)) return
    x.falhas = 0; x.agora = t
    if (ev.isFinal) { firma(); x.ultimo = t }
    mostra()
  })
  useSpeechRecognitionEvent('error', ev => {
    const x = v.current
    if (!x.quer || ev.error === 'no-speech' || ev.error === 'speech-timeout' || ev.error === 'aborted') return
    // sem o português instalado no aparelho, usa o reconhecimento pela internet
    if (x.noAparelho && (ev.error === 'not-allowed' || ev.error === 'language-not-supported' || ev.error === 'service-not-allowed')) { x.noAparelho = false; return }
    if (++x.falhas < 3 && ev.error !== 'not-allowed' && ev.error !== 'interrupted') return
    x.quer = false
    avisa(ev.error === 'network' ? 'Preciso de internet para entender a sua voz.' : ev.error === 'interrupted' ? 'Parei de ouvir por causa de outra coisa no celular. Toque em Continuar falando.' : 'Não consegui ouvir agora. Tente de novo.')
  })
  // o sistema às vezes para sozinho; enquanto a pessoa não terminar, volta a ouvir
  useSpeechRecognitionEvent('end', () => { firma(); mostra(); if (v.current.quer) setTimeout(() => { if (v.current.quer) liga() }, 250); else solta() })

  useEffect(() => {
    if (!ouvindo) return
    const ps = EXEMPLO.split(' '); let n = 0
    const r = setInterval(() => { n++; if (n % 4 === 0) setSeg(s => s + 1); if (simula) { const t = ps.slice(0, n).join(' '); v.current.firme = t; setTexto(t) } }, 250)
    return () => clearInterval(r)
  }, [ouvindo, simula])
  useEffect(() => { const x = v.current; return () => { x.quer = false; if (!simula) Voz.abort() } }, [simula])

  const comeca = useCallback(async (doZero: boolean) => {
    const x = v.current
    if (!simula) {
      if (!(await Voz.requestPermissionsAsync()).granted) return avisa('Libere o microfone e o reconhecimento de fala nos ajustes do celular.')
      if (!Voz.isRecognitionAvailable()) return avisa('Este celular não tem reconhecimento de fala. Você pode digitar a receita.')
      x.noAparelho = Platform.OS === 'ios' && Voz.supportsOnDeviceRecognition()
    }
    if (doZero) { Object.assign(x, { firme: '', agora: '', ultimo: '' }); setTexto(''); setSeg(0) }
    x.falhas = 0
    // já ouvindo: só esvazia o papel, sem religar o microfone
    if (x.quer) return
    x.quer = true; setOuvindo(true)
    if (!simula) liga()
  }, [simula])
  // espera as últimas palavras chegarem antes de entregar o texto
  const termina = async () => {
    const x = v.current
    if (simula) { solta(); return EXEMPLO }
    if (x.quer) { x.quer = false; await new Promise<void>(ok => { x.fim = ok; Voz.stop(); setTimeout(ok, 2500) }) }
    firma(); setOuvindo(false)
    return x.firme
  }
  return { ouvindo, texto, seg, comeca, termina }
}
