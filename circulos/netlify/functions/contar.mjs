// Recebe da página os toques (abrir o link, tocar numa data, Quero participar, copiar o Pix, ir ao WhatsApp)
import { conta } from "../lib/contagem.mjs";

const cors = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type" };
export default async req => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors });
  if (req.method !== "POST") return new Response("só POST", { status: 405, headers: cors });
  let e = "", v = "";
  try { const j = JSON.parse(await req.text()); e = String(j.e || ""); v = String(j.v || ""); } catch (x) { return new Response("?", { status: 400, headers: cors }); }
  try { const ok = await conta(e, v); return new Response(ok ? "ok" : "evento desconhecido", { status: ok ? 200 : 400, headers: cors }); }
  catch (x) { return new Response("erro", { status: 500, headers: cors }); }
};
export const config = { path: "/api/contar" };
