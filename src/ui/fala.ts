import { useCallback, useEffect, useRef, useState } from 'react'

const EXEMPLO = 'Eu amasso quatro bananas bem maduras com o garfo. Aí ponho três ovos, meia xícara de óleo e uma xícara de açúcar, e misturo bem. Depois vão duas xícaras de farinha de trigo e uma colher de fermento. Leva no forno a cento e oitenta por uns quarenta minutos. Ah, e canela por cima, que é o segredo.'
// PRÉVIA: na família de exemplo as palavras aparecem sozinhas; o microfone de verdade entra depois da aprovação
export const useFala = () => {
  const [ouvindo, setOuvindo] = useState(false), [texto, setTexto] = useState(''), [seg, setSeg] = useState(0), relogio = useRef<ReturnType<typeof setInterval> | null>(null)
  const para = useCallback(() => { if (relogio.current) clearInterval(relogio.current); relogio.current = null; setOuvindo(false) }, [])
  useEffect(() => para, [para])
  const comeca = () => {
    const ps = EXEMPLO.split(' '), t0 = Date.now()
    para(); setTexto(''); setSeg(0); setOuvindo(true)
    relogio.current = setInterval(() => { const ms = Date.now() - t0; setSeg(Math.floor(ms / 1000)); setTexto(ps.slice(0, Math.floor(ms / 230)).join(' ')) }, 115)
  }
  return { ouvindo, texto, seg, comeca, para, exemplo: EXEMPLO }
}
