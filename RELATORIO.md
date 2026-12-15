# BielBR · Aqua Grid — protótipo do zero (prévia local privada)

Não é uma evolução do portal existente: o checkout não estava disponível. Nada foi publicado, enviado ou alterado fora desta pasta.

## Como rodar
Qualquer servidor estático na raiz serve (o vídeo precisa de HTTP, não de `file://`). Exemplo com Node:
`node servidor.js . 5173` e abrir http://127.0.0.1:5173/ (ou `npx serve .`).
Para reverter: apague esta pasta. Não há Git, banco nem infraestrutura envolvidos.

## Arquivos
- `index.html`, `css/style.css`, `js/app.js`: tudo o que é código (HTML/CSS/JS puros, sem dependências, sem bundler).
- `assets/web/`: mídia otimizada do pacote. `assets/originais/` **não foi copiado** (fica fora do deploy).
- `.claude/skills/`: as duas skills instaladas na etapa anterior.

## Arquitetura (planos)
1. **Fundo**: `spawn.webp` escurecido, com tom por memória; desloca 4 px.
2. **Foto**: foto real inteira (sem WebGL, sem deformar), máscara só nas bordas (corte voxel nos cantos + fade vertical/horizontal), perspectiva CSS com inclinação até 5° e 7 px.
3. **Primeiro plano**: cubos e cristal só nos cantos, 12 px; some na foto de equipe.
Mouse move os planos a velocidades diferentes (4/7/12 px); toque não depende de hover; efeitos pausam fora da tela e com a aba oculta.

**Three.js não foi adotado.** O pacote npm (r187) tem ~2 MB sem minificar, sem ganho visível sobre planos CSS 3D para fotos planas, e o prompt exige justificar a dependência. A skill `threejs-animation` não foi exercida nesta sessão (ela só passa a valer depois de reabrir a sessão). O teste com Three.js segue possível como camada extra, com este CSS como fallback.

## Critérios
| Critério | Resultado | Prova |
|---|---|---|
| Âncoras Spawn, Sobre, Portal, Redes, Episódio, WildZone, Apoio, Bastidores existem | PASSOU | checagem por JS (8/8 ids) |
| Troca de memória: botão, `aria-pressed`, foto, legenda, 4 memórias | PASSOU | JS + capturas de Retrato, Rotina, Treino, Equipe (desktop) |
| Rostos íntegros e sem deformação (retrato, rotina, treino, equipe inteira) | PASSOU | captura visual; imagens com `object-fit`, sem escala não uniforme |
| Planos respondem a velocidades diferentes | PASSOU | transformações medidas 4:7:12; inclinação ≈4,4° perto do canto |
| Efeitos ligar/desligar | PASSOU | `data-fx` e `aria-pressed` conferidos |
| Sem JS: fotos, bio, botões de link continuam | PASSOU | simulado com classe `no-js` (4 fotos visíveis); não testado com JS realmente desativado |
| Sem 3D/WebGL | PASSOU | não existe WebGL no protótipo |
| Sem overflow horizontal em 360, 390, 768, 1440, 1920 | PASSOU | `scrollWidth` ≤ largura |
| Mobile 390×844: hero e portal legíveis | PASSOU | capturas; um cubo cobria o botão e foi corrigido |
| Vídeo sem autoplay, controles nativos, `preload=none`, capa | PASSOU | atributos conferidos |
| Reprodução real do vídeo e mensagem de erro de mídia | NÃO TESTADO | só o código existe |
| Copiar IP | PARCIAL | caminho de contingência (IP selecionado + aviso) PASSOU; escrita real na área de transferência NÃO TESTADA (exige gesto real do usuário) |
| Links YouTube, episódio, Instagram, WildZone corretos | PASSOU | URLs conferidas; abertura real NÃO TESTADA |
| Sem Pix inventado; redes sem perfil mostram "ainda não confirmado" | PASSOU | texto conferido |
| Métricas: 90 YouTube marcado como valor de 15/12/2026, total parcial | PASSOU | leitura do HTML |
| Teclado completo, foco visível | NÃO TESTADO | foco visível definido no CSS; navegação por Tab não percorrida |
| Contraste AA sobre fotos/cenário | NÃO TESTADO | só os pares do pacote (texto/painel etc.) |
| `prefers-reduced-motion` | NÃO TESTADO | regra no CSS; sem emulação |
| Playwright, Chrome + outro motor, 5 tamanhos de ponta a ponta | NÃO TESTADO | usei o navegador embutido do app (um motor); Playwright não está instalado |
| LCP, INP, CLS | NÃO TESTADO | sem medição de laboratório |
| Variantes de tamanho de imagem (srcset) | FALHOU | só existe uma resolução por foto no pacote; sem ferramenta de conversão WebP aqui |
| Hero antes/depois (linha de base) | NÃO APLICÁVEL | não havia portal para comparar |

## Pendências
- Checkout real do portal, se a evolução (e não protótipo) ainda for desejada.
- Perfis de TikTok, Twitch e Instagram Minecraft; campanha de apoio validada.
- Contadores automáticos: exigem IDs, autorização das APIs oficiais e backend; nada foi implementado.
- Capturas de tela não foram salvas em arquivo (só vistas na sessão).
- Validar com o Gabriel o uso das fotos e a audiência antes de qualquer publicação; a página tem `noindex`.

---

# Etapa 2: animações WildZone (CSS/JS puros, sem Three.js)

Three.js ficou de fora: as fotos são planos 2D e a profundidade já vem dos três planos CSS; o pacote npm (~2 MB) não se justifica. Sem WebGL não há o que falhar.

| Critério | Resultado | Prova |
|---|---|---|
| Onda de entrada em 3 momentos, ≤1,2 s, não bloqueia cliques | PASSOU (visual) | 2 quadros capturados durante a entrada (título atrás da espuma, água sobre o botão, CTA visível); `pointer-events:none`; remove-se em 1,3 s |
| Executa 1x por sessão | PASSOU | flag em `sessionStorage` conferida |
| Link direto com âncora não toca a abertura | PASSOU | sem classe `intro`, sem flag |
| Títulos por seção (brilho, névoa, telemetria, placa de pedra, reflexo) | PASSOU (parcial visual) | Redes, WildZone e Bastidores vistos em captura; névoa de "Sobre mim" e brilho do título não vistos em quadro |
| Redes: indicadores acendem, sem contagens animadas | PASSOU | captura; o 90 é texto fixo |
| WildZone com Full PvP Aqua em destaque, sem dados inventados | PASSOU | leitura do HTML; IP e destinos inalterados |
| Menu: prévia hover/foco 200 ms, seção ativa, onda curta | PASSOU | `aria-current` e classe de onda conferidos |
| Link interno: onda no botão, navega na hora, título realçado 1x, Voltar funciona | PASSOU | JS: hash, `.rp`, `.hl` removida, `history.back()` |
| Links externos mantêm `noopener`, sem tela intermediária | PASSOU | atributos conferidos; feedback por CSS em hover/foco/pressionar (visual NÃO TESTADO) |
| "Link em breve" sem link inventado | PASSOU | texto no HTML |
| Copiar IP acende só após copiar | PASSOU (lógica) | confirmação só no `then`; cópia real NÃO TESTADA neste ambiente |
| Galeria: ondulação ao trocar, folhagem só nas bordas, equipe sem camada frontal | PASSOU | capturas mobile (retrato, equipe) |
| Efeitos desligados | PASSOU | 0 animações rodando |
| `prefers-reduced-motion` | NÃO TESTADO | regra CSS + `js-fx` não é ativado; sem emulação aqui |
| Cenas pausam fora da tela / aba oculta | NÃO TESTADO em medição | `animation-play-state` por `.vis`; rAF pausa com `document.hidden` |
| Mobile 390 sem overflow | PASSOU | scrollWidth = 390 |
| Teclado e toque reais em todos os itens | NÃO TESTADO | só cliques por script |
| Clipe de vídeo da entrada e da navegação | NÃO ENTREGUE | sem gravador de vídeo disponível; só quadros |
| Capturas salvas em arquivo | NÃO ENTREGUE | vistas na sessão |

## Git
Repositório: https://github.com/canalytlzt-art/meusite (**público**). Por isso fotos reais, capa/vídeo e `assets/originais/` ficam no `.gitignore`; o repositório tem só código e arte de cenário. Skills de terceiros também ficam só local.

---

# Etapa 3: reorganização em páginas
- `index.html` = catálogo com resumo geral e 6 áreas; cada área tem página própria: `sobre`, `portal`, `redes`, `episodio`, `wildzone`, `apoio` (vaquinha).
- Bastidores foi removido do catálogo, do menu e das páginas (a mídia continua em `assets/web`, sem uso).
- Vaquinha: sem link validado, mostra "Link em breve". Quando houver, preencher `VAQUINHA_URL` em `build.js` e rodar `node build.js`. Nenhuma chave de pagamento inventada.
- Páginas são geradas por `build.js`. Links antigos `index.html#wildzone` etc. redirecionam para as novas páginas.
- Testado: 7 páginas respondem 200, 1 h1 por página, item atual do menu correto, sem imagens quebradas nem overflow (1200 px), troca das 4 fotos e paralaxe na página do portal, redirecionamento de âncora. Não testado: celular nas novas páginas, teclado, reduced-motion.
- Fotos reais: o repositório é público; o commit com as fotos está só local, no branch `fotos-privadas`.

---

# Etapa 4: vaquinha (Abacashi), placar animado e efeito de doação
- Link oficial: https://www.abacashi.com/vaquinha/upgradebielbr (botão "Apoiar na vaquinha", `noopener`).
- Placar em `apoio.html`: total, barra e duas fórmulas (`total ÷ meta = %` e `meta − total = faltam`) que rolam até o valor novo. Total também aparece no tile da vaquinha no catálogo quando houver dado.
- Fonte dos dados: `data/vaquinha.json`, atualizado com `node atualizar-vaquinha.js --arrecadado N --meta N --doacoes N` (só valores conferidos no painel). Sem dados: "Valor ainda não conectado". Nenhum número inventado.
- O navegador consulta o arquivo a cada 20 s (pausa com a aba oculta). Se o total subir, **qualquer página** mostra o efeito (flash, anéis, moedas voxel, brilho no cabeçalho) e um aviso em texto. Com efeitos desligados ou movimento reduzido, só o aviso em texto.
- **Não é tempo real da Abacashi.** Ler a página da Abacashi por scraping não é permitido pelas regras do projeto nem pelo navegador (CORS). Tempo real exige API/webhook da Abacashi + um backend pequeno com segredo guardado fora do site.
- Testes: estado sem dados PASSOU; simulação `apoio.html?demo=1` PASSOU (contagem rolando, anéis, aviso); doação detectada ao abrir outra página (R$ 100→150) PASSOU; detecção por consulta periódica com a página aberta (150→200) PASSOU; limpeza do efeito em ~3 s PASSOU. NÃO TESTADO: reduced-motion real, celular, leitor de tela, link da Abacashi aberto de fato.

---

# Etapa 5: Resumo como página principal
- `index.html` virou **Resumo**: abertura, faixa com 4 números (YouTube 90 conferido em 15/12/2026, vaquinha, IP da WildZone, perfil) e blocos de Sobre mim, Portal (4 miniaturas), Redes, Episódio, WildZone (com Copiar IP) e Vaquinha (total, barra e fórmula quando houver dado). Cada bloco leva à página completa.
- O menu do topo é o catálogo de áreas, com ponto colorido por bioma e a página atual marcada.
- Testado: desktop 1280 e celular 390 sem overflow; miniaturas corrigidas (altura do HTML vencia o `aspect-ratio`). NÃO TESTADO: teclado, reduced-motion, Copiar IP real na página inicial.

---

# Etapa 6: retrato recortado na abertura
- `assets/web/retrato-recorte.webp` (620×986, ~88 KB) gerado **localmente** a partir de `retrato.webp`, sem serviço externo: máscara por cor (pele/cabelo quentes contra piso neutro), maior componente, fechamento de buracos (fones, barba), borda suave e fade na base. Rosto, cabelo e orelhas não foram alterados; a camisa preta saiu junto com o fundo.
- Na abertura: o recorte fica no lugar do portal, com luz ciano/violeta aplicada só sobre o corpo (usa o próprio recorte como máscara), brilho de borda, névoa na base e paralaxe de 7 px. No celular fica centralizado acima do nome. Se a imagem faltar (ex.: GitHub público), o bloco se esconde sozinho.
- Testado: desktop 1440 e celular 390 (visual). NÃO TESTADO: reduced-motion, abertura em onda com o recorte (só 1 captura), bordas do cabelo em zoom alto.
- O recorte está no `.gitignore` (é foto real).
