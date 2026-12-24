import { router } from 'expo-router'
import { useState } from 'react'
import { ScrollView, View } from 'react-native'
import { dataLonga, membrosDe, panelaAtual, pessoa, receitasDoGrupo, vezDaPanela } from '../../dados/contas'
import { useLoja } from '../../dados/loja'
import { Ic, Prato, Rosto } from '../../ui/arte'
import type { Icone } from '../../ui/desenhos'
import { Botao, confirma, Foto, Mao, Redondo, Sub, T, Tela, Titulo, Toque, useTopo } from '../../ui/kit'
import { C, fundos } from '../../ui/tema'

export default function Familia() {
  const { e, grupo, escolherGrupo, acoes } = useLoja(), topo = useTopo(), [agora] = useState(() => Date.now()), g = e.grupos.find(x => x.id === grupo)
  if (!g) return (
    <Tela bg={C.amarelo} dentro={{ paddingTop: topo + 20 }}><Prato n="feijao" s={220} style={{ alignSelf: 'center' }} /><Titulo s={38}>Chame a família para a cozinha</Titulo><T s={17}>Crie um grupo e mande o convite, ou entre com o código que alguém te passou.</T><View style={{ marginTop: 'auto', gap: 10 }}><Botao t="Criar um grupo" onPress={() => router.push('/grupo')} /><Botao t="Tenho um código" bg="#fff" fg={C.tinta} borda onPress={() => router.push('/grupo?codigo=1')} /></View></Tela>
  )
  const ms = membrosDe(e, g.id), p = panelaAtual(e, g.id), vez = vezDaPanela(e, g.id), fez = p ? new Set(e.feitos.filter(f => f.panela_id === p.id).map(f => f.quem)).size : 0
  const rp = e.receitas.find(r => r.id === p?.receita_id), en = e.encontros.filter(x => x.grupo_id === g.id && new Date(x.quando).getTime() > agora - 12 * 3600e3).sort((a, b) => a.quando.localeCompare(b.quando))[0]
  const faltam = en ? e.pratos.filter(x => x.encontro_id === en.id && !x.quem).length : 0, abertos = e.pedidos.filter(x => x.grupo_id === g.id && !x.respondido_em)
  const feitos = e.feitos.filter(f => f.grupo_id === g.id).sort((a, b) => b.criado_em.localeCompare(a.criado_em)).slice(0, 30), rs = receitasDoGrupo(e, g.id)
  const carta = (ic: Icone, t: string, s: string, bg: string, fg: string, vai: () => void) => <Toque papel="link" rotulo={`${t}. ${s}`} onPress={vai} style={{ flex: 1, borderRadius: 20, backgroundColor: bg, padding: 14, gap: 4, minHeight: 112 }}><Ic n={ic} s={26} c={fg} /><View style={{ marginTop: 'auto' }}><T w={700} c={fg} style={{ lineHeight: 20 }} n={2}>{t}</T><T s={14} c={fg}>{s}</T></View></Toque>
  return (
    <Tela topo={
      <View style={{ backgroundColor: C.vermelho, paddingTop: topo, paddingBottom: 16, gap: 14 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20 }}><Titulo c="#fff" style={{ flex: 1 }}>{g.nome}</Titulo><Redondo ic="gear" rotulo="Grupos" bg="#A32311" fg="#fff" onPress={() => router.push('/grupo')} /></View>
        {e.grupos.length > 1 ? <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: 20 }}>{e.grupos.map(x => <Toque key={x.id} rotulo={x.nome} ligado={x.id === g.id} onPress={() => escolherGrupo(x.id)} style={{ minHeight: 44, borderRadius: 12, paddingHorizontal: 14, justifyContent: 'center', backgroundColor: x.id === g.id ? '#fff' : '#A32311' }}><T s={15} w={700} c={x.id === g.id ? C.tinta : '#fff'}>{x.nome}</T></Toque>)}</ScrollView> : null}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 6, paddingHorizontal: 20 }}><Redondo ic="plus" rotulo="Convidar parente" fg={C.vermelho} onPress={() => router.push('/convite')} />{ms.map(m => <Rosto key={m.user_id} a={pessoa(e, m.user_id).avatar} nome={pessoa(e, m.user_id).nome} />)}</ScrollView>
      </View>}>
      <Toque papel="link" rotulo="Panela da vez" onPress={() => router.push('/panela')} style={{ minHeight: 172, borderRadius: 22, overflow: 'hidden', backgroundColor: C.amarelo, padding: 18, gap: 4 }}>
        <Prato n={rp?.arte ?? 'panela'} s={154} style={{ position: 'absolute', right: 4, top: 8 }} /><T s={15} w={700}>Panela da vez</T>
        <Titulo s={26} style={{ width: '56%' }}>{p ? `${pessoa(e, p.escolhida_por).nome} escolheu ${p.titulo}` : vez === e.eu ? 'É a sua vez de escolher' : `É a vez de ${pessoa(e, vez).nome}`}</Titulo><T s={15} style={{ marginTop: 'auto' }}>{p ? `${fez} de ${ms.length} já fizeram` : 'A panela está vazia'}</T>
      </Toque>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {carta('cal', en ? en.titulo : 'Quem leva o quê', en ? (faltam ? (faltam === 1 ? 'Falta 1 prato' : `Faltam ${faltam} pratos`) : dataLonga(en.quando)) : 'Marcar um encontro', C.azul, '#fff', () => (en ? router.push(`/encontro/${en.id}`) : router.push('/encontro/novo')))}
        {carta('mic', 'Pede pra vó', abertos.length ? (abertos.length === 1 ? '1 receita por contar' : `${abertos.length} receitas por contar`) : 'Pedir uma receita', C.rosa, C.tinta, () => router.push('/pedidos'))}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}><Sub>Saiu do forno</Sub><Toque rotulo="Mostrar o que fiz" onPress={() => router.push('/mostrar')} style={{ minHeight: 44, justifyContent: 'center' }}><T w={700} c={C.azul}>Mostrar o que fiz</T></Toque></View>
      {feitos.length ? feitos.map(f => { const q = pessoa(e, f.quem), rr = e.receitas.find(r => r.id === f.receita_id), n = e.curtidas.filter(c => c.feito_id === f.id), on = n.some(c => c.user_id === e.eu); return (
        <View key={f.id} style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
          <Toque papel="link" rotulo={`Abrir ${f.titulo}`} desligado={!rr} onPress={() => rr && router.push(`/receita/${rr.id}`)} style={{ width: 104, height: 104, borderRadius: 18, overflow: 'hidden', backgroundColor: fundos[rr?.cor ?? 'ceu'], alignItems: 'center', justifyContent: 'center' }}>{f.foto ? <Foto caminho={f.foto} rotulo={`Foto de ${f.titulo}`} style={{ width: 104, height: 104 }} /> : <Prato n={rr?.arte ?? 'panela'} s={96} />}</Toque>
          <View style={{ flex: 1, gap: 4 }}><View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}><Rosto a={q.avatar} s={28} /><T s={15} style={{ flex: 1 }}><T s={15} w={700}>{q.nome}</T> fez {f.titulo}</T></View>{f.recado ? <Mao s={16}>{f.recado}</Mao> : null}
            <View style={{ flexDirection: 'row', gap: 8 }}><Toque ligado={on} rotulo={`Água na boca, ${n.length}`} onPress={() => acoes.curtir(f.id, !on)} style={{ minHeight: 44, paddingHorizontal: 14, borderRadius: 12, justifyContent: 'center', backgroundColor: on ? C.vermelho : C.cinza }}><T s={14} w={700} c={on ? '#fff' : C.tinta}>Água na boca{n.length ? `, ${n.length}` : ''}</T></Toque>
              {f.quem === e.eu ? <Redondo ic="trash" rotulo="Apagar" bg="transparent" fg={C.apagado} onPress={async () => { if (await confirma('Apagar esta foto?', 'Ela sai do grupo.', 'Apagar')) await acoes.apagarFeito(f.id) }} /> : null}</View></View>
        </View>) }) : <T>Ninguém mostrou nada ainda. Cozinhou? Conte para a família.</T>}
      <Sub style={{ marginTop: 6 }}>Receitas do grupo</Sub>
      {rs.length ? <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginHorizontal: -20 }} contentContainerStyle={{ gap: 12, paddingHorizontal: 20 }}>{rs.map(r => <Toque key={r.id} papel="link" rotulo={r.titulo} onPress={() => router.push(`/receita/${r.id}`)} style={{ width: 120, gap: 6 }}><View style={{ height: 110, borderRadius: 16, overflow: 'hidden', backgroundColor: fundos[r.cor] ?? C.rosa, alignItems: 'center', justifyContent: 'center' }}>{r.foto ? <Foto caminho={r.foto} rotulo="" style={{ width: '100%', height: '100%' }} /> : <Prato n={r.arte} s={96} />}</View><T s={15} w={700} n={2} style={{ lineHeight: 18 }}>{r.titulo}</T></Toque>)}</ScrollView> : <T>Compartilhe a primeira receita com o grupo.</T>}
      <Toque papel="link" rotulo="Montar o livro da família" onPress={() => router.push('/impresso')} style={{ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 56, borderTopWidth: 1, borderColor: C.linha }}><Ic n="book" c={C.azul} /><T w={700} style={{ flex: 1 }}>Montar o livro da família</T><Ic n="next" s={20} /></Toque>
    </Tela>
  )
}
