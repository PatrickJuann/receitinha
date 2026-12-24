import { Caprasimo_400Regular } from '@expo-google-fonts/caprasimo'
import { Figtree_400Regular, Figtree_700Bold } from '@expo-google-fonts/figtree'
import { Kalam_400Regular } from '@expo-google-fonts/kalam'
import { Asset } from 'expo-asset'
import { File } from 'expo-file-system'
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'
import * as Print from 'expo-print'
import * as Sharing from 'expo-sharing'
import { useState } from 'react'
import { Platform, View } from 'react-native'
import { membrosDe, receitasDoGrupo } from '../dados/contas'
import { useLoja } from '../dados/loja'
import { Prato, Xadrez } from '../ui/arte'
import { avisa, Botao, Campo, T, Tela, Titulo, Toque, useTopo, Voltar } from '../ui/kit'
import { livroEmHtml } from '../ui/livroPdf'
import { C, F } from '../ui/tema'

// o PDF não enxerga as letras do app, então elas vão dentro dele
const fontes = async () => (await Promise.all(([['Caprasimo', 400, Caprasimo_400Regular], ['Figtree', 400, Figtree_400Regular], ['Figtree', 700, Figtree_700Bold], ['Kalam', 400, Kalam_400Regular]] as const).map(async ([nome, peso, m]) => {
  const a = await Asset.fromModule(m).downloadAsync()
  const src = Platform.OS === 'web' ? new URL(a.uri, location.href).href : `data:font/ttf;base64,${await new File(a.localUri!).base64()}`
  return `@font-face{font-family:${nome};font-weight:${peso};src:url(${src})}`
}))).join('')
const CORES = [['Azul', '#2340C7'], ['Tomate', '#D0321A'], ['Manteiga', '#E9AE0C'], ['Goiaba', '#F0798D']]
export default function Impresso() {
  const { e, grupo, acoes } = useLoja(), topo = useTopo(), g = e.grupos.find(x => x.id === grupo), [cor, setCor] = useState(1), [nome, setNome] = useState(`Receitas da ${/^fam[íi]lia/i.test(g?.nome ?? '') ? g!.nome : 'família'}`)
  if (!g) return null
  const rs = receitasDoGrupo(e, g.id), n = membrosDe(e, g.id).length
  const gerar = async () => {
    const fotos: Record<string, string> = {}
    // as fotos vão dentro do arquivo, em tamanho de impressão
    for (const r of rs) if (r.foto) try {
      const url = await acoes.url('fotos', r.foto)
      const img = await (await ImageManipulator.manipulate(url).resize({ width: 700 }).renderAsync()).saveAsync({ base64: true, compress: 0.8, format: SaveFormat.JPEG })
      if (img.base64) fotos[r.id] = `data:image/jpeg;base64,${img.base64}`
    } catch {}
    const html = livroEmHtml(e, rs, { titulo: nome.trim() || g.nome, cor: CORES[cor][1], fotos, fontes: await fontes().catch(() => '') })
    if (Platform.OS === 'web') { const w = globalThis.open?.('', '_blank'); if (!w) return avisa('Este navegador não abriu o livro. No celular, o PDF sai pronto para mandar ou imprimir.'); w.document.write(html); w.document.close(); setTimeout(() => w.print(), 600); return }
    const { uri } = await Print.printToFileAsync({ html, width: 420, height: 595 })
    const f = new File(uri); f.rename(`${(nome.trim() || 'Livro da família').replace(/[^\p{L}\p{N} ]/gu, '').slice(0, 60)}.pdf`)
    await Sharing.shareAsync(f.uri, { mimeType: 'application/pdf', UTI: 'com.adobe.pdf', dialogTitle: 'Livro da família' })
  }
  return (
    <Tela bg={C.ceu} topo={<View style={{ paddingTop: topo, paddingHorizontal: 20 }}><Voltar /></View>} pe={<Botao t="Gerar PDF para imprimir" ic="print" bg={C.tinta} desligado={!rs.length} onPress={gerar} />}>
      <Titulo>O livro da família, de papel</Titulo>
      <View style={{ width: 252, height: 344, alignSelf: 'center' }} accessibilityLabel="Capa do livro">
        <View style={{ position: 'absolute', left: 10, top: 10, right: 0, bottom: 0, backgroundColor: '#C9C8D6', borderRadius: 12 }} /><View style={{ position: 'absolute', left: 5, top: 5, right: 5, bottom: 5, backgroundColor: '#fff', borderRadius: 12 }} />
        <View style={{ position: 'absolute', left: 0, top: 0, right: 10, bottom: 10, borderRadius: 12, overflow: 'hidden', backgroundColor: CORES[cor][1], alignItems: 'center' }}><Xadrez opacidade={0.22} t={40} /><View style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 18, backgroundColor: 'rgba(27,26,46,.22)' }} />
          <View style={{ marginTop: 24, marginLeft: 34, marginRight: 18, alignSelf: 'stretch', backgroundColor: '#fff', borderRadius: 10, padding: 12 }}><T s={24} style={{ fontFamily: F.titulo, textAlign: 'center' }} n={3}>{nome}</T></View><Prato n={rs[0]?.arte ?? 'bolo'} s={180} style={{ marginLeft: 16, marginTop: 'auto', marginBottom: 14 }} /></View>
      </View>
      <Campo accessibilityLabel="Título do livro" value={nome} onChangeText={setNome} maxLength={50} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><T w={700} style={{ flex: 1 }}>Cor da capa</T>{CORES.map(([t, c], i) => <Toque key={t} papel="radio" rotulo={t} ligado={i === cor} onPress={() => setCor(i)} style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: c, borderWidth: 4, borderColor: i === cor ? C.tinta : '#fff' }} />)}</View>
      <T>{rs.length ? `${rs.length === 1 ? '1 receita' : `${rs.length} receitas`} de ${n === 1 ? '1 pessoa' : `${n} pessoas`}, em tamanho A5, com as fotos e os recados. O ingrediente secreto só sai se você puder vê-lo.` : 'Compartilhe receitas com o grupo para montar o livro.'}</T>
    </Tela>
  )
}
