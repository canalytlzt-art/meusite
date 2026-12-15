/* Vaquinha: placar animado + efeito de doação no site todo.
   Fonte dos dados: data/vaquinha.json (valores conferidos no painel). Nada é inventado:
   sem dados, o placar mostra "valor ainda não conectado". */
(function () {
  'use strict';
  var root = document.documentElement;
  var red = window.matchMedia('(prefers-reduced-motion: reduce)');
  var POLL_MS = 20000, TWEEN_MS = 1000;
  var brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  var DEMO = /[?&]demo=1/.test(location.search) && !!document.getElementById('vq');
  var meta = document.querySelector('meta[name="vq-endpoint"]');
  var ENDPOINT = meta && /^https:\/\//.test(meta.content) || meta && /^http:\/\/127\.0\.0\.1/.test(meta.content) ? meta.content : 'data/vaquinha.json';
  var els = {};
  [].forEach.call(document.querySelectorAll('[data-vq]'), function (e) { (els[e.dataset.vq] = els[e.dataset.vq] || []).push(e); });
  var shown = { total: 0, meta: 0, pct: 0, falta: 0, doacoes: 0 };
  var cur = null; /* último dado válido */

  function fxOn() { return root.dataset.fx !== 'off' && !red.matches; }
  function fmt(k, v) {
    if (k === 'pct') return Math.round(v) + '%';
    if (k === 'doacoes') return String(Math.round(v));
    return brl.format(v);
  }
  function paint(k, v) { (els[k] || []).forEach(function (e) { e.textContent = fmt(k, v); }); }

  /* números "rolam" até o valor novo (fórmulas animadas) */
  var raf = 0;
  function tweenTo(target, animate) {
    cancelAnimationFrame(raf);
    var from = {}, keys = Object.keys(target);
    keys.forEach(function (k) { from[k] = shown[k]; });
    if (!animate || !fxOn()) { keys.forEach(function (k) { shown[k] = target[k]; paint(k, target[k]); }); return; }
    var t0 = performance.now();
    (function step(t) {
      var p = Math.min(1, (t - t0) / TWEEN_MS), e = 1 - Math.pow(1 - p, 3);
      keys.forEach(function (k) { shown[k] = from[k] + (target[k] - from[k]) * e; paint(k, shown[k]); });
      if (p < 1) raf = requestAnimationFrame(step);
    })(t0);
  }

  function setVisible(has) {
    [].forEach.call(document.querySelectorAll('[data-vq-vazio]'), function (e) { e.hidden = has; });
    [].forEach.call(document.querySelectorAll('[data-vq-corpo]'), function (e) { e.hidden = !has; });
    [].forEach.call(document.querySelectorAll('[data-vq-chip]'), function (e) { e.hidden = !has; });
  }

  function valid(d) {
    if (!d) return null;
    var total = Number(d.arrecadado), meta = Number(d.meta);
    if (d.arrecadado === null || !isFinite(total) || total < 0) return null;
    return { total: total, meta: isFinite(meta) && meta > 0 ? meta : null, doacoes: isFinite(Number(d.doacoes)) && d.doacoes !== null ? Number(d.doacoes) : null, em: d.atualizadoEm || null };
  }

  function render(d, animate) {
    var pct = d.meta ? (d.total / d.meta) * 100 : 0;
    setVisible(true);
    tweenTo({ total: d.total, meta: d.meta || 0, pct: pct, falta: d.meta ? Math.max(0, d.meta - d.total) : 0, doacoes: d.doacoes || 0 }, animate);
    var bar = document.querySelector('[data-vq-barra]');
    if (bar) bar.style.width = Math.min(100, pct).toFixed(1) + '%';
    [].forEach.call(document.querySelectorAll('[data-vq-faixa]'), function (e) { e.textContent = d.meta ? 'meta de ' + brl.format(d.meta) : 'arrecadado até agora'; });
    var q = document.querySelector('[data-vq-quando]');
    if (q) {
      var dt = d.em ? new Date(d.em) : null;
      q.textContent = dt && !isNaN(dt) ? 'conferido em ' + dt.toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'sem data de conferência';
    }
  }

  /* ---- efeito no site todo quando entra doação ---- */
  var toast;
  function say(msg) {
    if (!toast) { toast = document.createElement('div'); toast.id = 'vq-toast'; toast.setAttribute('role', 'status'); toast.setAttribute('aria-live', 'polite'); document.body.appendChild(toast); }
    toast.textContent = msg; toast.classList.add('on');
    clearTimeout(say.t); say.t = setTimeout(function () { toast.classList.remove('on'); }, 5200);
  }
  function celebrate(delta) {
    say('Nova doação na vaquinha: ' + brl.format(delta) + '. Obrigado pelo apoio!');
    if (!fxOn()) return; /* movimento reduzido ou efeitos desligados: só o aviso em texto */
    var o = document.createElement('div');
    o.className = 'dc'; o.setAttribute('aria-hidden', 'true');
    var h = '<i class="flash"></i><i class="ring"></i><i class="ring r2"></i><i class="ring r3"></i>', cores = ['#FFC77D', '#43E8EF', '#AB92FF', '#65D477'];
    for (var i = 0; i < 26; i++) {
      h += '<b style="left:' + (Math.random() * 100).toFixed(1) + '%;--d:' + (Math.random() * .8).toFixed(2) + 's;--s:' + (8 + Math.random() * 10).toFixed(0) + 'px;--c:' + cores[i % 4] + ';--r:' + ((Math.random() - .5) * 360).toFixed(0) + 'deg"></b>';
    }
    o.innerHTML = h; document.body.appendChild(o);
    root.classList.add('doacao');
    setTimeout(function () { o.remove(); root.classList.remove('doacao'); }, 3200);
  }

  function apply(raw, opts) {
    opts = opts || {};
    var d = valid(raw);
    if (!d) { cur = null; setVisible(false); return; }
    var last = cur ? cur.total : null;
    if (last === null && !opts.demo) { try { var s = localStorage.getItem('bielbr-vq-last'); last = s === null ? null : Number(s); } catch (e) {} }
    render(d, cur !== null || opts.animateFirst);
    if (last !== null && d.total > last) celebrate(d.total - last);
    cur = d;
    if (!opts.demo) { try { localStorage.setItem('bielbr-vq-last', String(d.total)); } catch (e) {} }
  }

  function load() {
    if (document.hidden || DEMO) return;
    fetch(ENDPOINT + (ENDPOINT.indexOf('?') < 0 ? '?' : '&') + 't=' + Date.now(), { cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (d) { apply(d, { animateFirst: true }); })
      .catch(function () { if (!cur) setVisible(false); /* mantém o último valor conhecido na tela */ });
  }
  load();
  setInterval(load, POLL_MS);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) load(); });

  /* ---- ?demo=1 na página da vaquinha: simula doações SÓ no seu navegador ---- */
  if (DEMO) {
    var box = document.getElementById('vq');
    var p = document.createElement('p'); p.className = 'vq-demo';
    p.innerHTML = '<strong>Modo simulação.</strong> Estes valores são de teste, não são doações reais e não são salvos. ';
    var b = document.createElement('button'); b.type = 'button'; b.className = 'btn btn-line'; b.textContent = 'Simular doação de R$ 25,00';
    var sim = { arrecadado: 0, meta: 1000, doacoes: 0, atualizadoEm: new Date().toISOString() };
    function simular() { apply(sim, { demo: true }); var q = document.querySelector('[data-vq-quando]'); if (q) q.textContent = 'simulação de teste'; }
    simular();
    b.addEventListener('click', function () { sim.arrecadado += 25; sim.doacoes += 1; simular(); });
    p.appendChild(b); box.insertBefore(p, box.querySelector('.vq-nota'));
  }
})();
