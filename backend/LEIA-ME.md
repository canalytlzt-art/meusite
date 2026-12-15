# Backend da vaquinha (Cloudflare Worker)

Guarda o total e entrega ao site. O segredo de atualização fica só no Worker, nunca no site.

## Implantar (na sua conta Cloudflare)
1. `npm i -g wrangler` e `wrangler login` (você entra com a sua conta).
2. Dentro da pasta `backend`: `wrangler kv namespace create VAQUINHA` e cole o `id` mostrado em `wrangler.toml`.
3. Em `wrangler.toml`, troque `ALLOWED_ORIGIN` pelo endereço do seu site.
4. Crie o segredo (uma senha longa e aleatória, guardada só por você): `wrangler secret put UPDATE_TOKEN`
5. `wrangler deploy`. Anote o endereço `https://...workers.dev`.
6. Na raiz do projeto: `$env:VQ_ENDPOINT="https://SEU-WORKER.workers.dev/vaquinha"; node build.js` e publique as páginas.

## Atualizar o valor
```powershell
Invoke-RestMethod -Method Post -Uri "https://SEU-WORKER.workers.dev/vaquinha" -Headers @{Authorization="Bearer SEU_TOKEN"} -ContentType "application/json" -Body '{"arrecadado":150,"meta":1000,"doacoes":6}'
```
No celular, um atalho (iOS Atalhos / Android HTTP Shortcuts) faz o mesmo POST. Se a Abacashi oferecer webhook, ele chama esse mesmo POST.

## Testar sem implantar
`node backend/teste-worker.mjs` (usa um KV de mentira).
