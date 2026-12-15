/* Cloudflare Worker: guarda o total da vaquinha e entrega ao site.
   GET  /vaquinha  -> JSON público (arrecadado, meta, doacoes, atualizadoEm)
   POST /vaquinha  -> atualiza; exige "Authorization: Bearer <UPDATE_TOKEN>"
   O token fica só como segredo do Worker (wrangler secret put UPDATE_TOKEN). */
const KEY = 'vaquinha';
const VAZIO = { arrecadado: null, meta: null, doacoes: null, atualizadoEm: null, fonte: 'worker' };

function cors(req, env) {
  const origin = req.headers.get('Origin') || '';
  const ok = (env.ALLOWED_ORIGIN || '').split(',').map((s) => s.trim()).filter(Boolean);
  const h = { 'Vary': 'Origin' };
  if (ok.includes(origin)) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'GET, POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Authorization, Content-Type';
    h['Access-Control-Max-Age'] = '600';
  }
  return h;
}
const json = (obj, status, extra) => new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...extra } });

async function igual(a, b) { /* comparação sem vazar tamanho/posição */
  const enc = new TextEncoder(), [x, y] = await Promise.all([a, b].map((s) => crypto.subtle.digest('SHA-256', enc.encode(s))));
  const u = new Uint8Array(x), v = new Uint8Array(y); let d = 0;
  for (let i = 0; i < u.length; i++) d |= u[i] ^ v[i];
  return d === 0;
}
const num = (v, max) => (v === undefined || v === null ? undefined : (typeof v === 'number' && Number.isFinite(v) && v >= 0 && v <= max ? v : NaN));

export default {
  async fetch(req, env) {
    const url = new URL(req.url), c = cors(req, env);
    if (url.pathname !== '/vaquinha') return json({ erro: 'não encontrado' }, 404, c);
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: c });

    if (req.method === 'GET') {
      const atual = await env.VAQUINHA.get(KEY, 'json');
      return json(atual || VAZIO, 200, c);
    }
    if (req.method === 'POST') {
      const auth = req.headers.get('Authorization') || '';
      if (!env.UPDATE_TOKEN || !auth.startsWith('Bearer ') || !(await igual(auth.slice(7), env.UPDATE_TOKEN))) return json({ erro: 'não autorizado' }, 401, c);
      let b; try { b = await req.json(); } catch { return json({ erro: 'JSON inválido' }, 400, c); }
      const arrecadado = num(b.arrecadado, 1e9), meta = num(b.meta, 1e9), doacoes = num(b.doacoes, 1e7);
      if (arrecadado === undefined || [arrecadado, meta, doacoes].some(Number.isNaN)) return json({ erro: 'valores inválidos: arrecadado é obrigatório; use números ≥ 0' }, 400, c);
      const antes = (await env.VAQUINHA.get(KEY, 'json')) || VAZIO;
      const novo = { arrecadado, meta: meta ?? antes.meta, doacoes: doacoes ?? antes.doacoes, atualizadoEm: new Date().toISOString(), fonte: 'worker' };
      await env.VAQUINHA.put(KEY, JSON.stringify(novo));
      return json(novo, 200, c);
    }
    return json({ erro: 'método não permitido' }, 405, c);
  },
};
