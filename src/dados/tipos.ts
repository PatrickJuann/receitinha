export type Avatar = { fundo: string; pele: string; cabelo: string; corte: string; roupa: string; estampa?: string; enfeite?: string; barba?: string }
export type Perfil = { id: string; nome: string; avatar: Partial<Avatar> }
export type Grupo = { id: string; nome: string; criado_por: string | null; criado_em: string }
export type Membro = { grupo_id: string; user_id: string; papel: 'admin' | 'membro'; entrou_em: string }
export type Convite = { grupo_id: string; codigo: string }
// q nulo = "a gosto"; secreto sem nome = ingrediente escondido de quem é de fora
export type Ingrediente = { q: number | null; u: string; n: string; secreto?: boolean }
export type Passo = { titulo: string; texto: string }
export type Categoria = 'doce' | 'salgado' | 'bebida'
export type Receita = {
  id: string; dono: string; titulo: string; categoria: Categoria; de_quem: string; da_vo: boolean; rendimento: number; unidade: string; minutos: number | null
  ingredientes: Ingrediente[]; passos: Passo[]; dica: string; arte: string; cor: string; foto: string | null; caderno: string | null
  origem_id: string | null; raiz_id: string; mudanca: string; pedido_id: string | null; publica: boolean; criado_em: string; mudou_em: string
}
export type Segredo = { receita_id: string; grupo_id: string | null; ingrediente: Ingrediente }
export type Panela = { id: string; grupo_id: string; receita_id: string | null; titulo: string; escolhida_por: string | null; ate: string; criado_em: string }
export type Feito = { id: string; grupo_id: string; receita_id: string | null; panela_id: string | null; titulo: string; quem: string; foto: string | null; recado: string; criado_em: string }
export type Comentario = { id: string; feito_id: string; quem: string; texto: string; criado_em: string }
// receitas públicas que a pessoa está olhando, com quem as escreveu
export type Vitrine = { receitas: Receita[]; perfis: Perfil[] }
export type Pedido = { id: string; grupo_id: string; de: string | null; para: string | null; para_nome: string; texto: string; audio: string | null; segundos: number | null; resposta: string; respondido_por: string | null; respondido_em: string | null; criado_em: string }
export type Encontro = { id: string; grupo_id: string; titulo: string; quando: string; onde: string; pessoas: number; criado_por: string | null }
export type PratoDoEncontro = { id: string; encontro_id: string; nome: string; receita_id: string | null; quem: string | null; criado_por: string | null; criado_em: string }

export type Estado = {
  eu: string; perfis: Perfil[]; grupos: Grupo[]; membros: Membro[]; convites: Convite[]; receitas: Receita[]
  receita_grupos: { receita_id: string; grupo_id: string; criado_em: string }[]; guardadas: { receita_id: string }[]; segredos: Segredo[]
  panelas: Panela[]; feitos: Feito[]; curtidas: { feito_id: string; user_id: string }[]; pedidos: Pedido[]; encontros: Encontro[]; pratos: PratoDoEncontro[]
  comentarios: Comentario[]; bloqueios: { alvo: string }[]
}

export type DadosReceita = Pick<Receita, 'titulo' | 'categoria' | 'de_quem' | 'da_vo' | 'rendimento' | 'unidade' | 'minutos' | 'ingredientes' | 'passos' | 'dica' | 'arte' | 'cor' | 'foto' | 'caderno' | 'mudanca'> & { origem_id?: string | null; pedido_id?: string | null }
export type Lida = Pick<Receita, 'titulo' | 'categoria' | 'rendimento' | 'unidade' | 'minutos' | 'dica'> & { ingredientes: string[]; passos: string[]; duvidas: { ingrediente: number; pergunta: string; opcoes: string[] }[] }

export interface Acoes {
  carregar(): Promise<Estado>
  salvarPerfil(p: { nome: string; avatar: Partial<Avatar> }): Promise<void>
  salvarReceita(r: DadosReceita, id?: string): Promise<string>
  apagarReceita(id: string): Promise<void>
  compartilhar(id: string, grupos: string[], segredo: { indice: number; grupo: string | null } | null, publica: boolean): Promise<void>
  guardar(id: string, sim: boolean): Promise<void>
  criarGrupo(nome: string): Promise<string>
  verConvite(codigo: string): Promise<{ grupo: string; pessoas: number } | null>
  entrar(codigo: string): Promise<string>
  trocarConvite(grupo: string): Promise<void>
  sairDoGrupo(grupo: string, quem?: string): Promise<void>
  escolherPanela(grupo: string, receita: string, dias: number): Promise<void>
  postarFeito(f: { grupo_id: string; receita_id: string | null; panela_id: string | null; titulo: string; foto: string | null; recado: string }): Promise<void>
  apagarFeito(id: string): Promise<void>
  curtir(id: string, sim: boolean): Promise<void>
  comentar(feito: string, texto: string): Promise<void>
  apagarComentario(id: string): Promise<void>
  buscarPublicas(busca: string, pular: number): Promise<Vitrine>
  perfilDe(quem: string): Promise<Vitrine | null>
  bloquear(quem: string, sim: boolean): Promise<void>
  denunciar(tipo: 'receita' | 'feito' | 'comentario' | 'pessoa', alvo: string): Promise<void>
  // devolve se a notificação saiu para o celular da pessoa
  pedir(p: { grupo_id: string; para: string | null; para_nome: string; texto: string }): Promise<boolean>
  responder(id: string, r: { audio: string | null; segundos: number | null; texto: string }): Promise<void>
  apagarPedido(id: string): Promise<void>
  criarEncontro(e: { grupo_id: string; titulo: string; quando: string; onde: string; pessoas: number }): Promise<string>
  mudarPessoas(id: string, pessoas: number): Promise<void>
  apagarEncontro(id: string): Promise<void>
  porPrato(p: { encontro_id: string; nome: string; receita_id: string | null }): Promise<void>
  tirarPrato(id: string): Promise<void>
  levar(id: string, sim: boolean): Promise<void>
  enviar(balde: 'fotos' | 'audios', uri: string): Promise<string>
  url(balde: 'fotos' | 'audios', caminho: string): Promise<string>
  ler(o: { foto: string } | { link: string } | { texto: string; fala?: boolean }): Promise<Lida>
  apagarConta(): Promise<void>
}
