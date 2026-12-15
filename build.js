/* Gera as páginas estáticas a partir de um layout único. Uso: node build.js */
const fs = require('fs');

/* Quando a vaquinha for validada, coloque o link oficial aqui (nunca invente um). */
/* Endereço do backend (Worker) que entrega o total. Vazio = usa data/vaquinha.json. */
const VQ_ENDPOINT = process.env.VQ_ENDPOINT || '';
const VAQUINHA_URL = 'https://www.abacashi.com/vaquinha/upgradebielbr';

const NAV = [
  ['index.html', 'Resumo', 'agua'],
  ['sobre.html', 'Sobre mim', 'mata'],
  ['portal.html', 'Portal', 'agua'],
  ['redes.html', 'Redes', 'mangue'],
  ['episodio.html', 'Episódio', 'mar'],
  ['wildzone.html', 'WildZone', 'mata'],
  ['apoio.html', 'Vaquinha', 'ambar'],
];

const scene = (inner) => `<div class="scene" aria-hidden="true">${inner}</div>`;
const ferns = '<i class="fern f1"></i><i class="fern f2"></i><i class="fern f3"></i>';

function layout({ file, title, desc, body, home = false }) {
  const nav = NAV.map(([f, t, b]) =>
    `<li><a href="${f}" data-bioma="${b}"${f === file ? ' aria-current="page"' : ''}>${t}</a></li>`).join('\n        ');
  const idx = NAV.findIndex((n) => n[0] === file);
  const prev = idx > 0 ? NAV[idx - 1] : null, next = idx >= 0 && idx < NAV.length - 1 ? NAV[idx + 1] : null;
  const pager = home ? '' : `<nav class="pager wrap" aria-label="Navegar entre áreas">
    <a href="index.html">Voltar ao resumo</a>${next ? `<a href="${next[0]}">Próxima área: ${next[1]}</a>` : ''}
  </nav>`;
  const redirect = home ? `var m={"#sobre":"sobre","#portal":"portal","#placar":"redes","#episodio":"episodio","#wildzone":"wildzone","#apoio":"apoio","#bastidores":"apoio"};if(m[location.hash]){location.replace(m[location.hash]+".html");return}` : '';
  const intro = home ? `if(!red&&!off){c.add("js-fx");if(!seen&&!location.hash){c.add("intro");try{sessionStorage.setItem("bielbr-intro","1")}catch(e){}}}` : `if(!red&&!off)c.add("js-fx");`;
  return `<!doctype html>
<html lang="pt-BR" class="no-js"${home ? ' data-page="home"' : ''}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#070C16">
${VQ_ENDPOINT ? `<meta name="vq-endpoint" content="${VQ_ENDPOINT}">\n` : ''}
<link rel="icon" href="assets/web/emblema.svg" type="image/svg+xml">
${home ? '<link rel="preload" as="image" href="assets/web/spawn.webp" fetchpriority="high">\n' : ''}<link rel="stylesheet" href="css/style.css">
<script>
(function(){var d=document.documentElement,c=d.classList;${redirect}c.remove("no-js");c.add("js");
var red=matchMedia("(prefers-reduced-motion: reduce)").matches,off=false,seen=false;
try{off=localStorage.getItem("bielbr-fx")==="off";seen=!!sessionStorage.getItem("bielbr-intro")}catch(e){}
${intro}})();
</script>
</head>
<body>
<a class="skip" href="#conteudo">Ir para o conteúdo</a>
${home ? '<div class="wave" id="wave" aria-hidden="true"><i class="w3"></i><i class="w2"></i><i class="w1"></i><div class="spray" id="spray"></div></div>\n' : ''}
<header class="top">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="assets/web/emblema.svg" alt="" width="30" height="30">BielBR</a>
    <nav aria-label="Áreas do portal">
      <ul>
        ${nav}
      </ul>
    </nav>
    <button class="fx" id="fx" type="button" aria-pressed="true">Efeitos: ligados</button>
  </div>
</header>

<main id="conteudo">
${body}
</main>
${pager}
<footer><p>BielBR · Gabriel Lorenzetti. Protótipo privado, não publicado.</p></footer>

<script src="js/app.js" defer></script>
<script src="js/vaquinha.js" defer></script>
</body>
</html>
`;
}

const tile = (href, bioma, t, txt, cls = '') => `<a class="tile ${cls}" href="${href}" data-bioma="${bioma}"><h3>${t}</h3><p>${txt}</p><span class="abrir">Abrir</span></a>`;

const pages = {};

/* ---------- Catálogo ---------- */
pages['index.html'] = layout({
  file: 'index.html', home: true,
  title: 'BielBR · Minecraft, treino e comunidade',
  desc: 'Portal do BielBR (Gabriel Lorenzetti): Minecraft, treino e a rede de games WildZone.',
  body: `<section class="hero sec" id="spawn" aria-labelledby="titulo">
  <div class="hero-bg"><img src="assets/web/spawn.webp" alt="" width="1600" height="900" fetchpriority="high" decoding="async"></div>
  <div class="fg" aria-hidden="true"><i class="leaf l1"></i><i class="leaf l2"></i><i class="leaf l3"></i><i class="cube a"></i><i class="cube b"></i><i class="cube c"></i><i class="crystal"></i></div>
  <figure class="eu"><img src="assets/web/retrato-recorte.webp" alt="Retrato de Gabriel Lorenzetti, o BielBR" width="620" height="986" fetchpriority="high" decoding="async" onerror="this.parentNode.hidden=true"><span class="eu-luz" aria-hidden="true"></span></figure>
  <div class="wrap hero-copy">
    <h1 id="titulo" class="t-bielbr" data-t="BielBR">BielBR</h1>
    <p class="lead">Minecraft, treino e a comunidade que a gente constrói junto.</p>
    <p class="rede-chip">Na WildZone: <a href="wildzone.html">Full PvP Aqua</a></p>
    <div class="acoes">
      <a class="btn btn-main" href="https://youtu.be/HGYB3X8IAEQ" target="_blank" rel="noopener">Assistir ao episódio</a>
      <a class="btn btn-line" href="wildzone.html">Entrar na WildZone</a>
    </div>
  </div>
</section>

<section class="faixa" aria-label="Números principais">
  <ul class="wrap faixa-lista">
    <li><span class="fx-n">90</span><span>inscritos no YouTube<small>conferido em 15/12/2026</small></span></li>
    <li><span class="fx-n"><span data-vq="total" class="vq-chip-n">—</span></span><span>na vaquinha<small data-vq-faixa>valor ainda não conectado</small></span></li>
    <li><span class="fx-n ip-n">wildzone.net</span><span>IP da rede WildZone<small>Full PvP Aqua em destaque</small></span></li>
    <li><span class="fx-n">23</span><span>anos, Educação Física<small>Minecraft e treino</small></span></li>
  </ul>
</section>

<section class="resumo-sec sec" id="resumo" aria-labelledby="t-res">
  <div class="wrap">
    <h2 id="t-res" class="rv">Resumo geral</h2>
    <p class="resumo">Tudo do BielBR num lugar só. Cada bloco tem um resumo e leva à página completa da área.</p>
    <div class="bento">
      <article class="card c-sobre" data-bioma="mata">
        <h3><a href="sobre.html">Sobre mim</a></h3>
        <p>Sou o Gabriel Lorenzetti, o BielBR. Tenho 23 anos, sou casado e estudo Educação Física. Ajudo a gerir uma equipe de academia que virou família. Minecraft é meu hobby principal e o treino vem em segundo.</p>
        <a class="mais" href="sobre.html">Ler tudo</a>
      </article>
      <article class="card c-portal" data-bioma="agua">
        <h3><a href="portal.html">Portal de Memórias</a></h3>
        <p>Quatro fotos reais para trocar: retrato, rotina, treino e equipe.</p>
        <a class="mini-fotos" href="portal.html" aria-label="Abrir o Portal de Memórias">
          <img src="assets/web/retrato.webp" alt="Retrato de Gabriel" width="720" height="1280" loading="lazy" decoding="async">
          <img src="assets/web/rotina.webp" alt="Gabriel em um elevador de aço" width="720" height="1280" loading="lazy" decoding="async">
          <img src="assets/web/treino.webp" alt="Dupla de treino num galpão com mural" width="720" height="1280" loading="lazy" decoding="async">
          <img src="assets/web/equipe.webp" alt="Equipe da academia" width="951" height="1280" loading="lazy" decoding="async">
        </a>
        <a class="mais" href="portal.html">Abrir o portal</a>
      </article>
      <article class="card c-redes" data-bioma="mangue">
        <h3><a href="redes.html">Redes</a></h3>
        <ul class="lista-redes">
          <li><strong>YouTube</strong> 90 inscritos <a class="ext" href="https://www.youtube.com/channel/UCZAX7bu0mp73Pd51FLk-CvA" target="_blank" rel="noopener">abrir</a></li>
          <li><strong>Instagram</strong> @gabriellorenzetti <a class="ext" href="https://www.instagram.com/gabriellorenzetti/" target="_blank" rel="noopener">abrir</a></li>
          <li class="pend"><strong>TikTok, Twitch e Instagram Minecraft</strong> link em breve</li>
        </ul>
        <a class="mais" href="redes.html">Ver o placar</a>
      </article>
      <article class="card c-ep" data-bioma="mar">
        <h3><a href="episodio.html">Episódio de Minecraft</a></h3>
        <a class="thumb" href="https://youtu.be/HGYB3X8IAEQ" target="_blank" rel="noopener" aria-label="Assistir ao episódio de Minecraft no YouTube">
          <img src="assets/web/farm.jpg" alt="Miniatura do episódio: personagem de Minecraft diante de uma fazenda automática, com o texto Farm OP" width="1280" height="720" loading="lazy" decoding="async">
          <span class="play" aria-hidden="true"><span>▶</span></span>
        </a>
        <a class="mais" href="episodio.html">Ver a página do episódio</a>
      </article>
      <article class="card c-wild" data-bioma="mata">
        <h3><a href="wildzone.html">WildZone</a></h3>
        <p>A rede de servidores da comunidade. <strong class="dest-nome">Full PvP Aqua</strong> é o servidor em destaque.</p>
        <div class="ip">
          <code id="ip">wildzone.net</code>
          <button class="btn btn-main" id="copiar" type="button"><span class="ico" aria-hidden="true">⧉</span><span id="copiar-txt">Copiar IP</span></button>
        </div>
        <p class="estado-ip" id="estado-ip" role="status" aria-live="polite"></p>
        <a class="mais" href="wildzone.html">Abrir a WildZone</a>
      </article>
      <article class="card c-vq" data-bioma="ambar">
        <h3><a href="apoio.html">Vaquinha</a></h3>
        <p data-vq-vazio>Apoie o criador de conteúdo. O total aparece aqui quando o valor for conectado.</p>
        <div data-vq-corpo hidden>
          <p class="vq-total"><span data-vq="total">—</span></p>
          <div class="vq-barra" role="img" aria-label="Progresso da meta"><i data-vq-barra></i></div>
          <p class="vq-formula"><span data-vq="total">—</span> <i aria-hidden="true">÷</i> <span data-vq="meta">—</span> <i aria-hidden="true">=</i> <strong data-vq="pct">—</strong></p>
        </div>
        <a class="btn btn-main ext" href="${VAQUINHA_URL}" target="_blank" rel="noopener">Apoiar na vaquinha</a>
        <a class="mais" href="apoio.html">Ver detalhes</a>
      </article>
    </div>
  </div>
</section>`,
});

/* ---------- Sobre mim ---------- */
pages['sobre.html'] = layout({
  file: 'sobre.html', title: 'Sobre mim · BielBR', desc: 'Quem é o Gabriel Lorenzetti, o BielBR.',
  body: `<section class="sobre sec solo" id="sobre" aria-labelledby="t-sobre">
  ${scene(ferns + '<i class="vine v1"><b></b></i><i class="vine v2"><b></b></i>')}
  <div class="wrap">
    <div>
      <h1 id="t-sobre" class="t-fog"><span>Sobre mim</span></h1>
      <p>Eu sou o Gabriel Lorenzetti, o BielBR. Tenho 23 anos, sou casado e estudo Educação Física. Participo de comunidades de esporte em SP, já estive em eventos e ajudo a gerir uma equipe de academia que, com o tempo, virou família.</p>
      <p>Games, principalmente Minecraft, são meu hobby principal. O treino vem em segundo. Criei o canal para chegar mais perto de quem joga comigo, mostrar os bastidores e continuar construindo a WildZone, a rede de games da nossa comunidade.</p>
      <ul class="fatos">
        <li><strong>23 anos</strong>casado</li>
        <li><strong>Educação Física</strong>em curso</li>
        <li><strong>Minecraft</strong>hobby principal</li>
        <li><strong>Treino</strong>segundo lugar</li>
      </ul>
      <p class="chama"><a class="btn btn-line" href="portal.html">Ver as fotos no Portal de Memórias</a></p>
    </div>
  </div>
</section>`,
});

/* ---------- Portal de Memórias ---------- */
pages['portal.html'] = layout({
  file: 'portal.html', title: 'Portal de Memórias · BielBR', desc: 'Fotos reais do BielBR: retrato, rotina, treino e equipe.',
  body: `<section class="sobre sec" id="sobre" aria-labelledby="t-portal">
  ${scene(ferns)}
  <div class="wrap">
    <div>
      <h1 id="t-portal" class="t-fog"><span>Portal de Memórias</span></h1>
      <p>Pedaços do caminho até aqui. Escolha uma lembrança e a cena muda de luz. No computador, mexa o mouse sobre a foto para sentir a profundidade; no celular, use os botões.</p>
      <p>As fotos são mostradas inteiras, sem recorte nos rostos.</p>
    </div>
    <div class="portal" id="portal" data-mem="retrato" role="group" aria-label="Portal de Memórias">
      <div class="stage" data-mem="retrato">
        <div class="p-back" aria-hidden="true"><img src="assets/web/spawn.webp" alt="" width="1600" height="900" loading="lazy" decoding="async"></div>
        <div class="p-photo">
          <img class="mem is-on" data-mem="retrato" src="assets/web/retrato.webp" width="720" height="1280" alt="Retrato de Gabriel olhando para a câmera, com piso escuro ao fundo" decoding="async">
          <img class="mem" data-mem="rotina" src="assets/web/rotina.webp" width="720" height="1280" alt="Gabriel olhando para a câmera dentro de um elevador de aço, com uma mochila verde" loading="lazy" decoding="async">
          <img class="mem" data-mem="treino" src="assets/web/treino.webp" width="720" height="1280" alt="Dupla de treino posando lado a lado, de braços levantados, num galpão com mural colorido" loading="lazy" decoding="async">
          <img class="mem" data-mem="equipe" src="assets/web/equipe.webp" width="951" height="1280" alt="Grupo da equipe da academia sorrindo para a foto em um espaço coberto" loading="lazy" decoding="async">
        </div>
        <div class="p-fog" aria-hidden="true"></div>
        <div class="edge-line" aria-hidden="true"></div>
        <div class="p-ripple" aria-hidden="true"><i></i><i></i><i></i></div>
        <div class="p-front" aria-hidden="true"><i class="leaf pl1"></i><i class="leaf pl2"></i><i class="cube a"></i><i class="cube b"></i><i class="cube c"></i><i class="crystal"></i></div>
      </div>
      <p class="legenda" id="legenda" aria-live="polite">Retrato: o rosto por trás do nome BielBR.</p>
      <div class="escolha" role="group" aria-label="Escolher memória">
        <button type="button" data-mem="retrato" data-legenda="Retrato: o rosto por trás do nome BielBR." aria-pressed="true">Retrato</button>
        <button type="button" data-mem="rotina" data-legenda="Rotina: um dia comum, em movimento." aria-pressed="false">Rotina</button>
        <button type="button" data-mem="treino" data-legenda="Treino: o esforço fica melhor em dupla." aria-pressed="false">Treino</button>
        <button type="button" data-mem="equipe" data-legenda="Equipe: a academia que virou família." aria-pressed="false">Equipe</button>
      </div>
    </div>
  </div>
</section>`,
});

/* ---------- Redes ---------- */
pages['redes.html'] = layout({
  file: 'redes.html', title: 'Placar e redes · BielBR', desc: 'Redes do BielBR, cada uma com o seu número.',
  body: `<section class="placar sec solo" id="placar" aria-labelledby="t-placar">
  <div class="wrap">
    <h1 id="t-placar">Placar e redes</h1>
    <p class="nota">Cada rede aparece separada. Os números não são somados entre redes, porque a mesma pessoa pode seguir em mais de uma.</p>
    <div class="redes">
      <i class="telemetria" aria-hidden="true"></i>
      <article class="rede" style="--i:0">
        <i class="ind" aria-hidden="true"></i>
        <h3>YouTube</h3>
        <span class="num">90</span>
        <span>inscritos</span>
        <small>@bielbrmine · valor conferido em 15/12/2026, não é um contador ao vivo.</small>
        <a class="ext" href="https://www.youtube.com/channel/UCZAX7bu0mp73Pd51FLk-CvA" target="_blank" rel="noopener">Abrir o canal</a>
      </article>
      <article class="rede" style="--i:1">
        <i class="ind" aria-hidden="true"></i>
        <h3>Instagram pessoal</h3>
        <span class="estado">Número ainda não conectado</span>
        <small>@gabriellorenzetti</small>
        <a class="ext" href="https://www.instagram.com/gabriellorenzetti/" target="_blank" rel="noopener">Abrir o perfil</a>
      </article>
      <article class="rede pendente" style="--i:2"><i class="ind" aria-hidden="true"></i><h3>TikTok</h3><span class="estado">Link em breve</span><small>Sem perfil confirmado: nenhum link foi inventado.</small></article>
      <article class="rede pendente" style="--i:3"><i class="ind" aria-hidden="true"></i><h3>Twitch</h3><span class="estado">Link em breve</span><small>Sem perfil confirmado: nenhum link foi inventado.</small></article>
      <article class="rede pendente" style="--i:4"><i class="ind" aria-hidden="true"></i><h3>Instagram Minecraft</h3><span class="estado">Link em breve</span><small>Sem perfil confirmado: nenhum link foi inventado.</small></article>
    </div>
    <p class="total"><strong>Total parcial: 90.</strong> Só o YouTube está com número conferido; as outras redes ainda não entram na soma.</p>
  </div>
</section>`,
});

/* ---------- Episódio ---------- */
pages['episodio.html'] = layout({
  file: 'episodio.html', title: 'Episódio de Minecraft · BielBR', desc: 'Episódio de Minecraft do canal BielBR.',
  body: `<section class="episodio sec solo" id="episodio" aria-labelledby="t-ep">
  ${scene('<i class="fish p1"></i><i class="fish p2"></i><i class="fish p3"></i><i class="fish p4"></i><i class="fish p5"></i>')}
  <div class="wrap">
    <a class="thumb" href="https://youtu.be/HGYB3X8IAEQ" target="_blank" rel="noopener" aria-label="Assistir ao episódio de Minecraft no YouTube">
      <img src="assets/web/farm.jpg" alt="Miniatura do episódio: personagem de Minecraft de moletom vermelho diante de uma fazenda automática, com o texto Farm OP" width="1280" height="720" decoding="async">
      <span class="play" aria-hidden="true"><span>▶</span></span>
    </a>
    <div>
      <h1 id="t-ep">Episódio de Minecraft</h1>
      <p>O episódio do canal está no YouTube. O vídeo abre em uma nova aba.</p>
      <a class="btn btn-main yt" href="https://youtu.be/HGYB3X8IAEQ" target="_blank" rel="noopener"><span>Assistir no YouTube</span></a>
    </div>
  </div>
</section>`,
});

/* ---------- WildZone ---------- */
pages['wildzone.html'] = layout({
  file: 'wildzone.html', title: 'WildZone · BielBR', desc: 'WildZone: a rede de servidores da comunidade, com o Full PvP Aqua em destaque.',
  body: `<section class="wild sec solo" id="wildzone" aria-labelledby="t-wild">
  ${scene('<i class="root r1"></i><i class="root r2"></i><i class="root r3"></i><i class="moss"></i><i class="spore s1"></i><i class="spore s2"></i><i class="spore s3"></i><i class="spore s4"></i><i class="spore s5"></i>')}
  <div class="wrap">
    <div class="wild-main">
      <h1 id="t-wild" class="t-plate"><span>WildZone</span></h1>
      <p>A rede de servidores da nossa comunidade.</p>
      <div class="ip">
        <code id="ip">wildzone.net</code>
        <button class="btn btn-main" id="copiar" type="button"><span class="ico" aria-hidden="true">⧉</span><span id="copiar-txt">Copiar IP</span></button>
      </div>
      <p class="estado-ip" id="estado-ip" role="status" aria-live="polite"></p>
    </div>
    <div class="wild-side">
      <article class="destaque">
        <h2>Full PvP Aqua</h2>
        <p>O servidor em destaque da rede. Entre pelo IP ao lado ou pelo site da WildZone.</p>
      </article>
      <a class="btn btn-line portal-wz ext" href="https://wildzone.net/" target="_blank" rel="noopener">Visitar o site da WildZone</a>
    </div>
  </div>
</section>`,
});

/* ---------- Vaquinha (apoio ao criador) ---------- */
pages['apoio.html'] = layout({
  file: 'apoio.html', title: 'Vaquinha · BielBR', desc: 'Apoie o criador de conteúdo BielBR.',
  body: `<section class="apoio sec solo" id="apoio" aria-labelledby="t-apoio">
  ${scene(ferns + '<i class="fly y1"></i><i class="fly y2"></i><i class="fly y3"></i><i class="fly y4"></i><i class="fly y5"></i><i class="fly y6"></i>')}
  <div class="wrap">
    <h1 id="t-apoio">Vaquinha</h1>
    <p>Apoie o criador de conteúdo e ajude o BielBR a continuar fazendo vídeos e construindo a comunidade.</p>
    ${VAQUINHA_URL
      ? `<a class="btn btn-main ext" href="${VAQUINHA_URL}" target="_blank" rel="noopener">Apoiar na vaquinha</a>`
      : `<div class="caixa"><strong>Link em breve</strong><p>A vaquinha ainda não foi validada.</p></div>`}
    <section class="vq" id="vq" aria-labelledby="vq-t">
      <h2 id="vq-t">Placar da vaquinha</h2>
      <p class="vq-vazio" data-vq-vazio>Valor ainda não conectado. O total aparece aqui assim que o painel da vaquinha for ligado ao site.</p>
      <div class="vq-corpo" data-vq-corpo hidden>
        <p class="vq-total"><span data-vq="total">—</span></p>
        <div class="vq-barra" role="img" aria-label="Progresso da meta"><i data-vq-barra></i></div>
        <p class="vq-formula"><span data-vq="total">—</span> <i aria-hidden="true">÷</i> <span data-vq="meta">—</span> <i aria-hidden="true">=</i> <strong data-vq="pct">—</strong></p>
        <p class="vq-formula"><span data-vq="meta">—</span> <i aria-hidden="true">−</i> <span data-vq="total">—</span> <i aria-hidden="true">=</i> faltam <strong data-vq="falta">—</strong></p>
        <p class="vq-sub"><span data-vq="doacoes">—</span> doações · <span data-vq-quando>sem data</span></p>
      </div>
      <p class="vq-nota">O valor é conferido no painel da vaquinha e atualizado aqui; não é um contador ao vivo da Abacashi. Quando entra uma doação nova, o site inteiro comemora.</p>
      ${'' /* botão de simulação injetado pelo JS só com ?demo=1 */}
    </section>
  </div>
</section>`,
});

for (const [f, html] of Object.entries(pages)) fs.writeFileSync(f, html);
console.log('geradas:', Object.keys(pages).join(', '));
