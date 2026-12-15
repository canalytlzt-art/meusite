/* Atualiza data/vaquinha.json com valores CONFERIDOS no painel da vaquinha.
   Uso: node atualizar-vaquinha.js --arrecadado 150 --meta 1000 --doacoes 6 */
const fs = require('fs');
const a = process.argv.slice(2), get = (k) => { const i = a.indexOf('--' + k); return i >= 0 ? Number(a[i + 1]) : undefined; };
const f = 'data/vaquinha.json', cur = JSON.parse(fs.readFileSync(f, 'utf8'));
for (const k of ['arrecadado', 'meta', 'doacoes']) { const v = get(k); if (v !== undefined) { if (!Number.isFinite(v) || v < 0) { console.error('valor inválido em --' + k); process.exit(1); } cur[k] = v; } }
cur.atualizadoEm = new Date().toISOString();
fs.writeFileSync(f, JSON.stringify(cur, null, 2) + '\n');
console.log('atualizado:', cur);
