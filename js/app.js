/* BielBR · Aqua Grid. Melhoria progressiva: o HTML/CSS já funciona sem este arquivo. */
(function () {
  'use strict';
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var fxBtn = document.getElementById('fx');
  var stored = null;
  try { stored = localStorage.getItem('bielbr-fx'); } catch (e) {}
  var fx = !reduce.matches && stored !== 'off';

  function setFx(on, save) {
    fx = on && !reduce.matches;
    root.dataset.fx = fx ? 'on' : 'off';
    root.classList.toggle('js-fx', fx);
    if (!fx) { root.classList.remove('intro'); resetPointer(); }
    fxBtn.setAttribute('aria-pressed', String(fx));
    if (reduce.matches) { fxBtn.disabled = true; fxBtn.textContent = 'Efeitos: reduzidos pelo sistema'; }
    else fxBtn.textContent = fx ? 'Efeitos: ligados' : 'Efeitos: desligados';
    if (save) { try { localStorage.setItem('bielbr-fx', fx ? 'on' : 'off'); } catch (e) {} }
  }
  fxBtn.addEventListener('click', function () { setFx(!fx, true); });

  /* ---- 1. Entrada: onda (uma vez por sessão; a decisão foi tomada no <head>) ---- */
  if (root.classList.contains('intro')) {
    var spray = document.getElementById('spray');
    var html = '';
    for (var i = 0; i < 22; i++) {
      var g = i % 3 === 0;
      html += '<i class="' + (g ? 'gota' : '') + '" style="--x:' + (Math.random() * 70 + 4).toFixed(0) + '%;--y:' +
        (Math.random() * 34 + 4).toFixed(0) + '%;--s:' + (g ? 7 : 8 + Math.random() * 12).toFixed(0) + 'px;--d:' +
        (Math.random() * .25).toFixed(2) + 's;--dx:' + ((Math.random() - .3) * 60).toFixed(0) + 'px"></i>';
    }
    spray.innerHTML = html;
    setTimeout(function () { root.classList.remove('intro'); }, 1300);
  }

  /* ---- paralaxe por ponteiro (só mouse; toque não usa) ---- */
  var targets = [document.getElementById('spawn'), document.getElementById('portal')];
  var cur = { x: 0, y: 0 }, goal = { x: 0, y: 0 }, raf = 0, visible = new Set();
  function apply() {
    cur.x += (goal.x - cur.x) * 0.12;
    cur.y += (goal.y - cur.y) * 0.12;
    targets.forEach(function (el) {
      el.style.setProperty('--mx', cur.x.toFixed(3));
      el.style.setProperty('--my', cur.y.toFixed(3));
    });
    var settled = Math.abs(goal.x - cur.x) < 0.002 && Math.abs(goal.y - cur.y) < 0.002;
    raf = (settled || document.hidden || !visible.size) ? 0 : requestAnimationFrame(apply);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(apply); }
  function resetPointer() { goal.x = goal.y = cur.x = cur.y = 0; targets.forEach(function (el) { el.style.removeProperty('--mx'); el.style.removeProperty('--my'); }); }
  targets.forEach(function (el) {
    el.addEventListener('pointermove', function (e) {
      if (!fx || e.pointerType !== 'mouse') return;
      var r = el.getBoundingClientRect();
      goal.x = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      goal.y = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      kick();
    });
    el.addEventListener('pointerleave', function () { goal.x = goal.y = 0; kick(); });
  });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) kick(); });

  /* ---- seções: cena entra na 1ª vez que aparece; pausa fora da tela ---- */
  var secs = [].slice.call(document.querySelectorAll('.sec'));
  var navLinks = [].slice.call(document.querySelectorAll('.top nav a'));
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('vis', e.isIntersecting);
        if (e.isIntersecting) e.target.classList.add('in');
        var p = e.target.id === 'sobre' ? document.getElementById('portal') : null;
        if (p) { e.isIntersecting ? visible.add(p) : visible.delete(p); }
        if (e.target.id === 'spawn') { e.isIntersecting ? visible.add(e.target) : visible.delete(e.target); }
      });
      if (!visible.size) { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.2 });
    secs.forEach(function (s) { seen.observe(s); });

    var activeId = null;
    var act = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { act.observe(s); });
  } else {
    secs.forEach(function (s) { s.classList.add('in', 'vis'); });
    visible.add(targets[0]); visible.add(targets[1]);
  }

  function setActive(id) {
    var key = id === 'sobre' ? 'sobre' : id;
    if (key === activeId) return;
    activeId = key;
    navLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + key;
      if (on) { a.setAttribute('aria-current', 'location'); if (fx) { a.classList.remove('onda'); void a.offsetWidth; a.classList.add('onda'); } }
      else { a.removeAttribute('aria-current'); a.classList.remove('onda'); }
    });
  }
  navLinks.forEach(function (a) { a.addEventListener('animationend', function () { a.classList.remove('onda'); }); });

  /* ---- links internos: onda no botão, navega na hora, realça o título ---- */
  function ripple(el, e) {
    if (!fx) return;
    var r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2;
    var s = document.createElement('span');
    s.className = 'rp'; s.setAttribute('aria-hidden', 'true');
    s.style.cssText = 'width:' + d + 'px;height:' + d + 'px;left:' + ((e.clientX || r.left + r.width / 2) - r.left - d / 2) + 'px;top:' + ((e.clientY || r.top + r.height / 2) - r.top - d / 2) + 'px';
    el.appendChild(s);
    setTimeout(function () { s.remove(); }, 600);
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) { a.style.position = a.style.position || ''; ripple(a, e); } /* sem preventDefault: o navegador navega e guarda o histórico */
  });
  function realcar() {
    var id = decodeURIComponent(location.hash.slice(1));
    var sec = id && document.getElementById(id);
    if (!sec) return;
    if (sec.classList.contains('sec')) sec.classList.add('in');
    setActive(id);
    if (!fx) return;
    var t = sec.querySelector('h1, h2'); if (!t) return;
    t.classList.remove('hl'); void t.offsetWidth; t.classList.add('hl');
    t.addEventListener('animationend', function f(ev) { if (ev.animationName === 'realce') { t.classList.remove('hl'); t.removeEventListener('animationend', f); } });
  }
  window.addEventListener('hashchange', realcar);
  if (location.hash) { realcar(); }

  setFx(fx, false);
  reduce.addEventListener && reduce.addEventListener('change', function () { setFx(true, false); });

  /* ---- Portal de Memórias ---- */
  var portal = document.getElementById('portal');
  var stage = portal.querySelector('.stage');
  var imgs = portal.querySelectorAll('.mem');
  var btns = portal.querySelectorAll('.escolha button');
  var legenda = document.getElementById('legenda');
  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.dataset.mem;
      portal.dataset.mem = id; stage.dataset.mem = id;
      imgs.forEach(function (i) { i.classList.toggle('is-on', i.dataset.mem === id); });
      btns.forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      legenda.textContent = b.dataset.legenda;
      if (fx) { stage.classList.remove('rip'); void stage.offsetWidth; stage.classList.add('rip'); }
    });
  });

  /* ---- Copiar IP: confirmação e ícone aceso só depois de copiar de verdade ---- */
  var ipEl = document.getElementById('ip'), estado = document.getElementById('estado-ip');
  var cbtn = document.getElementById('copiar'), ctxt = document.getElementById('copiar-txt'), cico = cbtn.querySelector('.ico');
  var cto = 0;
  document.getElementById('copiar').addEventListener('click', function () {
    var ip = ipEl.textContent.trim();
    function ok() {
      estado.textContent = 'IP copiado: ' + ip;
      cbtn.classList.add('copied'); cico.textContent = '✓'; ctxt.textContent = 'IP copiado';
      clearTimeout(cto);
      cto = setTimeout(function () { cbtn.classList.remove('copied'); cico.textContent = '⧉'; ctxt.textContent = 'Copiar IP'; }, 2600);
    }
    function manual() {
      var s = window.getSelection(), r = document.createRange();
      r.selectNodeContents(ipEl); s.removeAllRanges(); s.addRange(r);
      cbtn.classList.remove('copied');
      estado.textContent = 'Não consegui copiar sozinho. O IP está selecionado: use Ctrl+C.';
    }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(ip).then(ok, manual);
    else manual();
  });

  /* ---- Vídeo: erro de mídia ---- */
  var v = document.getElementById('video');
  function falhou() {
    if (v.parentNode.querySelector('.erro')) return;
    var d = document.createElement('p');
    d.className = 'erro'; d.setAttribute('role', 'alert');
    d.innerHTML = 'Não foi possível carregar o vídeo. <a href="assets/web/bastidores.mp4">Abrir o arquivo direto</a>.';
    v.parentNode.appendChild(d);
  }
  v.addEventListener('error', falhou, true);
  v.querySelector('source').addEventListener('error', falhou);
  v.addEventListener('play', function () { var e = v.parentNode.querySelector('.erro'); if (e) e.remove(); });
})();
