// Painel só da Vivian: quantas pessoas abriram o link e o que tocaram, dia a dia (hora de Brasília)
import { EVENTOS, dias } from "../lib/contagem.mjs";
import { createHash } from "node:crypto";

const SENHA_HASH = "905da1bf2fd1188234864acfe91fe8acb6c70b510d34e29802c51b7da900038b"; // sha-256 da senha (a senha em si não fica no código)
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const pagina = corpo => new Response(`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Painel · Cerimônia</title>
<style>body{margin:0;background:#140b07;color:#ead9bc;font:15px/1.5 system-ui,sans-serif;padding:20px 16px 40px}h1{font:600 22px Georgia,serif;color:#f0ad5e;margin:0 0 4px}p{color:#b79a74;margin:0 0 18px}
.cx{max-width:720px;margin:0 auto}.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:0 0 22px}.card{background:#1e0f09;border:1px solid rgba(224,180,120,.2);border-radius:12px;padding:12px 14px}
.card b{display:block;font:600 26px Georgia,serif;color:#f0ad5e}.card span{font-size:13px;color:#b79a74}table{width:100%;border-collapse:collapse;font-size:13.5px}th,td{text-align:left;padding:7px 6px;border-bottom:1px solid rgba(224,180,120,.15)}
th{color:#d9772f;font-weight:600;font-size:12px;text-transform:uppercase;letter-spacing:.06em}td.n{text-align:right;font-variant-numeric:tabular-nums}h2{font:600 16px Georgia,serif;color:#f0ad5e;margin:26px 0 8px}
form{display:flex;gap:8px;max-width:320px}input{flex:1;padding:12px;border-radius:10px;border:1px solid rgba(224,180,120,.3);background:#1e0f09;color:#ead9bc;font-size:16px}button{padding:12px 16px;border:0;border-radius:10px;background:#d9772f;color:#160a05;font-weight:600;font-size:15px}</style></head>
<body><div class="cx">${corpo}</div></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

export default async req => {
  const u = new URL(req.url), s = u.searchParams.get("senha") || "";
  if (createHash("sha256").update(s).digest("hex") !== SENHA_HASH)
    return pagina(`<h1>Painel da Cerimônia</h1><p>${s ? "Senha errada. " : ""}Digite a senha para ver os números.</p><form method="get"><input name="senha" type="password" autocomplete="current-password" placeholder="Senha"><button>Ver</button></form>`);
  const ds = await dias(), tot = {}, gente = new Set();
  for (const [, d] of ds) { for (const [k, n] of Object.entries(d.c || {})) tot[k] = (tot[k] || 0) + n; (d.v || []).forEach(v => gente.add(v)); }
  const soma = pre => Object.entries(tot).filter(([k]) => k.startsWith(pre)).reduce((a, [, n]) => a + n, 0);
  const cards = [[gente.size, "Pessoas diferentes"], [tot.abriu || 0, "Vezes que abriram o link"], [soma("data-") + (tot.esgotado || 0), "Toques nas datas"], [soma("participar-"), "Quero participar"], [soma("pix-"), "Copiaram o Pix"], [soma("zap-"), "Foram ao WhatsApp"]];
  const linhas = Object.keys(EVENTOS).filter(k => tot[k]).map(k => `<tr><td>${esc(EVENTOS[k])}</td><td class="n">${tot[k]}</td></tr>`).join("");
  const porDia = ds.slice(0, 90).map(([dia, d]) => { const c = d.c || {}, sd = p => Object.entries(c).filter(([k]) => k.startsWith(p)).reduce((a, [, n]) => a + n, 0);
    return `<tr><td>${dia.split("-").reverse().join("/")}</td><td class="n">${(d.v || []).length}</td><td class="n">${c.abriu || 0}</td><td class="n">${sd("data-") + (c.esgotado || 0)}</td><td class="n">${sd("participar-")}</td><td class="n">${sd("pix-")}</td><td class="n">${sd("zap-")}</td></tr>`; }).join("");
  return pagina(`<h1>Painel da Cerimônia</h1><p>Desde que a contagem começou · hora de Brasília · atualize a página para ver os números novos.</p>
<div class="cards">${cards.map(([n, t]) => `<div class="card"><b>${n}</b><span>${t}</span></div>`).join("")}</div>
<h2>O que mais tocaram</h2><table>${linhas || '<tr><td>Ainda ninguém abriu o link.</td></tr>'}</table>
<h2>Dia a dia</h2><table><tr><th>Dia</th><th class="n">Pessoas</th><th class="n">Abriram</th><th class="n">Datas</th><th class="n">Participar</th><th class="n">Pix</th><th class="n">WhatsApp</th></tr>${porDia}</table>`);
};
export const config = { path: "/painel" };
