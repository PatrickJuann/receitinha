import { router } from 'expo-router'
import { View } from 'react-native'
import { faz, pessoa, souAdmin } from '../dados/contas'
import { useLoja } from '../dados/loja'
import type { Comentario, Feito, Receita } from '../dados/tipos'
import { Ic, Prato, Rosto } from './arte'
import { Capa } from './carta'
import { avisa, confirma, denunciar, Foto, Mao, mensagem, Redondo, T, Toque } from './kit'
import { C, fundos } from './tema'

const Quem = ({ id, texto, quando }: { id: string; texto: string; quando: string }) => {
  const { e } = useLoja(), p = pessoa(e, id)
  return (
    <Toque papel="link" rotulo={`Ver o perfil de ${p.nome}`} onPress={() => router.push(`/pessoa/${id}`)} style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 }}>
      <Rosto a={p.avatar} s={42} /><View style={{ flex: 1 }}><T s={15}><T s={15} w={700}>{p.nome}</T> {texto}</T><T s={14} c={C.apagado}>{faz(quando)}</T></View>
    </Toque>
  )
}
const caixa = { height: 280, borderRadius: 22, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' } as const
const pilula = { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 44, paddingHorizontal: 14, borderRadius: 12 } as const

export const LinhaComentario = ({ c, f }: { c: Comentario; f: Feito }) => {
  const { e, acoes } = useLoja(), p = pessoa(e, c.quem), meu = c.quem === e.eu, apago = meu || f.quem === e.eu || souAdmin(e, f.grupo_id)
  const apagar = async () => { if (await confirma('Apagar este comentário?', 'Ele some para todo o grupo.', 'Apagar')) try { await acoes.apagarComentario(c.id) } catch (x) { avisa(mensagem(x)) } }
  return (
    <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
      <Toque papel="link" rotulo={`Ver o perfil de ${p.nome}`} onPress={() => router.push(`/pessoa/${c.quem}`)}><Rosto a={p.avatar} s={36} /></Toque>
      <View style={{ flex: 1, backgroundColor: C.cinza, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10 }}><T s={14} w={700}>{p.nome} <T s={14} c={C.apagado}>{faz(c.criado_em)}</T></T><T>{c.texto}</T></View>
      {apago ? <Redondo ic="trash" rotulo="Apagar comentário" bg="transparent" fg={C.apagado} onPress={apagar} /> : null}
      {meu ? null : <Redondo ic="flag" rotulo="Denunciar comentário" bg="transparent" fg={C.apagado} onPress={() => denunciar(acoes, 'comentario', c.id)} />}
    </View>
  )
}

// o que alguém cozinhou: foto grande, recado, água na boca e comentários
export const Post = ({ f, inteiro, aoApagar }: { f: Feito; inteiro?: boolean; aoApagar?: () => void }) => {
  const { e, acoes } = useLoja(), r = e.receitas.find(x => x.id === f.receita_id), quer = e.curtidas.filter(c => c.feito_id === f.id), on = quer.some(c => c.user_id === e.eu)
  const cs = e.comentarios.filter(c => c.feito_id === f.id).sort((a, b) => a.criado_em.localeCompare(b.criado_em)), abre = () => router.push(`/feito/${f.id}`), outros = quer.filter(c => c.user_id !== e.eu)
  const nomes = on ? ['Você', ...outros.map(c => pessoa(e, c.user_id).nome)] : outros.map(c => pessoa(e, c.user_id).nome)
  const tenta = async (x: Promise<void>) => { try { await x } catch (y) { avisa(mensagem(y)) } }
  const apagar = async () => { if (await confirma('Apagar esta foto?', 'Ela sai do grupo com os comentários.', 'Apagar')) { aoApagar?.(); await tenta(acoes.apagarFeito(f.id)) } }
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}><Quem id={f.quem} texto={`fez ${f.titulo}`} quando={f.criado_em} />
        {f.quem === e.eu || souAdmin(e, f.grupo_id) ? <Redondo ic="trash" rotulo="Apagar do feed" bg="transparent" fg={C.apagado} onPress={apagar} /> : null}
        {f.quem === e.eu ? null : <Redondo ic="flag" rotulo="Denunciar" bg="transparent" fg={C.apagado} onPress={() => denunciar(acoes, 'feito', f.id)} />}</View>
      <Toque papel="link" desligado={inteiro} rotulo={`Abrir ${f.titulo}, de ${pessoa(e, f.quem).nome}`} onPress={abre} style={[caixa, { backgroundColor: fundos[r?.cor ?? 'ceu'], opacity: 1 }, inteiro && { height: 340 }]}>{f.foto ? <Foto caminho={f.foto} rotulo={`Foto de ${f.titulo}`} style={{ width: '100%', height: '100%' }} /> : <Prato n={r?.arte ?? 'panela'} s={230} />}</Toque>
      {f.recado ? <Mao s={19}>{f.recado}</Mao> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        <Toque ligado={on} rotulo={`Água na boca, ${quer.length}`} onPress={() => tenta(acoes.curtir(f.id, !on))} style={[pilula, { backgroundColor: on ? C.vermelho : C.cinza }]}><Ic n="heart" s={20} c={on ? '#fff' : C.tinta} /><T s={14} w={700} c={on ? '#fff' : C.tinta}>Água na boca</T></Toque>
        {inteiro ? null : <Toque papel="link" rotulo={`Comentar, ${cs.length} comentários`} onPress={abre} style={[pilula, { backgroundColor: C.cinza }]}><Ic n="chat" s={20} /><T s={14} w={700}>{cs.length ? (cs.length === 1 ? '1 comentário' : `${cs.length} comentários`) : 'Comentar'}</T></Toque>}
        {r ? <Toque papel="link" rotulo={`Ver a receita de ${r.titulo}`} onPress={() => router.push(`/receita/${r.id}`)} style={[pilula, { backgroundColor: C.amarelo }]}><Ic n="book" s={20} /><T s={14} w={700}>Ver receita</T></Toque> : null}
      </View>
      {nomes.length ? <T s={14} c={C.apagado}>{nomes.length > 3 ? `${nomes.slice(0, 2).join(', ')} e mais ${nomes.length - 2}` : nomes.join(', ').replace(/, ([^,]*)$/, ' e $1')} com água na boca</T> : null}
      {inteiro ? cs.map(c => <LinhaComentario key={c.id} c={c} f={f} />) : cs.slice(-2).map(c => <T key={c.id} s={15} n={2}><T s={15} w={700}>{pessoa(e, c.quem).nome}</T> {c.texto}</T>)}
    </View>
  )
}

export const PostReceita = ({ r, quando }: { r: Receita; quando: string }) => {
  const { e, acoes } = useLoja(), minha = r.dono === e.eu, tenho = e.guardadas.some(g => g.receita_id === r.id)
  return (
    <View style={{ gap: 10 }}>
      <Quem id={r.dono} texto="trouxe uma receita nova" quando={quando} />
      <Toque papel="link" rotulo={`Abrir ${r.titulo}`} onPress={() => router.push(`/receita/${r.id}`)} style={{ flexDirection: 'row', alignItems: 'center', gap: 14, borderRadius: 22, backgroundColor: fundos[r.cor] ?? C.rosa, overflow: 'hidden', minHeight: 120, paddingRight: 16 }}>
        <View style={{ width: 128, height: 128, alignItems: 'center', justifyContent: 'center' }}><Capa r={r} s={118} /></View><View style={{ flex: 1, gap: 4 }}><T s={18} w={800} n={3}>{r.titulo}</T><T s={15}>Rende {r.rendimento} {r.unidade}</T></View>
      </Toque>
      {minha ? null : <Toque ligado={tenho} rotulo={tenho ? 'Tirar do meu livro' : 'Guardar no meu livro'} onPress={async () => { try { await acoes.guardar(r.id, !tenho) } catch (x) { avisa(mensagem(x)) } }} style={[pilula, { alignSelf: 'flex-start', backgroundColor: tenho ? C.vermelho : C.cinza }]}><Ic n="heart" s={20} c={tenho ? '#fff' : C.tinta} /><T s={14} w={700} c={tenho ? '#fff' : C.tinta}>{tenho ? 'No meu livro' : 'Guardar no meu livro'}</T></Toque>}
    </View>
  )
}
