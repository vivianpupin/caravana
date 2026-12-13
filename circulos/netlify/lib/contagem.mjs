// Contagem da página da Cerimônia: só números por dia (nada de nome, telefone ou dado pessoal).
// Cada visitante leva um número sorteado no próprio celular, só para contar pessoas diferentes.
import { getStore } from "@netlify/blobs";

export const EVENTOS = {
  abriu: "Abriram o link",
  "data-16-01": "Tocaram no 16/01", "data-20-02": "Tocaram no 20/02", "data-06-03": "Tocaram no 06/03", esgotado: "Tocaram no 20/12 (esgotado)",
  "participar-16-01": "Quero participar · 16/01", "participar-20-02": "Quero participar · 20/02", "participar-06-03": "Quero participar · 06/03",
  "pix-16-01": "Copiaram o Pix · 16/01", "pix-20-02": "Copiaram o Pix · 20/02", "pix-06-03": "Copiaram o Pix · 06/03",
  "zap-16-01": "Foram ao WhatsApp · 16/01", "zap-20-02": "Foram ao WhatsApp · 20/02", "zap-06-03": "Foram ao WhatsApp · 06/03",
};
export const loja = () => globalThis.__lojaTeste || getStore({ name: "circulos-contagem", consistency: "strong" });
export const hojeSP = (agora = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(agora);

export async function conta(evento, visitante, agora = new Date()) {
  if (!EVENTOS[evento]) return false;
  const st = loja(), dia = hojeSP(agora);
  const d = (await st.get(dia, { type: "json" })) || { c: {}, v: [] };
  d.c[evento] = (d.c[evento] || 0) + 1;
  const vid = String(visitante || "").replace(/[^a-z0-9]/gi, "").slice(0, 24);
  if (vid && evento === "abriu" && !d.v.includes(vid) && d.v.length < 20000) d.v.push(vid);
  await st.setJSON(dia, d);
  return true;
}
export async function dias() {
  const st = loja(), { blobs } = await st.list();
  const out = [];
  for (const b of blobs.sort((a, b) => b.key.localeCompare(a.key))) { const d = await st.get(b.key, { type: "json" }); if (d) out.push([b.key, d]); }
  return out;
}
