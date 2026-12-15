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
  var spray = document.getElementById('spray');
  if (root.classList.contains('intro') && spray) {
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
  var targets = [document.getElementById('spawn'), document.getElementById('portal')].filter(Boolean);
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
  if ('IntersectionObserver' in window) {
    var seen = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        e.target.classList.toggle('vis', e.isIntersecting);
        if (e.isIntersecting) e.target.classList.add('in');
        var t = targets.filter(function (x) { return e.target === x || e.target.contains(x); })[0];
        if (t) { e.isIntersecting ? visible.add(t) : visible.delete(t); }
      });
      if (!visible.size) { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0.2 });
    secs.forEach(function (s) { seen.observe(s); });

  } else {
    secs.forEach(function (s) { s.classList.add('in', 'vis'); });
    targets.forEach(function (t) { visible.add(t); });
  }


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
    var a = e.target.closest && e.target.closest('a[href$=".html"], a[href^="#"]');
    if (a && !a.target && a.getAttribute('href').length > 1) ripple(a, e); /* sem preventDefault: o navegador navega e guarda o histórico */
  });
  function realcar() {
    var t = document.querySelector('main h1, main h2');
    if (!t || !fx) return;
    t.classList.add('hl');
    t.addEventListener('animationend', function f(ev) { if (ev.animationName === 'realce') { t.classList.remove('hl'); t.removeEventListener('animationend', f); } });
  }
  try { if (document.referrer && new URL(document.referrer).origin === location.origin && !root.classList.contains('intro')) setTimeout(realcar, 150); } catch (e) {}

  setFx(fx, false);
  reduce.addEventListener && reduce.addEventListener('change', function () { setFx(true, false); });

  /* ---- Portal de Memórias ---- */
  var portal = document.getElementById('portal');
  if (portal) {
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
  }

  /* ---- Copiar IP: confirmação e ícone aceso só depois de copiar de verdade ---- */
  var ipEl = document.getElementById('ip'), estado = document.getElementById('estado-ip');
  var cbtn = document.getElementById('copiar');
  var ctxt = cbtn && document.getElementById('copiar-txt'), cico = cbtn && cbtn.querySelector('.ico');
  var cto = 0;
  if (cbtn) cbtn.addEventListener('click', function () {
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

})();
