// Monta o livro da família em HTML, pronto para virar PDF
import { de, duracao, escreverIngrediente, ingredientes, pessoa } from '../dados/contas'
import type { Estado, Receita } from '../dados/tipos'
import { pratos, type Arte } from './desenhos'
import { fundos } from './tema'

const h = (t: string) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
export const livroEmHtml = (e: Estado, rs: Receita[], o: { titulo: string; cor: string; fotos: Record<string, string>; fontes?: string }) => {
  const arte = (a: string) => `<svg viewBox="0 0 200 200">${pratos[a as Arte] ?? pratos.panela}</svg>`, capa = rs[0]?.arte ?? 'bolo'
  const pag = (r: Receita, i: number) => `<section class="rec"><header><div class="arte" style="background:${fundos[r.cor] ?? fundos.rosa}">${o.fotos[r.id] ? `<img src="${h(o.fotos[r.id])}">` : arte(r.arte)}</div><div><h2>${h(r.titulo)}</h2><p class="de">De ${h(de(e, r))}<br>Rende ${r.rendimento} ${h(r.unidade)}${r.minutos ? `, ${duracao(r.minutos)}` : ''}</p></div><b class="num">${i + 1}</b></header>
<div class="cols"><div class="ing"><h3>Ingredientes</h3><ul>${ingredientes(e, r).map(x => `<li>${x.n ? h(escreverIngrediente(x)) : 'Ingrediente secreto da família'}</li>`).join('')}</ul></div><div class="faz"><h3>Modo de fazer</h3><ol>${r.passos.map(p => `<li>${p.titulo ? `<b>${h(p.titulo)}.</b> ` : ''}${h(p.texto)}</li>`).join('')}</ol></div></div>
${r.dica ? `<p class="dica">${h(r.dica)}<span>${h(pessoa(e, r.dono).nome)}</span></p>` : ''}</section>`
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><style>${o.fontes ?? ''}
@page{size:A5;margin:0}*{box-sizing:border-box}body{margin:0;font-family:Figtree,system-ui,sans-serif;color:#1B1A2E;font-size:11pt;line-height:1.45;-webkit-print-color-adjust:exact;print-color-adjust:exact}
h1,h2{font-family:Caprasimo,Georgia,serif;font-weight:400;line-height:1.08;margin:0}h3{font-size:12pt;margin:0 0 4pt}
.capa{height:209mm;background-color:${o.cor};background-image:linear-gradient(90deg,rgba(255,255,255,.2) 50%,transparent 50%),linear-gradient(rgba(255,255,255,.2) 50%,transparent 50%);background-size:24mm 24mm;padding:22mm 16mm;text-align:center;page-break-after:always;break-after:page;overflow:hidden}
.capa h1{background:#fff;border-radius:5mm;padding:9mm 6mm;font-size:32pt}.capa svg{width:96mm;height:96mm;margin-top:10mm}
.indice{padding:18mm 15mm;page-break-after:always;break-after:page}.indice h2{font-size:26pt;margin-bottom:8mm}.indice p{display:flex;justify-content:space-between;gap:6mm;border-bottom:1px solid #E3E2EC;margin:0;padding:2.4mm 0;break-inside:avoid}
.rec{padding:13mm 14mm 12mm;page-break-after:always;break-after:page}.rec:last-child{page-break-after:auto;break-after:auto}.rec header{display:flex;gap:6mm;align-items:center;margin-bottom:6mm}.arte{width:40mm;height:40mm;flex:none;border-radius:6mm;overflow:hidden}.arte svg,.arte img{width:100%;height:100%;object-fit:cover}
.rec h2{font-size:23pt}.de{margin:2mm 0 0;color:#5A5970}.cols{display:flex;gap:7mm}.ing{width:42%}.faz{flex:1}ul,ol{margin:0;padding-left:5mm}li{margin-bottom:1.6mm;break-inside:avoid}
.dica{background:#FFCF40;border-radius:4mm;padding:4mm 5mm;font-family:Kalam,cursive;font-size:12pt;margin:5mm 0 0;break-inside:avoid}.dica span{display:block;font-family:Figtree,sans-serif;font-weight:700;font-size:9pt}.num{margin-left:auto;align-self:flex-start;color:#5A5970}
</style></head><body><section class="capa"><h1>${h(o.titulo)}</h1>${arte(capa)}</section><section class="indice"><h2>Nesta casa se come</h2>${rs.map((r, i) => `<p><span>${h(r.titulo)}, de ${h(de(e, r))}</span><b>${i + 1}</b></p>`).join('')}</section>${rs.map(pag).join('')}</body></html>`
}
